import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [expandedOrder, setExpandedOrder] = useState(null);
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

  const toggleOrderExpand = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  // Get payment method info
  const getPaymentMethodInfo = (method) => {
    const paymentMethod = method ? method.toUpperCase() : 'COD';
    
    const methods = {
      'KHALTI': {
        icon: '💳',
        label: 'Khalti',
        color: '#5C2D91',
        bgColor: '#f3edff'
      },
      'COD': {
        icon: '💵',
        label: 'Cash on Delivery',
        color: '#10b981',
        bgColor: '#d1fae5'
      },
      'CASH': {
        icon: '💵',
        label: 'Cash on Delivery',
        color: '#10b981',
        bgColor: '#d1fae5'
      }
    };
    return methods[paymentMethod] || { 
      icon: '💵', 
      label: 'Cash on Delivery',
      color: '#10b981',
      bgColor: '#d1fae5'
    };
  };

  // Get status info
  const getStatusInfo = (status) => {
    const statuses = {
      'pending': { label: 'Pending', color: '#f59e0b', icon: '⏳' },
      'processing': { label: 'Processing', color: '#3b82f6', icon: '⚙️' },
      'shipped': { label: 'Shipped', color: '#8b5cf6', icon: '🚚' },
      'delivered': { label: 'Delivered', color: '#10b981', icon: '✅' },
      'cancelled': { label: 'Cancelled', color: '#ef4444', icon: '❌' }
    };
    return statuses[status] || { label: status || 'N/A', color: '#6b7280', icon: '📦' };
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading Dashboard...</div>;
  }

  if (!user) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>User not found. Please login again.</div>;
  }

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

      {/* ORDERS TAB - WITH QUANTITY IN TABLE */}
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
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse'
              }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Order ID</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Product</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Qty</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Total</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Payment</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Status</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Date</th>
                    <th style={{ padding: '12px 15px', textAlign: 'center', fontWeight: '600', color: '#475569', fontSize: '14px' }}>Items</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const paymentInfo = getPaymentMethodInfo(order.paymentMethod);
                    const statusInfo = getStatusInfo(order.status);
                    const totalItems = order.OrderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                    const isExpanded = expandedOrder === order.id;
                    const firstItem = order.OrderItems?.[0];
                    
                    return (
                      <React.Fragment key={order.id}>
                        <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '12px 15px', fontWeight: '600', color: '#1e293b' }}>
                            #{order.id}
                          </td>
                          <td style={{ padding: '12px 15px', color: '#334155' }}>
                            {firstItem ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <img 
                                  src={firstItem.Product?.image || 'https://via.placeholder.com/40'} 
                                  alt={firstItem.Product?.name}
                                  style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    objectFit: 'cover', 
                                    borderRadius: '6px' 
                                  }}
                                  onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/40';
                                  }}
                                />
                                <span>{firstItem.Product?.name || 'Unknown'}</span>
                                {order.OrderItems?.length > 1 && (
                                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                                    +{order.OrderItems.length - 1} more
                                  </span>
                                )}
                              </div>
                            ) : (
                              'No items'
                            )}
                          </td>
                          <td style={{ padding: '12px 15px', color: '#64748b', fontSize: '14px' }}>
                            {totalItems}
                          </td>
                          <td style={{ padding: '12px 15px', fontWeight: '600', color: '#dc2626' }}>
                            Rs. {order.totalAmount?.toLocaleString()}
                          </td>
                          <td style={{ padding: '12px 15px' }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '4px 12px',
                              borderRadius: '20px',
                              background: paymentInfo.bgColor,
                              color: paymentInfo.color,
                              fontSize: '12px',
                              fontWeight: '500'
                            }}>
                              {paymentInfo.icon} {paymentInfo.label}
                            </span>
                          </td>
                          <td style={{ padding: '12px 15px' }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '4px 12px',
                              borderRadius: '20px',
                              background: statusInfo.color,
                              color: 'white',
                              fontSize: '12px',
                              fontWeight: '500'
                            }}>
                              {statusInfo.icon} {statusInfo.label}
                            </span>
                          </td>
                          <td style={{ padding: '12px 15px', color: '#64748b', fontSize: '14px' }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                            {order.OrderItems?.length > 0 && (
                              <button
                                onClick={() => toggleOrderExpand(order.id)}
                                style={{
                                  padding: '4px 12px',
                                  background: isExpanded ? '#ff6b6b' : '#e2e8f0',
                                  color: isExpanded ? 'white' : '#2c3e50',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                {isExpanded ? '▲ Hide' : '▼ View All'}
                              </button>
                            )}
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr>
                            <td colSpan="8" style={{ padding: '15px 20px', background: '#f8fafc' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <strong style={{ fontSize: '14px', color: '#2c3e50', marginBottom: '5px' }}>📦 All Items:</strong>
                                {order.OrderItems?.map((item, index) => (
                                  <div key={index} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 12px',
                                    background: 'white',
                                    borderRadius: '6px',
                                    border: '1px solid #e2e8f0'
                                  }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                      <img 
                                        src={item.Product?.image || 'https://via.placeholder.com/40'} 
                                        alt={item.Product?.name}
                                        style={{ 
                                          width: '40px', 
                                          height: '40px', 
                                          objectFit: 'cover', 
                                          borderRadius: '6px' 
                                        }}
                                        onError={(e) => {
                                          e.target.src = 'https://via.placeholder.com/40';
                                        }}
                                      />
                                      <span style={{ fontWeight: '500', color: '#2c3e50' }}>
                                        {item.Product?.name || 'Unknown Product'}
                                      </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                      <span style={{ color: '#64748b', fontSize: '14px' }}>
                                        Qty: {item.quantity}
                                      </span>
                                      <span style={{ fontWeight: '600', color: '#dc2626' }}>
                                        Rs. {(item.price * item.quantity).toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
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