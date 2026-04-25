const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getOrder, getEventOrders, cancelOrder, getAllOrders
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/admin/all', protect, authorize('admin'), getAllOrders);
router.get('/event/:eventId', protect, authorize('organizer', 'admin'), getEventOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/cancel', protect, cancelOrder);

module.exports = router;
