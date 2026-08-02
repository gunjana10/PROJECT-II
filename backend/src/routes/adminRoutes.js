const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    getStats,
    getUsers,
    getAllOrders,
    updateOrderStatus,
    deleteUser
} = require('../controllers/adminController');

// All routes require authentication and admin role
router.use(protect);
router.use(admin);

// =============================================
// STATS ROUTES
// =============================================
router.get('/stats', getStats);

// =============================================
// USERS ROUTES
// =============================================
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);

// =============================================
// ORDERS ROUTES
// =============================================
router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);

module.exports = router;