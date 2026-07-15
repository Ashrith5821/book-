const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  getAdminStats,
  validateCoupon,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

// Admin routes (must be before :id to avoid route conflicts)
router.get('/admin/all', protect, admin, getAllOrders);
router.get('/admin/stats', protect, admin, getAdminStats);

// User routes
router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.post('/validate-coupon', protect, validateCoupon);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.get('/:id', protect, getOrderById);

module.exports = router;
