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
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  
  // Search and Filter States for Users
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showInactive, setShowInactive] = useState(false);
  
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
  // Each status can only move forward in the flow
  const STATUS_TRANSITIONS = {
    'pending': ['processing', 'cancelled'],
    'processing': ['shipped', 'cancelled'],
    'shipped': ['delivered', 'cancelled'],
    'delivered': [],
    'cancelled': []
  };

  // All possible statuses in order
  const ALL_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  // Check if a status can be selected from current status
  const isStatusSelectable = (currentStatus, targetStatus) => {
    if (currentStatus === targetStatus) return false;
    if (currentStatus === 'delivered' || currentStatus === 'cancelled') return false;
    return STATUS_TRANSITIONS[currentStatus]?.includes(targetStatus) || false;
  };

  // Get status display name
  const getStatusDisplayName = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Get status color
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

  // Get status icon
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

  // Enhanced order status update with validation
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const currentStatus = order.status;

    // Check if the new status is allowed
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

        {/* ORDERS TAB - Enhanced with dropdown status management */}
        {activeTab === 'orders' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h1>All Orders</h1>
              <span style={{ color: '#7f8c8d' }}>Total: {orders.length} orders</span>
            </div>
            
            {orders.length === 0 ? (
              <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '12px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
              }}>
                <p style={{ fontSize: '18px', color: '#7f8c8d' }}>No orders yet.</p>
              </div>
            ) : (
              orders.map((order) => {
                const currentStatus = order.status;
                const isCompleted = currentStatus === 'delivered' || currentStatus === 'cancelled';
                
                return (
                  <div key={order.id} style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                    marginBottom: '15px',
                    borderLeft: `4px solid ${getStatusColor(currentStatus)}`,
                    opacity: isCompleted ? 0.8 : 1
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}>
                      <div>
                        <strong>Order #{order.id}</strong>
                        <span style={{ marginLeft: '15px', color: '#7f8c8d', fontSize: '14px' }}>
                          {order.User?.firstName} {order.User?.lastName}
                        </span>
                        <span style={{ marginLeft: '15px', fontSize: '12px', color: '#7f8c8d' }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span className={`status-badge ${order.status}`} style={{
                          background: getStatusColor(currentStatus),
                          color: 'white',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '13px'
                        }}>
                          {getStatusIcon(currentStatus)} {getStatusDisplayName(currentStatus)}
                        </span>
                        <span style={{ fontWeight: 'bold', color: '#ff6b6b', fontSize: '16px' }}>
                          Rs. {order.totalAmount?.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <div style={{ marginBottom: '10px' }}>
                      {order.OrderItems?.map((item, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '5px 0',
                          borderBottom: '1px solid #f1f3f5',
                          fontSize: '14px'
                        }}>
                          <span>{item.Product?.name}</span>
                          <span>×{item.quantity} = Rs. {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginTop: '10px',
                      paddingTop: '10px',
                      borderTop: '1px solid #f1f3f5',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}>
                      {/* Status Dropdown with disabled options */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <label style={{ fontSize: '13px', color: '#7f8c8d', fontWeight: '500' }}>
                          Update Status:
                        </label>
                        <select
                          value={currentStatus}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          disabled={isCompleted}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: `2px solid ${getStatusColor(currentStatus)}`,
                            cursor: isCompleted ? 'not-allowed' : 'pointer',
                            fontSize: '13px',
                            background: 'white',
                            minWidth: '150px',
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
                                style={{
                                  color: isSelectable || isCurrent ? 'black' : '#b0b0b0',
                                  background: isCurrent ? getStatusColor(status) : 'white',
                                  padding: '5px'
                                }}
                              >
                                {isCurrent ? '✓ ' : ''}
                                {getStatusIcon(status)} {getStatusDisplayName(status)}
                                {!isSelectable && !isCurrent && ' 🔒'}
                              </option>
                            );
                          })}
                        </select>
                        
                        {/* Status info text */}
                        <span style={{ fontSize: '12px', color: '#7f8c8d' }}>
                          {isCompleted ? (
                            '🔒 Status locked'
                          ) : (
                            `→ ${ALL_STATUSES.filter(s => isStatusSelectable(currentStatus, s)).map(s => getStatusDisplayName(s)).join(', ') || 'No changes available'}`
                          )}
                        </span>
                      </div>
                      
                      {/* Order Info */}
                      <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                        {isCompleted ? (
                          <span>📦 Order {getStatusDisplayName(currentStatus).toLowerCase()}</span>
                        ) : (
                          <span> </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;