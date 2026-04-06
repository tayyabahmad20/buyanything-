import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiShoppingCart, FiTrash2, FiPlus, FiMinus,
  FiCreditCard, FiSmartphone, FiLock, FiCheck
} from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import './Checkout.css';

const PAYMENT_METHODS = [
  { id: 'visa', name: 'Visa', icon: '💳', type: 'card', color: '#1A1F71' },
  { id: 'mastercard', name: 'MasterCard', icon: '💳', type: 'card', color: '#EB001B' },
  { id: 'unionpay', name: 'UnionPay', icon: '💳', type: 'card', color: '#CC0000' },
  { id: 'paypal', name: 'PayPal', icon: '🅿️', type: 'wallet', color: '#003087' },
  { id: 'jazzcash', name: 'JazzCash', icon: '📱', type: 'mobile', color: '#C8102E' },
  { id: 'easypaisa', name: 'EasyPaisa', icon: '📱', type: 'mobile', color: '#00B388' }
];

const CardForm = ({ method, form, setForm }) => (
  <div className="payment-form">
    <div className="test-notice">
      ⚠️ <strong>Test Mode:</strong> Use any card number. Numbers ending in 0000 will simulate failure.
    </div>
    <div className="form-group">
      <label className="form-label">Card Number</label>
      <div className="card-input-wrapper">
        <FiCreditCard className="card-icon" />
        <input
          type="text"
          className="form-input with-icon"
          placeholder="1234 5678 9012 3456"
          maxLength={19}
          value={form.cardNumber || ''}
          onChange={e => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 16);
            setForm(p => ({ ...p, cardNumber: v.replace(/(.{4})/g, '$1 ').trim() }));
          }}
        />
      </div>
    </div>
    <div className="form-row-2">
      <div className="form-group">
        <label className="form-label">Expiry Date</label>
        <input
          type="text"
          className="form-input"
          placeholder="MM/YY"
          maxLength={5}
          value={form.expiry || ''}
          onChange={e => {
            let v = e.target.value.replace(/\D/g, '').slice(0, 4);
            if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2);
            setForm(p => ({ ...p, expiry: v }));
          }}
        />
      </div>
      <div className="form-group">
        <label className="form-label">CVV</label>
        <input
          type="password"
          className="form-input"
          placeholder="***"
          maxLength={3}
          value={form.cvv || ''}
          onChange={e => setForm(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) }))}
        />
      </div>
    </div>
    <div className="form-group">
      <label className="form-label">Cardholder Name</label>
      <input
        type="text"
        className="form-input"
        placeholder="Name on card"
        value={form.cardName || ''}
        onChange={e => setForm(p => ({ ...p, cardName: e.target.value }))}
      />
    </div>
  </div>
);

const PayPalForm = ({ form, setForm }) => (
  <div className="payment-form">
    <div className="test-notice">
      ⚠️ <strong>Sandbox Mode:</strong> PayPal sandbox. Any email/password accepted.
    </div>
    <div className="form-group">
      <label className="form-label">PayPal Email</label>
      <input
        type="email"
        className="form-input"
        placeholder="paypal@example.com"
        value={form.paypalEmail || ''}
        onChange={e => setForm(p => ({ ...p, paypalEmail: e.target.value }))}
      />
    </div>
    <div className="form-group">
      <label className="form-label">Password</label>
      <input
        type="password"
        className="form-input"
        placeholder="Any password"
        value={form.paypalPassword || ''}
        onChange={e => setForm(p => ({ ...p, paypalPassword: e.target.value }))}
      />
    </div>
  </div>
);

const MobilePayForm = ({ method, form, setForm }) => (
  <div className="payment-form">
    <div className="test-notice">
      ⚠️ <strong>Test Mode:</strong> {method.name} sandbox. Numbers ending in 0000 will fail.
    </div>
    <div className="form-group">
      <label className="form-label">{method.name} Account Number / Phone</label>
      <div className="card-input-wrapper">
        <FiSmartphone className="card-icon" />
        <input
          type="text"
          className="form-input with-icon"
          placeholder="03XX-XXXXXXX"
          value={form.accountNumber || ''}
          onChange={e => setForm(p => ({ ...p, accountNumber: e.target.value }))}
        />
      </div>
    </div>
    <div className="form-group">
      <label className="form-label">MPIN</label>
      <input
        type="password"
        className="form-input"
        placeholder="Enter MPIN"
        maxLength={6}
        value={form.mpin || ''}
        onChange={e => setForm(p => ({ ...p, mpin: e.target.value }))}
      />
    </div>
  </div>
);

const Checkout = () => {
  const { cart, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();

  const [step, setStep] = useState('cart'); // cart | shipping | payment | success
  const [selectedPayment, setSelectedPayment] = useState('visa');
  const [paymentForm, setPaymentForm] = useState({});
  const [processing, setProcessing] = useState(false);
  const [orderRef, setOrderRef] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    phone: ''
  });

  const shippingCost = cartTotal > 100 ? 0 : 10;
  const tax = parseFloat((cartTotal * 0.05).toFixed(2));
  const total = parseFloat((cartTotal + shippingCost + tax).toFixed(2));

  const handleProceedToShipping = () => {
    if (!user) {
      window.dispatchEvent(new CustomEvent('openAuth'));
      return;
    }
    setStep('shipping');
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    const required = ['fullName', 'street', 'city', 'state', 'country', 'zipCode', 'phone'];
    for (const field of required) {
      if (!shipping[field]) {
        toast.error(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return;
      }
    }
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setProcessing(true);
    try {
      // Create order
      const orderItems = cart.map(item => ({
        product: item._id,
        quantity: item.quantity
      }));

      const { data: order } = await API.post('/orders', {
        items: orderItems,
        shippingAddress: shipping,
        paymentMethod: selectedPayment
      });

      // Process payment
      const paymentDetails = selectedPayment === 'paypal'
        ? { email: paymentForm.paypalEmail }
        : selectedPayment === 'jazzcash' || selectedPayment === 'easypaisa'
        ? { accountNumber: paymentForm.accountNumber }
        : { cardNumber: paymentForm.cardNumber?.replace(/\s/g, '') };

      const { data: payResult } = await API.post('/payments/process', {
        orderId: order._id,
        paymentMethod: selectedPayment,
        paymentDetails
      });

      clearCart();
      setOrderRef(payResult.reference);
      setStep('success');
      toast.success('Order placed successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const paymentMethodObj = PAYMENT_METHODS.find(p => p.id === selectedPayment);

  if (step === 'success') {
    return (
      <div className="checkout-page">
        <div className="container">
          <motion.div
            className="success-screen"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            <div className="success-icon">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
              >
                <FiCheck />
              </motion.div>
            </div>
            <h1>Order Confirmed! 🎉</h1>
            <p>Your order has been placed successfully.</p>
            <div className="order-ref">
              <span>Order Reference:</span>
              <strong>{orderRef}</strong>
            </div>
            <div className="success-actions">
              <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
              <Link to="/" className="btn btn-outline">Go Home</Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <motion.h1
          className="page-title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {step === 'cart' ? 'Your Cart' : step === 'shipping' ? 'Shipping Info' : 'Payment'}
        </motion.h1>

        {/* Step indicator */}
        <div className="step-indicator">
          {['cart', 'shipping', 'payment'].map((s, i) => (
            <React.Fragment key={s}>
              <div className={`step ${step === s ? 'current' : (
                ['cart', 'shipping', 'payment'].indexOf(step) > i ? 'done' : ''
              )}`}>
                <div className="step-circle">{i + 1}</div>
                <span>{s.charAt(0).toUpperCase() + s.slice(1)}</span>
              </div>
              {i < 2 && <div className="step-line" />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          {/* Main content */}
          <div className="checkout-main">
            {/* CART STEP */}
            {step === 'cart' && (
              <AnimatePresence>
                {cart.length === 0 ? (
                  <motion.div className="empty-cart" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="empty-cart-icon"><FiShoppingCart /></div>
                    <h2>Your cart is empty</h2>
                    <p>Add some amazing tech products!</p>
                    <Link to="/products" className="btn btn-primary">Browse Products</Link>
                  </motion.div>
                ) : (
                  <motion.div className="cart-items" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {cart.map(item => {
                      const price = item.discountPrice > 0 ? item.discountPrice : item.price;
                      return (
                        <motion.div
                          key={item._id}
                          className="cart-item"
                          layout
                          exit={{ opacity: 0, x: -20 }}
                        >
                          <img
                            src={item.images?.[0] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=100'}
                            alt={item.name}
                            className="cart-item-img"
                          />
                          <div className="cart-item-info">
                            <Link to={`/products/${item._id}`} className="cart-item-name">{item.name}</Link>
                            <span className="cart-item-brand">{item.brand}</span>
                            <span className="cart-item-price">${price.toFixed(2)}</span>
                          </div>
                          <div className="cart-item-controls">
                            <div className="quantity-control">
                              <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>
                                <FiMinus />
                              </button>
                              <span>{item.quantity}</span>
                              <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>
                                <FiPlus />
                              </button>
                            </div>
                            <span className="cart-item-total">${(price * item.quantity).toFixed(2)}</span>
                            <button className="remove-btn" onClick={() => removeFromCart(item._id)}>
                              <FiTrash2 />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* SHIPPING STEP */}
            {step === 'shipping' && (
              <motion.form
                className="shipping-form"
                onSubmit={handleProceedToPayment}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-input" value={shipping.fullName}
                      onChange={e => setShipping(p => ({ ...p, fullName: e.target.value }))} required />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Street Address</label>
                    <input type="text" className="form-input" placeholder="123 Main St, Apt 4B" value={shipping.street}
                      onChange={e => setShipping(p => ({ ...p, street: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input type="text" className="form-input" value={shipping.city}
                      onChange={e => setShipping(p => ({ ...p, city: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State / Province</label>
                    <input type="text" className="form-input" value={shipping.state}
                      onChange={e => setShipping(p => ({ ...p, state: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input type="text" className="form-input" placeholder="US" value={shipping.country}
                      onChange={e => setShipping(p => ({ ...p, country: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ZIP / Postal Code</label>
                    <input type="text" className="form-input" value={shipping.zipCode}
                      onChange={e => setShipping(p => ({ ...p, zipCode: e.target.value }))} required />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-input" placeholder="+1 (555) 000-0000" value={shipping.phone}
                      onChange={e => setShipping(p => ({ ...p, phone: e.target.value }))} required />
                  </div>
                </div>
                <div className="step-actions">
                  <button type="button" className="btn btn-outline" onClick={() => setStep('cart')}>
                    ← Back to Cart
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Continue to Payment →
                  </button>
                </div>
              </motion.form>
            )}

            {/* PAYMENT STEP */}
            {step === 'payment' && (
              <motion.div
                className="payment-section"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h3>Select Payment Method</h3>
                <div className="payment-methods">
                  {PAYMENT_METHODS.map(method => (
                    <button
                      key={method.id}
                      className={`payment-method-btn ${selectedPayment === method.id ? 'active' : ''}`}
                      onClick={() => { setSelectedPayment(method.id); setPaymentForm({}); }}
                    >
                      <span className="payment-method-icon">{method.icon}</span>
                      <span className="payment-method-name">{method.name}</span>
                      {method.type === 'card' && (
                        <span className="method-type-badge">Card</span>
                      )}
                      {method.type === 'mobile' && (
                        <span className="method-type-badge mobile-badge">Mobile</span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Payment form based on method */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedPayment}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {(selectedPayment === 'visa' || selectedPayment === 'mastercard' || selectedPayment === 'unionpay') && (
                      <CardForm method={paymentMethodObj} form={paymentForm} setForm={setPaymentForm} />
                    )}
                    {selectedPayment === 'paypal' && (
                      <PayPalForm form={paymentForm} setForm={setPaymentForm} />
                    )}
                    {(selectedPayment === 'jazzcash' || selectedPayment === 'easypaisa') && (
                      <MobilePayForm method={paymentMethodObj} form={paymentForm} setForm={setPaymentForm} />
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="payment-secure-note">
                  <FiLock /> All transactions are secured and encrypted (sandbox mode)
                </div>

                <div className="step-actions">
                  <button className="btn btn-outline" onClick={() => setStep('shipping')}>
                    ← Back
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handlePlaceOrder}
                    disabled={processing}
                  >
                    {processing ? (
                      <><span className="spinner" style={{ width: 18, height: 18 }} /> Processing...</>
                    ) : (
                      `Place Order - $${total.toFixed(2)}`
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order summary sidebar */}
          {cart.length > 0 && step !== 'success' && (
            <div className="order-summary">
              <h3>Order Summary</h3>
              <div className="summary-items">
                {cart.slice(0, 3).map(item => {
                  const price = item.discountPrice > 0 ? item.discountPrice : item.price;
                  return (
                    <div key={item._id} className="summary-item">
                      <span className="summary-item-name">
                        {item.name.substring(0, 30)}{item.name.length > 30 ? '...' : ''}
                        <span className="summary-qty">×{item.quantity}</span>
                      </span>
                      <span>${(price * item.quantity).toFixed(2)}</span>
                    </div>
                  );
                })}
                {cart.length > 3 && (
                  <p className="more-items">+{cart.length - 3} more items</p>
                )}
              </div>
              <div className="summary-totals">
                <div className="summary-line">
                  <span>Subtotal</span><span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="summary-line">
                  <span>Shipping</span>
                  <span>{shippingCost === 0 ? <span className="free-text">FREE</span> : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="summary-line">
                  <span>Tax (5%)</span><span>${tax.toFixed(2)}</span>
                </div>
                <div className="summary-line total-line">
                  <span>Total</span><span className="total-amount">${total.toFixed(2)}</span>
                </div>
              </div>
              {cart.length > 0 && step === 'cart' && (
                <button
                  className="btn btn-primary checkout-btn"
                  onClick={handleProceedToShipping}
                >
                  Proceed to Checkout →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
