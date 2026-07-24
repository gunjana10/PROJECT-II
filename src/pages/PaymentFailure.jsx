import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const PaymentFailure = () => {
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const error = params.get('error') || 'Payment failed. Please try again.';

    return (
        <div className="page-container">
            <div className="order-success-container" style={{ border: '2px solid #dc2626' }}>
                <div className="success-icon" style={{ fontSize: '80px' }}>❌</div>
                <h1 style={{ color: '#dc2626' }}>Payment Failed</h1>
                <p>{error}</p>
                <div className="order-success-actions">
                    <Link to="/cart" className="btn-primary">
                        🔄 Try Again
                    </Link>
                    <Link to="/" className="btn-secondary">
                        🏠 Go Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentFailure;