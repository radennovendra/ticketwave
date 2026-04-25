const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// @GET /api/admin/stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalUsers, totalEvents, totalOrders, revenue] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Order.countDocuments({ status: 'confirmed' }),
      Order.aggregate([
        { $match: { status: 'confirmed' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);
    res.json({
      success: true,
      stats: {
        totalUsers,
        totalEvents,
        totalOrders,
        totalRevenue: revenue[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/admin/users
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @PUT /api/admin/users/:id/role
router.put('/users/:id/role', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, { role: req.body.role }, { new: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @PUT /api/admin/events/:id/feature
router.put('/events/:id/feature', protect, authorize('admin'), async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id, { isFeatured: req.body.isFeatured }, { new: true }
    );
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
