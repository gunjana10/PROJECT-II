import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.get(
        'http://localhost:5000/api/orders',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setOrders(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container" style={{ minHeight: '70vh' }}>
        <div style={{ textAlign: 'center', padding: '50px', fontSize: '20px', color: '#7f8c8d' }}>
          Loading orders...
        </div>
      </div>
    );
  }

  if (!localStorage.getItem('token')) {
    return (
      <div className="page-container" style={{ minHeight: '70vh' }}>
        <div className="empty-cart-container">
          <h2 style={{ fontSize: '28px', color: '#2c3e50', marginBottom: '10px' }}>Please Login</h2>
          <p style={{ color: '#7f8c8d', marginBottom: '25px' }}>You need to login to view your orders.</p>
          <Link to="/login" className="btn-primary">Login</Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="page-container" style={{ minHeight: '70vh' }}>
        <div className="empty-cart-container">
          <div style={{ fontSize: '80px', marginBottom: '20px' }}>📦</div>
          <h2 style={{ fontSize: '28px', color: '#2c3e50', marginBottom: '10px' }}>No Orders Yet</h2>
          <p style={{ color: '#7f8c8d', marginBottom: '25px' }}>You haven't placed any orders yet.</p>
          <Link to="/products" className="btn-primary">Start Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0', minHeight: '70vh', background: '#f8fafc' }}>
      <div className="container">
        <h1 className="section-title" style={{ textAlign: 'left', fontSize: '28px', marginBottom: '30px' }}>
          📋 My Orders
        </h1>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map((order) => (
            <div key={order.id} style={{
              background: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
            }}>
              {/* Order Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '15px',
                borderBottom: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <div>
                  <span style={{ fontWeight: '600', color: '#2c3e50' }}>Order #{order.id}</span>
                  <span style={{ marginLeft: '15px', color: '#7f8c8d', fontSize: '14px' }}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <span className={`status-badge ${order.status}`}>
                  {order.status}
                </span>
              </div>

              {/* Order Items */}
              <div style={{ padding: '15px 0' }}>
                {order.OrderItems?.map((item, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    padding: '10px 0',
                    borderBottom: '1px solid #f1f3f5'
                  }}>
                    <img 
                      src={item.Product?.image} 
                      alt={item.Product?.name} 
                      style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '14px', color: '#2c3e50' }}>{item.Product?.name}</h4>
                      <p style={{ fontSize: '13px', color: '#7f8c8d' }}>
                        Quantity: {item.quantity} × Rs. {item.price?.toLocaleString()}
                      </p>
                    </div>
                    <span style={{ fontWeight: '600', color: '#ff6b6b' }}>
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order Footer */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '15px',
                borderTop: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <span style={{ fontSize: '18px', fontWeight: '600' }}>
                  Total: <span style={{ color: '#ff6b6b' }}>Rs. {order.totalAmount?.toLocaleString()}</span>
                </span>
                <span style={{ fontSize: '14px', color: '#7f8c8d' }}>
                  {order.OrderItems?.length} items
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;