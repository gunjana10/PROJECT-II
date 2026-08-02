const Payment = require('../models/Payment');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const User = require('../models/User');
const axios = require('axios');

// Khalti API Configuration
const KHALTI_API_URL = process.env.KHALTI_ENVIRONMENT === 'production' 
    ? 'https://khalti.com/api/v2'
    : 'https://dev.khalti.com/api/v2';

const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;

// @desc    Initiate Khalti Payment
// @route   POST /api/payment/khalti/initiate
exports.initiateKhaltiPayment = async (req, res) => {
    try {
        const { orderId } = req.body;
        const userId = req.user.id;

        // Find order
        const order = await Order.findByPk(orderId, {
            include: [
                { model: User, as: 'User', attributes: ['firstName', 'lastName', 'email', 'phone'] },
                { model: OrderItem, as: 'OrderItems', include: [{ model: Product, as: 'Product' }] }
            ]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if user owns this order
        if (order.userId !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Check if order already has a payment
        const existingPayment = await Payment.findOne({ where: { orderId } });
        if (existingPayment && existingPayment.status === 'COMPLETE') {
            return res.status(400).json({
                success: false,
                message: 'Payment already completed for this order'
            });
        }

        // Generate unique purchase order ID
        const purchaseOrderId = `ORDER-${orderId}-${Date.now()}`;

        // Prepare customer info
        const customerInfo = {
            name: `${order.User.firstName} ${order.User.lastName}`,
            email: order.User.email,
            phone: order.User.phone || '9800000000'
        };

        // Prepare product details
        const productDetails = order.OrderItems.map(item => ({
            identity: item.productId.toString(),
            name: item.Product.name,
            total_price: Math.round(item.price * item.quantity * 100), // Convert to paisa
            quantity: item.quantity,
            unit_price: Math.round(item.price * 100) // Convert to paisa
        }));

        // Prepare request payload
        const payload = {
            return_url: `${process.env.KHALTI_RETURN_URL}?orderId=${orderId}`,
            website_url: process.env.KHALTI_WEBSITE_URL,
            amount: Math.round(order.totalAmount * 100), // Convert to paisa
            purchase_order_id: purchaseOrderId,
            purchase_order_name: `Order #${orderId}`,
            customer_info: customerInfo,
            product_details: productDetails,
            merchant_username: 'FashionHub',
            merchant_extra: JSON.stringify({ orderId: orderId })
        };

        console.log('📤 Khalti Payment Request:', payload);

        // Call Khalti API
        const response = await axios.post(
            `${KHALTI_API_URL}/epayment/initiate/`,
            payload,
            {
                headers: {
                    'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('✅ Khalti Response:', response.data);

        if (response.data.pidx) {
            // Save payment record
            const payment = await Payment.create({
                orderId: order.id,
                userId: userId,
                amount: order.totalAmount,
                pidx: response.data.pidx,
                status: 'PENDING',
                paymentMethod: 'KHALTI',
                khaltiResponse: response.data
            });

            res.status(200).json({
                success: true,
                data: {
                    pidx: response.data.pidx,
                    paymentUrl: response.data.payment_url,
                    expiresAt: response.data.expires_at,
                    paymentId: payment.id
                }
            });
        } else {
            throw new Error('Failed to initiate Khalti payment');
        }

    } catch (error) {
        console.error('❌ Khalti Payment Error:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            message: error.response?.data?.message || 'Failed to initiate payment'
        });
    }
};

// @desc    Verify Khalti Payment (Lookup)
// @route   GET /api/payment/khalti/verify
exports.verifyKhaltiPayment = async (req, res) => {
    try {
        const { pidx, orderId } = req.query;

        console.log('🔍 Verify Khalti called with:', { pidx, orderId });

        if (!pidx) {
            return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-failure?error=No payment ID received`);
        }

        // Lookup payment status
        const response = await axios.post(
            `${KHALTI_API_URL}/epayment/lookup/`,
            { pidx: pidx },
            {
                headers: {
                    'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('📦 Full Khalti Lookup Response:', JSON.stringify(response.data, null, 2));

        const paymentData = response.data;

        // Find payment record
        const payment = await Payment.findOne({ where: { pidx: pidx } });

        if (payment) {
            // ✅ FIX: Get transaction ID from multiple sources
            let transactionId = null;
            
            // Try different places where Khalti might put the transaction ID
            if (paymentData.transaction_id) {
                transactionId = paymentData.transaction_id;
            } else if (paymentData.data && paymentData.data.transaction_id) {
                transactionId = paymentData.data.transaction_id;
            } else if (paymentData.transactionId) {
                transactionId = paymentData.transactionId;
            } else if (paymentData.pidx) {
                // Use pidx as fallback if no transaction ID found
                transactionId = paymentData.pidx;
            }
            
            console.log('✅ Transaction ID found:', transactionId);

            // Update payment status
            payment.status = paymentData.status === 'Completed' ? 'COMPLETE' : 
                            paymentData.status === 'Refunded' ? 'REFUNDED' :
                            paymentData.status === 'Expired' ? 'EXPIRED' :
                            paymentData.status === 'User canceled' ? 'CANCELED' : 'PENDING';
            payment.transactionId = transactionId; // ✅ SAVE THE TRANSACTION ID
            payment.paymentDate = new Date();
            payment.khaltiResponse = paymentData;
            await payment.save();

            console.log('💾 Payment saved with transactionId:', payment.transactionId);

            // If payment is complete, update order
            if (paymentData.status === 'Completed') {
                const order = await Order.findByPk(payment.orderId);
                if (order) {
                    order.status = 'processing';
                    await order.save();

                    // Update stock for products
                    const orderItems = await OrderItem.findAll({
                        where: { orderId: order.id }
                    });

                    for (const item of orderItems) {
                        const product = await Product.findByPk(item.productId);
                        if (product) {
                            product.stock = product.stock - item.quantity;
                            await product.save();
                        }
                    }
                }

                // Redirect to success page
                return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-success?orderId=${payment.orderId}`);
            } else if (paymentData.status === 'User canceled') {
                return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-failure?error=Payment cancelled by user`);
            } else if (paymentData.status === 'Expired') {
                return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-failure?error=Payment link expired`);
            } else {
                return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-failure?error=Payment ${paymentData.status}`);
            }
        } else {
            return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-failure?error=Payment not found`);
        }

    } catch (error) {
        console.error('❌ Khalti Verify Error:', error.response?.data || error.message);
        return res.redirect(`${process.env.KHALTI_WEBSITE_URL}/payment-failure?error=Payment verification failed`);
    }
};

// @desc    Get Payment Status
// @route   GET /api/payment/status/:orderId
exports.getPaymentStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.id;

        const payment = await Payment.findOne({
            where: { orderId, userId }
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        // ✅ Return transaction ID (use transactionId or pidx as fallback)
        const transactionId = payment.transactionId || payment.pidx || 'N/A';

        res.status(200).json({
            success: true,
            data: {
                status: payment.status,
                amount: payment.amount,
                transactionId: transactionId,
                paymentDate: payment.paymentDate,
                pidx: payment.pidx,
                paymentMethod: payment.paymentMethod
            }
        });

    } catch (error) {
        console.error('❌ Get payment status error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};