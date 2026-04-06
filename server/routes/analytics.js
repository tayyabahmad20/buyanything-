const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/analytics/dashboard - Admin only
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalRevenue,
      monthlyRevenue,
      lastMonthRevenue,
      totalOrders,
      monthlyOrders,
      totalUsers,
      monthlyUsers,
      totalProducts,
      lowStockProducts,
      recentOrders,
      ordersByStatus,
      topProducts
    ] = await Promise.all([
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Product.countDocuments({ isActive: true }),
      Product.find({ isActive: true }).then(products => products.filter(p => p.stock <= p.lowStockThreshold).length),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.product', name: { $first: '$items.name' }, totalSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { totalSold: -1 } },
        { $limit: 5 }
      ])
    ]);

    const totalRev = totalRevenue[0]?.total || 0;
    const monthRev = monthlyRevenue[0]?.total || 0;
    const lastMonthRev = lastMonthRevenue[0]?.total || 0;
    const revenueGrowth = lastMonthRev > 0 ? (((monthRev - lastMonthRev) / lastMonthRev) * 100).toFixed(1) : 0;

    res.json({
      stats: {
        totalRevenue: totalRev,
        monthlyRevenue: monthRev,
        revenueGrowth: parseFloat(revenueGrowth),
        totalOrders,
        monthlyOrders,
        totalUsers,
        monthlyUsers,
        totalProducts,
        lowStockProducts
      },
      recentOrders,
      ordersByStatus: ordersByStatus.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
      topProducts
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics' });
  }
});

// @GET /api/analytics/sales-chart - Monthly sales data
router.get('/sales-chart', protect, adminOnly, async (req, res) => {
  try {
    const months = 6;
    const data = [];
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const result = await Order.aggregate([
        { $match: { paymentStatus: 'paid', createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } }
      ]);
      data.push({
        month: start.toLocaleString('default', { month: 'short', year: 'numeric' }),
        revenue: result[0]?.revenue || 0,
        orders: result[0]?.orders || 0
      });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching sales chart' });
  }
});

module.exports = router;
