const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// Simulate payment processing for all methods
const processPayment = (method, amount, paymentDetails) => {
  // In sandbox/test mode, we randomly simulate success/failure
  // For demo purposes, cards ending in '0000' fail, everything else succeeds
  const shouldFail = paymentDetails?.cardNumber?.endsWith('0000') ||
                     paymentDetails?.accountNumber?.endsWith('0000');

  if (shouldFail) {
    return { success: false, message: 'Payment declined (test mode)', reference: null };
  }

  const reference = `NXV-${method.toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  return {
    success: true,
    message: `Payment successful via ${method} (sandbox/test mode)`,
    reference,
    amount,
    currency: 'USD'
  };
};

// @POST /api/payments/process
router.post('/process', protect, async (req, res) => {
  try {
    const { orderId, paymentMethod, paymentDetails } = req.body;

    if (!orderId || !paymentMethod) {
      return res.status(400).json({ message: 'Order ID and payment method required' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Order already paid' });
    }

    // Simulate a small processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const result = processPayment(paymentMethod, order.totalAmount, paymentDetails);

    if (result.success) {
      order.paymentStatus = 'paid';
      order.paymentReference = result.reference;
      order.orderStatus = 'confirmed';
      await order.save();
      return res.json({
        success: true,
        message: result.message,
        reference: result.reference,
        order: { id: order._id, status: order.orderStatus, paymentStatus: order.paymentStatus }
      });
    } else {
      order.paymentStatus = 'failed';
      await order.save();
      return res.status(402).json({ success: false, message: result.message });
    }
  } catch (error) {
    res.status(500).json({ message: 'Payment processing error' });
  }
});

// @GET /api/payments/methods - Get available payment methods
router.get('/methods', (req, res) => {
  res.json({
    methods: [
      {
        id: 'visa',
        name: 'Visa',
        type: 'card',
        icon: '💳',
        description: 'Pay with Visa card',
        testMode: true,
        testNote: 'Use any card number. Numbers ending in 0000 will fail.'
      },
      {
        id: 'mastercard',
        name: 'MasterCard',
        type: 'card',
        icon: '💳',
        description: 'Pay with MasterCard',
        testMode: true,
        testNote: 'Use any card number. Numbers ending in 0000 will fail.'
      },
      {
        id: 'unionpay',
        name: 'UnionPay',
        type: 'card',
        icon: '💳',
        description: 'Pay with UnionPay card',
        testMode: true,
        testNote: 'Use any card number. Numbers ending in 0000 will fail.'
      },
      {
        id: 'paypal',
        name: 'PayPal',
        type: 'wallet',
        icon: '🅿️',
        description: 'Pay via PayPal',
        testMode: true,
        testNote: 'Sandbox mode. Any email/password accepted.'
      },
      {
        id: 'jazzcash',
        name: 'JazzCash',
        type: 'mobile',
        icon: '📱',
        description: 'Pay via JazzCash mobile wallet',
        testMode: true,
        testNote: 'Test mode. Any account number accepted (except ending in 0000).'
      },
      {
        id: 'easypaisa',
        name: 'EasyPaisa',
        type: 'mobile',
        icon: '📱',
        description: 'Pay via EasyPaisa',
        testMode: true,
        testNote: 'Test mode. Any account number accepted (except ending in 0000).'
      }
    ]
  });
});

module.exports = router;
