import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const PaymentSuccess = () => {
    const [loading, setLoading] = useState(true);
    const [orderDetails, setOrderDetails] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const verifyPayment = async () => {
            try {
                const token = localStorage.getItem('token');
                const params = new URLSearchParams(location.search);
                const orderId = params.get('orderId');

                if (!orderId) {
                    setLoading(false);
                    return;
                }

                const response = await axios.get(
                    `http://localhost:5000/api/payment/status/${orderId}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                if (response.data.success) {
                    setOrderDetails(response.data.data);
                }
                setLoading(false);
            } catch (error) {
                console.error('Error verifying payment:', error);
                setLoading(false);
            }
        };

        verifyPayment();
    }, [location]);

    if (loading) {
        return (
            <div className="page-container">
                <div className="order-success-container">
                    <h2>Verifying your payment...</h2>
                    <div className="loader">⏳</div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="order-success-container">
                <div className="success-icon">✅</div>
                <h1>Payment Successful!</h1>
                <p>Your payment has been processed successfully.</p>
                {orderDetails && (
                    <>
                        <p className="order-id">Amount: Rs. {orderDetails.amount}</p>
                        <p className="order-id">Transaction ID: {orderDetails.transactionId || 'N/A'}</p>
                    </>
                )}
                <div className="order-success-actions">
                    <Link to="/orders" className="btn-primary">
                        📦 View My Orders
                    </Link>
                    <Link to="/" className="btn-secondary">
                        🏠 Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;