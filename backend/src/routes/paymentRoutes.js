const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    initiateKhaltiPayment,
    verifyKhaltiPayment,
    getPaymentStatus
} = require('../controllers/paymentController');

// Khalti Payment Routes
router.post('/khalti/initiate', protect, initiateKhaltiPayment);
router.get('/khalti/verify', verifyKhaltiPayment);
router.get('/status/:orderId', protect, getPaymentStatus);

module.exports = router;