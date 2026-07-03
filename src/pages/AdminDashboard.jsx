import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [categories, setCategories] = useState(['HANDBAGS', 'WATCHES', 'GLASSES']);
  const [formData, setFormData] = useState({
    name: '',
    category: 'HANDBAGS',
    price: '',
    image: '',
    description: '',
    stock: ''
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      
      // Fetch stats
      const statsRes = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(statsRes.data.data);

      // Fetch users
      const usersRes = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(usersRes.data.data);

      // Fetch products
      const productsRes = await axios.get('http://localhost:5000/api/products');
      setProducts(productsRes.data.data);

      // Fetch orders
      const ordersRes = await axios.get('http://localhost:5000/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(ordersRes.data.data);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
      setLoading(false);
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

  const handleAddCategory = () => {
    if (!newCategory.trim()) {
      setMessage('❌ Please enter a category name');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    
    const upperCategory = newCategory.toUpperCase().trim();
    if (categories.includes(upperCategory)) {
      setMessage('❌ Category already exists');
      setMessageType('error');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    
    setCategories([...categories, upperCategory]);
    setFormData({ ...formData, category: upperCategory });
    setNewCategory('');
    setShowAddCategory(false);
    setMessage('✅ Category added successfully!');
    setMessageType('success');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post(
        'http://localhost:5000/api/products',
        {
          name: formData.name,
          category: formData.category,
          price: parseFloat(formData.price),
          image: formData.image,
          description: formData.description,
          stock: parseInt(formData.stock)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setMessage('✅ Product added successfully!');
        setMessageType('success');
        setFormData({
          name: '',
          category: 'HANDBAGS',
          price: '',
          image: '',
          description: '',
          stock: ''
        });
        setShowAddProduct(false);
        fetchAllData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('❌ Failed to add product');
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

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(
        `http://localhost:5000/api/admin/orders/${orderId}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setMessage('✅ Order status updated!');
      setMessageType('success');
      fetchAllData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Failed to update order');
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
                          {order.status}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1>All Users</h1>
              <span style={{ color: '#7f8c8d' }}>Total: {users.length} users</span>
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
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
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
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1>Manage Products</h1>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  className="btn-primary"
                  onClick={() => setShowAddCategory(!showAddCategory)}
                >
                  {showAddCategory ? '✕ Cancel' : '+ Add Category'}
                </button>
                <button 
                  className="btn-primary"
                  onClick={() => {
                    setShowAddProduct(!showAddProduct);
                    setShowAddCategory(false);
                    setFormData({
                      name: '',
                      category: categories[0] || 'HANDBAGS',
                      price: '',
                      image: '',
                      description: '',
                      stock: ''
                    });
                  }}
                >
                  {showAddProduct ? '✕ Cancel' : '+ Add Product'}
                </button>
              </div>
            </div>

            {/* Add Category Form */}
            {showAddCategory && (
              <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                marginBottom: '30px'
              }}>
                <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Add New Category</h3>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Enter category name (e.g., SHOES)"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <button 
                    onClick={handleAddCategory}
                    className="btn-primary"
                  >
                    Add Category
                  </button>
                </div>
                <div style={{ marginTop: '15px' }}>
                  <small style={{ color: '#7f8c8d' }}>Current Categories: {categories.join(', ')}</small>
                </div>
              </div>
            )}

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
                <form onSubmit={handleAddProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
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
                        <option key={cat} value={cat}>{cat}</option>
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
                    <label>Image URL *</label>
                    <input
                      type="text"
                      name="image"
                      placeholder="Enter image URL"
                      value={formData.image}
                      onChange={handleInputChange}
                      required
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
                            fontSize: '13px',
                            transition: 'all 0.3s'
                          }}
                          onMouseOver={(e) => e.target.style.background = '#b91c1c'}
                          onMouseOut={(e) => e.target.style.background = '#dc2626'}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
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
              orders.map((order) => (
                <div key={order.id} style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                  marginBottom: '15px'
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
                    </div>
                    <div>
                      <span className={`status-badge ${order.status}`}>
                        {order.status}
                      </span>
                      <span style={{ fontWeight: 'bold', color: '#ff6b6b', marginLeft: '15px' }}>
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
                  
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      className="status-select"
                      style={{
                        padding: '5px 10px',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;