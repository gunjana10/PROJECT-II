import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchUserData();
    fetchOrders();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      localStorage.removeItem('token');
      navigate('/login');
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        Loading Dashboard...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        User not found. Please login again.
      </div>
    );
  }

  // ✅ FIX: Calculate stats with parseFloat
  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => {
    const amount = parseFloat(order.totalAmount) || 0;
    return sum + amount;
  }, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        padding: '20px',
        background: 'white',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
      }}>
        <div>
          <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>
            👋 Welcome, {user.firstName} {user.lastName}!
          </h1>
          <p style={{ color: '#7f8c8d' }}>Here's your dashboard overview</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/products" style={{
            padding: '10px 25px',
            background: '#ff6b6b',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            textDecoration: 'none'
          }}>
            🛍️ Shop Now
          </Link>
          <button
            onClick={handleLogout}
            style={{
              padding: '10px 25px',
              background: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '30px',
        background: 'white',
        padding: '10px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
      }}>
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            padding: '10px 25px',
            background: activeTab === 'profile' ? '#ff6b6b' : 'transparent',
            color: activeTab === 'profile' ? 'white' : '#2c3e50',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: activeTab === 'profile' ? '600' : '400'
          }}
        >
          👤 Profile
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          style={{
            padding: '10px 25px',
            background: activeTab === 'orders' ? '#ff6b6b' : 'transparent',
            color: activeTab === 'orders' ? 'white' : '#2c3e50',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: activeTab === 'orders' ? '600' : '400'
          }}
        >
          📦 My Orders
        </button>
        <button
          onClick={() => setActiveTab('shop')}
          style={{
            padding: '10px 25px',
            background: activeTab === 'shop' ? '#ff6b6b' : 'transparent',
            color: activeTab === 'shop' ? 'white' : '#2c3e50',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: activeTab === 'shop' ? '600' : '400'
          }}
        >
          🛍️ Shop
        </button>
      </div>

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <>
          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
            marginBottom: '30px'
          }}>
            <div style={{
              background: 'white',
              padding: '25px',
              borderRadius: '10px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              textAlign: 'center'
            }}>
              <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '10px' }}>📦 Total Orders</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ff6b6b' }}>{totalOrders}</p>
            </div>
            <div style={{
              background: 'white',
              padding: '25px',
              borderRadius: '10px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              textAlign: 'center'
            }}>
              <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '10px' }}>💰 Total Spent</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ff6b6b' }}>
                Rs. {totalSpent.toLocaleString()}
              </p>
            </div>
            <div style={{
              background: 'white',
              padding: '25px',
              borderRadius: '10px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              textAlign: 'center'
            }}>
              <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '10px' }}>⏳ Pending Orders</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ff6b6b' }}>{pendingOrders}</p>
            </div>
          </div>

          {/* Profile Details */}
          <div style={{
            background: 'white',
            padding: '25px',
            borderRadius: '10px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ fontSize: '20px', color: '#2c3e50', marginBottom: '20px' }}>👤 My Profile</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px'
            }}>
              <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#4a5568' }}>Name:</strong> {user.firstName} {user.lastName}
              </div>
              <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#4a5568' }}>Email:</strong> {user.email}
              </div>
              <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#4a5568' }}>Phone:</strong> {user.phone}
              </div>
              <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#4a5568' }}>Gender:</strong> {user.gender}
              </div>
              <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#4a5568' }}>Address:</strong> {user.address}
              </div>
              <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#4a5568' }}>City:</strong> {user.city}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ fontSize: '20px', color: '#2c3e50', marginBottom: '20px' }}>📋 My Orders</h2>
          
          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ fontSize: '18px', color: '#7f8c8d' }}>No orders yet</p>
              <p style={{ color: '#94a3b8', marginBottom: '20px' }}>Start shopping to see your orders here</p>
              <Link to="/products" style={{
                padding: '10px 25px',
                background: '#ff6b6b',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                textDecoration: 'none'
              }}>
                🛍️ Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} style={{
                borderBottom: '1px solid #e2e8f0',
                padding: '15px 0'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}>
                  <div>
                    <span style={{ fontWeight: 'bold', color: '#2c3e50' }}>Order #{order.id}</span>
                    <span style={{ marginLeft: '15px', color: '#7f8c8d', fontSize: '14px' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500',
                      background: order.status === 'pending' ? '#fef3c7' : 
                                 order.status === 'delivered' ? '#d1fae5' : '#dbeafe',
                      color: order.status === 'pending' ? '#d97706' : 
                             order.status === 'delivered' ? '#059669' : '#2563eb',
                      marginRight: '15px'
                    }}>
                      {order.status}
                    </span>
                    <span style={{ fontWeight: 'bold', color: '#ff6b6b' }}>
                      Rs. {order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  {order.OrderItems?.map((item, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      background: '#f8fafc',
                      padding: '8px 15px',
                      borderRadius: '8px'
                    }}>
                      <span>{item.Product?.name}</span>
                      <span style={{ color: '#7f8c8d' }}>×{item.quantity}</span>
                      <span style={{ fontWeight: '500', color: '#ff6b6b' }}>
                        Rs. {item.price?.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SHOP TAB */}
      {activeTab === 'shop' && (
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '20px', color: '#2c3e50', marginBottom: '10px' }}>🛍️ Start Shopping</h2>
          <p style={{ color: '#7f8c8d', marginBottom: '20px' }}>
            Browse our collection of premium fashion accessories
          </p>
          <Link to="/products" style={{
            padding: '12px 30px',
            background: '#ff6b6b',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '18px',
            textDecoration: 'none',
            display: 'inline-block'
          }}>
            🛒 Shop Now
          </Link>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;