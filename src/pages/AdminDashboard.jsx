import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getCategories } from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  
  // Search and Filter States for Users
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showInactive, setShowInactive] = useState(false);
  
  // Search and Filter States for Orders
  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('all');
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    image: '',
    description: '',
    stock: '',
    imageFile: null
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();

  // Define allowed status transitions
  const STATUS_TRANSITIONS = {
    'pending': ['processing', 'cancelled'],
    'processing': ['shipped', 'cancelled'],
    'shipped': ['delivered', 'cancelled'],
    'delivered': [],
    'cancelled': []
  };

  // All possible statuses in order
  const ALL_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  const isStatusSelectable = (currentStatus, targetStatus) => {
    if (currentStatus === targetStatus) return false;
    if (currentStatus === 'delivered' || currentStatus === 'cancelled') return false;
    return STATUS_TRANSITIONS[currentStatus]?.includes(targetStatus) || false;
  };

  const getStatusDisplayName = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': '#f59e0b',
      'processing': '#3b82f6',
      'shipped': '#8b5cf6',
      'delivered': '#10b981',
      'cancelled': '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'pending': '⏳',
      'processing': '⚙️',
      'shipped': '🚚',
      'delivered': '✅',
      'cancelled': '❌'
    };
    return icons[status] || '📦';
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

  const toggleOrderExpand = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchAllData();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, filterType, showInactive, orders]);

  useEffect(() => {
    filterOrders();
  }, [orders, orderSearchTerm, orderStatusFilter, orderPaymentFilter]);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      
      const statsRes = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(statsRes.data.data);

      const usersRes = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(usersRes.data.data);

      const productsRes = await axios.get('http://localhost:5000/api/products');
      setProducts(productsRes.data.data);

      const ordersRes = await axios.get('http://localhost:5000/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(ordersRes.data.data);
      setFilteredOrders(ordersRes.data.data);

      const categoriesData = await getCategories();
      setCategories(categoriesData);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(user =>
        user.firstName?.toLowerCase().includes(term) ||
        user.lastName?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.phone?.includes(term) ||
        user.city?.toLowerCase().includes(term)
      );
    }

    if (filterType === 'admin') {
      filtered = filtered.filter(user => user.isAdmin === true);
    } else if (filterType === 'user') {
      filtered = filtered.filter(user => user.isAdmin === false);
    }

    if (showInactive) {
      filtered = filtered.filter(user => {
        const hasOrders = orders.some(order => order.userId === user.id);
        return !hasOrders;
      });
    }

    setFilteredUsers(filtered);
  };

  // Filter orders function
  const filterOrders = () => {
    let filtered = [...orders];

    if (orderSearchTerm.trim()) {
      const term = orderSearchTerm.toLowerCase().trim();
      filtered = filtered.filter(order =>
        order.id.toString().includes(term) ||
        order.User?.firstName?.toLowerCase().includes(term) ||
        order.User?.lastName?.toLowerCase().includes(term) ||
        (order.User?.firstName + ' ' + order.User?.lastName)?.toLowerCase().includes(term)
      );
    }

    if (orderStatusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === orderStatusFilter);
    }

    if (orderPaymentFilter !== 'all') {
      const paymentMethod = orderPaymentFilter.toUpperCase();
      filtered = filtered.filter(order => {
        const orderPayment = order.paymentMethod ? order.paymentMethod.toUpperCase() : 'COD';
        return orderPayment === paymentMethod;
      });
    }

    setFilteredOrders(filtered);
  };

  const handleDeleteUser = async (userId) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const hasOrders = orders.some(order => order.userId === userId);
    if (hasOrders) {
      setMessage(`❌ Cannot delete ${user.firstName} ${user.lastName} - they have placed orders`);
      setMessageType('error');
      setTimeout(() => setMessage(''), 4000);
      return;
    }

    if (!window.confirm(`⚠️ Are you sure you want to delete user: ${user.firstName} ${user.lastName}?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage(`✅ User ${user.firstName} ${user.lastName} deleted successfully!`);
      setMessageType('success');
      
      const usersRes = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(usersRes.data.data);
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Delete user error:', error);
      setMessage(`❌ Failed to delete user: ${error.response?.data?.message || 'Unknown error'}`);
      setMessageType('error');
      setTimeout(() => setMessage(''), 4000);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage('❌ Image too large. Max 5MB allowed.');
        setMessageType('error');
        setTimeout(() => setMessage(''), 3000);
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 300;
          let width = img.width;
          let height = img.height;
          
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          setImagePreview(canvas.toDataURL('image/jpeg', 0.7));
          setFormData({ ...formData, imageFile: file });
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setMessage('❌ Please enter product name');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    
    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        setMessage('❌ Please login again');
        setMessageType('error');
        navigate('/login');
        setTimeout(() => setMessage(''), 3000);
        return;
      }
      
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('description', formData.description || 'No description');
      formDataToSend.append('stock', formData.stock || 10);
      
      if (formData.imageFile) {
        formDataToSend.append('imageFile', formData.imageFile);
      } else if (formData.image) {
        formDataToSend.append('image', formData.image);
      }
      
      const response = await axios.post(
        'http://localhost:5000/api/products',
        formDataToSend,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        setMessage('✅ Product added successfully!');
        setMessageType('success');
        setFormData({
          name: '',
          category: categories.length > 0 ? categories[0].name : 'HANDBAGS',
          price: '',
          image: '',
          description: '',
          stock: '',
          imageFile: null
        });
        setImagePreview('');
        setShowAddProduct(false);
        fetchAllData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error adding product:', error);
      setMessage('❌ Failed to add product');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      description: product.description,
      stock: product.stock,
      imageFile: null
    });
    setImagePreview(product.image);
    setShowEditProduct(true);
    setShowAddProduct(false);
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.put(
        `http://localhost:5000/api/products/${editingProduct.id}`,
        {
          name: formData.name,
          category: formData.category,
          price: parseFloat(formData.price),
          image: formData.image || editingProduct.image,
          description: formData.description,
          stock: parseInt(formData.stock)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setMessage('✅ Product updated successfully!');
        setMessageType('success');
        setShowEditProduct(false);
        setEditingProduct(null);
        setFormData({
          name: '',
          category: categories.length > 0 ? categories[0].name : 'HANDBAGS',
          price: '',
          image: '',
          description: '',
          stock: '',
          imageFile: null
        });
        setImagePreview('');
        fetchAllData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('❌ Failed to update product');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(`http://localhost:5000/api/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('✅ Product deleted successfully!');
      setMessageType('success');
      fetchAllData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Failed to delete product');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const currentStatus = order.status;

    if (!isStatusSelectable(currentStatus, newStatus)) {
      setMessage(`❌ Cannot change status from "${getStatusDisplayName(currentStatus)}" to "${getStatusDisplayName(newStatus)}"`);
      setMessageType('error');
      setTimeout(() => setMessage(''), 4000);
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(
        `http://localhost:5000/api/admin/orders/${orderId}`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setMessage(`✅ Order status updated from "${getStatusDisplayName(currentStatus)}" to "${getStatusDisplayName(newStatus)}"!`);
      setMessageType('success');
      fetchAllData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Failed to update order status');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  // Clear order filters
  const clearOrderFilters = () => {
    setOrderSearchTerm('');
    setOrderStatusFilter('all');
    setOrderPaymentFilter('all');
  };

  if (loading) {
    return <div className="loading-container">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="admin-dashboard-container">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-logo">
          <h2>🛍️ FashionHub</h2>
          <p>Admin Panel</p>
        </div>
        
        <nav className="admin-nav">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={activeTab === 'users' ? 'active' : ''}
            onClick={() => setActiveTab('users')}
          >
            👥 Users
          </button>
          <button 
            className={activeTab === 'products' ? 'active' : ''}
            onClick={() => setActiveTab('products')}
          >
            🏷️ Products
          </button>
          <button 
            className={activeTab === 'orders' ? 'active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            📦 Orders
          </button>
          <button onClick={handleLogout} className="logout-btn-admin">
            🚪 Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {message && (
          <div style={{
            padding: '10px 20px',
            borderRadius: '8px',
            marginBottom: '20px',
            background: messageType === 'success' ? '#dcfce7' : '#fee2e2',
            color: messageType === 'success' ? '#16a34a' : '#dc2626'
          }}>
            {message}
          </div>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <>
            <h1>Dashboard Overview</h1>
            
            {stats && (
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <h3>Total Users</h3>
                  <p>{stats.totalUsers || 0}</p>
                </div>
                <div className="admin-stat-card">
                  <h3>Total Orders</h3>
                  <p>{stats.totalOrders || 0}</p>
                </div>
                <div className="admin-stat-card">
                  <h3>Total Products</h3>
                  <p>{stats.totalProducts || 0}</p>
                </div>
                <div className="admin-stat-card">
                  <h3>Total Revenue</h3>
                  <p>Rs. {(stats.totalRevenue || 0).toLocaleString()}</p>
                </div>
              </div>
            )}

            <div className="admin-recent-orders">
              <h2>Recent Orders</h2>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.User?.firstName} {order.User?.lastName}</td>
                      <td>Rs. {order.totalAmount?.toLocaleString()}</td>
                      <td>
                        <span className={`status-badge ${order.status}`}>
                          {getStatusIcon(order.status)} {getStatusDisplayName(order.status)}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h1>All Users</h1>
              <span style={{ color: '#7f8c8d' }}>Total: {filteredUsers.length} users</span>
            </div>

            <div style={{
              background: 'white',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              marginBottom: '20px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '15px',
              alignItems: 'center'
            }}>
              <input
                type="text"
                placeholder="🔍 Search users by name, email, phone, city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: '200px',
                  padding: '10px 15px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  padding: '10px 15px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  background: 'white'
                }}
              >
                <option value="all">All Users</option>
                <option value="admin">Admins</option>
                <option value="user">Regular Users</option>
              </select>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                />
                Show Inactive Users (No Orders)
              </label>

              {(searchTerm || filterType !== 'all' || showInactive) && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterType('all');
                    setShowInactive(false);
                  }}
                  style={{
                    padding: '8px 20px',
                    background: '#e2e8f0',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  ✕ Clear Filters
                </button>
              )}
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Role</th>
                  <th>Orders</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
                      No users found matching your criteria
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const userOrders = orders.filter(order => order.userId === user.id);
                    const isInactive = userOrders.length === 0;
                    
                    return (
                      <tr key={user.id} style={isInactive ? { background: '#fef2f2' } : {}}>
                        <td>#{user.id}</td>
                        <td>{user.firstName} {user.lastName}</td>
                        <td>{user.email}</td>
                        <td>{user.phone}</td>
                        <td>{user.city}</td>
                        <td>
                          <span className={`status-badge ${user.isAdmin ? 'processing' : 'delivered'}`}>
                            {user.isAdmin ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            padding: '2px 10px',
                            borderRadius: '12px',
                            background: userOrders.length > 0 ? '#d1fae5' : '#fee2e2',
                            color: userOrders.length > 0 ? '#059669' : '#dc2626',
                            fontSize: '12px'
                          }}>
                            {userOrders.length} orders
                          </span>
                        </td>
                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td>
                          {isInactive && !user.isAdmin && (
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              style={{
                                padding: '5px 12px',
                                background: '#dc2626',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '12px'
                              }}
                              onMouseOver={(e) => e.target.style.background = '#b91c1c'}
                              onMouseOut={(e) => e.target.style.background = '#dc2626'}
                            >
                              🗑️ Delete
                            </button>
                          )}
                          {!isInactive && (
                            <span style={{ fontSize: '12px', color: '#7f8c8d' }}>
                              {user.isAdmin ? 'Admin' : 'Has orders'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1>Manage Products</h1>
              <button 
                className="btn-primary"
                onClick={() => {
                  setShowAddProduct(!showAddProduct);
                  setShowEditProduct(false);
                  setEditingProduct(null);
                  setFormData({
                    name: '',
                    category: categories.length > 0 ? categories[0].name : 'HANDBAGS',
                    price: '',
                    image: '',
                    description: '',
                    stock: '',
                    imageFile: null
                  });
                  setImagePreview('');
                }}
              >
                {showAddProduct ? '✕ Cancel' : '+ Add Product'}
              </button>
            </div>

            {/* Add Product Form */}
            {showAddProduct && (
              <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                marginBottom: '30px'
              }}>
                <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Add New Product</h3>
                <form onSubmit={handleAddProduct} encType="multipart/form-data" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter product name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Price (Rs.) *</label>
                    <input
                      type="number"
                      name="price"
                      placeholder="Enter price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock *</label>
                    <input
                      type="number"
                      name="stock"
                      placeholder="Enter stock quantity"
                      value={formData.stock}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Upload Product Image</label>
                    <input
                      type="file"
                      name="imageFile"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                    {imagePreview && (
                      <div style={{ marginTop: '10px' }}>
                        <img 
                          src={imagePreview} 
                          alt="Preview" 
                          style={{ 
                            width: '100px', 
                            height: '100px', 
                            objectFit: 'cover', 
                            borderRadius: '8px' 
                          }} 
                        />
                      </div>
                    )}
                    <small style={{ color: '#7f8c8d' }}>Max 5MB. JPEG, PNG, WebP allowed.</small>
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Or Enter Image URL</label>
                    <input
                      type="text"
                      name="image"
                      placeholder="Or enter image URL"
                      value={formData.image}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Description *</label>
                    <textarea
                      name="description"
                      placeholder="Enter product description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="3"
                      required
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="btn-primary"
                    style={{ gridColumn: '1 / -1' }}
                  >
                    ➕ Add Product
                  </button>
                </form>
              </div>
            )}

            {/* Edit Product Form */}
            {showEditProduct && editingProduct && (
              <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                marginBottom: '30px',
                border: '2px solid #ff6b6b'
              }}>
                <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>✏️ Edit Product</h3>
                <form onSubmit={handleEditProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter product name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Price (Rs.) *</label>
                    <input
                      type="number"
                      name="price"
                      placeholder="Enter price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock *</label>
                    <input
                      type="number"
                      name="stock"
                      placeholder="Enter stock quantity"
                      value={formData.stock}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Image URL</label>
                    <input
                      type="text"
                      name="image"
                      placeholder="Enter image URL"
                      value={formData.image}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Description *</label>
                    <textarea
                      name="description"
                      placeholder="Enter product description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="3"
                      required
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px' }}>
                    <button 
                      type="submit" 
                      className="btn-primary"
                      style={{ flex: 1 }}
                    >
                      💾 Update Product
                    </button>
                    <button 
                      type="button" 
                      className="btn-secondary"
                      onClick={() => {
                        setShowEditProduct(false);
                        setEditingProduct(null);
                        setFormData({
                          name: '',
                          category: categories.length > 0 ? categories[0].name : 'HANDBAGS',
                          price: '',
                          image: '',
                          description: '',
                          stock: '',
                          imageFile: null
                        });
                        setImagePreview('');
                      }}
                      style={{
                        padding: '10px 25px',
                        background: '#e2e8f0',
                        color: '#2c3e50',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '16px'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Products List */}
            {products.length === 0 ? (
              <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '12px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
              }}>
                <p style={{ fontSize: '18px', color: '#7f8c8d' }}>No products found. Add your first product!</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>#{product.id}</td>
                      <td>
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/50';
                          }}
                        />
                      </td>
                      <td style={{ fontWeight: '500' }}>{product.name}</td>
                      <td>{product.category}</td>
                      <td>Rs. {product.price.toLocaleString()}</td>
                      <td>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          background: product.stock > 5 ? '#d1fae5' : '#fee2e2',
                          color: product.stock > 5 ? '#059669' : '#dc2626'
                        }}>
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          <button 
                            className="btn-edit"
                            onClick={() => handleEditClick(product)}
                            style={{
                              padding: '6px 18px',
                              background: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '13px'
                            }}
                            onMouseOver={(e) => e.target.style.background = '#2563eb'}
                            onMouseOut={(e) => e.target.style.background = '#3b82f6'}
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            className="btn-danger"
                            onClick={() => handleDeleteProduct(product.id)}
                            style={{
                              padding: '6px 18px',
                              background: '#dc2626',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '13px'
                            }}
                            onMouseOver={(e) => e.target.style.background = '#b91c1c'}
                            onMouseOut={(e) => e.target.style.background = '#dc2626'}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* ORDERS TAB - WITH PRODUCT NAMES AND QUANTITY */}
        {activeTab === 'orders' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h1>All Orders</h1>
              <span style={{ color: '#7f8c8d' }}>Total: {filteredOrders.length} orders</span>
            </div>

            {/* ORDER SEARCH & FILTERS */}
            <div style={{
              background: 'white',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              marginBottom: '20px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '15px',
              alignItems: 'center'
            }}>
              <input
                type="text"
                placeholder="🔍 Search by Order ID or Customer Name..."
                value={orderSearchTerm}
                onChange={(e) => setOrderSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: '200px',
                  padding: '10px 15px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                style={{
                  padding: '10px 15px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  background: 'white',
                  minWidth: '130px'
                }}
              >
                <option value="all">All Status</option>
                <option value="pending">⏳ Pending</option>
                <option value="processing">⚙️ Processing</option>
                <option value="shipped">🚚 Shipped</option>
                <option value="delivered">✅ Delivered</option>
                <option value="cancelled">❌ Cancelled</option>
              </select>

              <select
                value={orderPaymentFilter}
                onChange={(e) => setOrderPaymentFilter(e.target.value)}
                style={{
                  padding: '10px 15px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  background: 'white',
                  minWidth: '130px'
                }}
              >
                <option value="all">All Payments</option>
                <option value="cod">💵 Cash on Delivery</option>
                <option value="khalti">💳 Khalti</option>
              </select>

              {(orderSearchTerm || orderStatusFilter !== 'all' || orderPaymentFilter !== 'all') && (
                <button
                  onClick={clearOrderFilters}
                  style={{
                    padding: '8px 20px',
                    background: '#e2e8f0',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  ✕ Clear Filters
                </button>
              )}
            </div>
            
            {filteredOrders.length === 0 ? (
              <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '12px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
              }}>
                <p style={{ fontSize: '18px', color: '#7f8c8d' }}>
                  {orders.length === 0 ? 'No orders yet.' : 'No orders match your filters.'}
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Order ID</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Customer</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Product</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Qty</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Total</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Payment</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Status</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Date</th>
                      <th style={{ padding: '12px 15px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => {
                      const currentStatus = order.status;
                      const isCompleted = currentStatus === 'delivered' || currentStatus === 'cancelled';
                      const paymentInfo = getPaymentMethodInfo(order.paymentMethod);
                      const firstItem = order.OrderItems?.[0];
                      const totalQty = order.OrderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                      const isExpanded = expandedOrder === order.id;
                      
                      return (
                        <React.Fragment key={order.id}>
                          <tr style={{ borderBottom: '1px solid #e2e8f0', background: isCompleted ? '#fafafa' : 'white' }}>
                            <td style={{ padding: '12px 15px', fontWeight: '600', color: '#1e293b' }}>#{order.id}</td>
                            <td style={{ padding: '12px 15px', color: '#334155' }}>
                              {order.User?.firstName} {order.User?.lastName}
                            </td>
                            <td style={{ padding: '12px 15px' }}>
                              {firstItem ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <img 
                                    src={firstItem.Product?.image || 'https://via.placeholder.com/35'} 
                                    alt={firstItem.Product?.name}
                                    style={{ 
                                      width: '35px', 
                                      height: '35px', 
                                      objectFit: 'cover', 
                                      borderRadius: '6px' 
                                    }}
                                    onError={(e) => {
                                      e.target.src = 'https://via.placeholder.com/35';
                                    }}
                                  />
                                  <span style={{ fontSize: '13px' }}>
                                    {firstItem.Product?.name || 'Unknown'}
                                    {order.OrderItems?.length > 1 && (
                                      <span style={{ color: '#94a3b8', fontSize: '11px', marginLeft: '4px' }}>
                                        +{order.OrderItems.length - 1} more
                                      </span>
                                    )}
                                  </span>
                                </div>
                              ) : (
                                'No items'
                              )}
                            </td>
                            <td style={{ padding: '12px 15px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                              {totalQty}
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
                                background: getStatusColor(currentStatus),
                                color: 'white',
                                fontSize: '12px',
                                fontWeight: '500'
                              }}>
                                {getStatusIcon(currentStatus)} {getStatusDisplayName(currentStatus)}
                              </span>
                            </td>
                            <td style={{ padding: '12px 15px', color: '#64748b', fontSize: '13px' }}>
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                                <select
                                  value={currentStatus}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  disabled={isCompleted}
                                  style={{
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    border: `2px solid ${getStatusColor(currentStatus)}`,
                                    cursor: isCompleted ? 'not-allowed' : 'pointer',
                                    fontSize: '12px',
                                    background: 'white',
                                    minWidth: '110px',
                                    opacity: isCompleted ? 0.6 : 1
                                  }}
                                >
                                  {ALL_STATUSES.map((status) => {
                                    const isSelectable = isStatusSelectable(currentStatus, status);
                                    const isCurrent = status === currentStatus;
                                    
                                    return (
                                      <option 
                                        key={status} 
                                        value={status}
                                        disabled={!isSelectable && !isCurrent}
                                      >
                                        {isCurrent ? '✓ ' : ''}
                                        {getStatusDisplayName(status)}
                                        {!isSelectable && !isCurrent && ' 🔒'}
                                      </option>
                                    );
                                  })}
                                </select>
                                {order.OrderItems?.length > 1 && (
                                  <button
                                    onClick={() => toggleOrderExpand(order.id)}
                                    style={{
                                      padding: '2px 10px',
                                      background: isExpanded ? '#ff6b6b' : '#e2e8f0',
                                      color: isExpanded ? 'white' : '#2c3e50',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '10px',
                                      width: '100%'
                                    }}
                                  >
                                    {isExpanded ? '▲ Hide' : '▼ All Items'}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan="9" style={{ padding: '10px 20px', background: '#f8fafc' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  <strong style={{ fontSize: '13px', color: '#2c3e50' }}>📦 All Items:</strong>
                                  {order.OrderItems?.map((item, index) => (
                                    <div key={index} style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      padding: '6px 12px',
                                      background: 'white',
                                      borderRadius: '4px',
                                      border: '1px solid #e2e8f0',
                                      fontSize: '13px'
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img 
                                          src={item.Product?.image || 'https://via.placeholder.com/30'} 
                                          alt={item.Product?.name}
                                          style={{ 
                                            width: '30px', 
                                            height: '30px', 
                                            objectFit: 'cover', 
                                            borderRadius: '4px' 
                                          }}
                                          onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/30';
                                          }}
                                        />
                                        <span style={{ fontWeight: '500' }}>
                                          {item.Product?.name || 'Unknown Product'}
                                        </span>
                                      </div>
                                      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                        <span style={{ color: '#64748b' }}>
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
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;