const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/auth');

// ============ PAYMENT ROUTES ============

// Initiate eSewa Payment
router.post('/initiate', authMiddleware, paymentController.initiatePayment);

// Verify Payment (callback from eSewa)
router.get('/verify', paymentController.verifyPayment);

// Get Payment Status
router.get('/status/:orderId', authMiddleware, paymentController.getPaymentStatus);

// TEST PAYMENT - Skip eSewa
router.post('/test-payment', authMiddleware, paymentController.testPayment);

module.exports = router;