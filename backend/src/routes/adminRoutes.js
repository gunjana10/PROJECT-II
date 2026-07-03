const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    getStats,
    getUsers,
    getAllOrders,
    updateOrderStatus
} = require('../controllers/adminController');

// All routes require authentication and admin role
router.use(protect);
router.use(admin);

// Stats
router.get('/stats', getStats);

// Users
router.get('/users', getUsers);

// Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);

module.exports = router;