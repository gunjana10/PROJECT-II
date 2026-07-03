import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Cart = ({ cart, setCart, isLoggedIn }) => {
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    phone: ''
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setCart(cart.map(item =>
      item.id === productId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      setCart([]);
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const handleAddressChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value
    });
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!isLoggedIn) {
      setError('Please login first!');
      setLoading(false);
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty!');
      setLoading(false);
      return;
    }

    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.phone) {
      setError('Please fill in all shipping details');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      const orderItems = cart.map(item => ({
        product: item.id,
        quantity: item.quantity || 1,
        price: item.price
      }));

      console.log('📦 Order Data:', { items: orderItems, shippingAddress });

      const response = await axios.post(
        'http://localhost:5000/api/orders',
        {
          items: orderItems,
          shippingAddress: shippingAddress
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log('✅ Order Response:', response.data);

      if (response.data.success) {
        setOrderId(response.data.data.id);
        setOrderPlaced(true);
        setCart([]);
      }
    } catch (err) {
      console.error('❌ Order Error:', err);
      console.error('❌ Error Response:', err.response);
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Order Success
  if (orderPlaced) {
    return (
      <div className="page-container">
        <div className="order-success-container">
          <div className="success-icon">✅</div>
          <h1>Order Placed Successfully!</h1>
          <p>Thank you for your order! We'll process it shortly.</p>
          <p className="order-id">Order ID: #{orderId || 'N/A'}</p>
          <div className="order-success-actions">
            <Link to="/orders" className="btn-primary">View My Orders</Link>
            <Link to="/" className="btn-secondary">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart
  if (cart.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-cart-container">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>Looks like you haven't added any items to your cart yet.</p>
          <Link to="/products" className="btn-primary">Start Shopping</Link>
        </div>
      </div>
    );
  }

  // Cart with items
  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="cart-title">Shopping Cart ({totalItems} items)</h1>
        
        {error && (
          <div style={{
            background: '#fee2e2',
            color: '#dc2626',
            padding: '10px 20px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            ❌ {error}
          </div>
        )}
        
        <div className="cart-grid">
          <div className="cart-items-section">
            <div className="cart-items-header">
              <h3>Items ({totalItems})</h3>
              <button onClick={clearCart} className="clear-cart-btn">Clear Cart</button>
            </div>

            {cart.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div className="cart-item-details">
                  <h4>{item.name}</h4>
                  <p className="cart-item-category">{item.category}</p>
                  <div className="cart-item-actions">
                    <div className="cart-quantity">
                      <button onClick={() => updateQuantity(item.id, (item.quantity || 1) - 1)} className="qty-btn">−</button>
                      <span className="qty-number">{item.quantity || 1}</span>
                      <button onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)} className="qty-btn">+</button>
                    </div>
                    <p className="cart-item-price">Rs. {(item.price * (item.quantity || 1)).toLocaleString()}</p>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="remove-item-btn">✕</button>
              </div>
            ))}

            <div className="cart-summary">
              <div className="cart-total">
                <span>Subtotal ({totalItems} items):</span>
                <span className="cart-total-price">Rs. {total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="checkout-section">
            <div className="checkout-card">
              <h3>Shipping Details</h3>
              {!isLoggedIn ? (
                <div className="login-to-checkout">
                  <p>Please login to place order</p>
                  <Link to="/login" className="btn-primary">Login</Link>
                </div>
              ) : (
                <form onSubmit={placeOrder} className="checkout-form">
                  <div className="form-group">
                    <label>Delivery Address *</label>
                    <input
                      type="text"
                      name="address"
                      placeholder="Enter your full address"
                      value={shippingAddress.address}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="city"
                      placeholder="Enter your city"
                      value={shippingAddress.city}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter your phone number"
                      value={shippingAddress.phone}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="order-summary">
                    <h4>Order Summary</h4>
                    <div className="summary-row">
                      <span>Subtotal ({totalItems} items):</span>
                      <span>Rs. {total.toLocaleString()}</span>
                    </div>
                    <div className="summary-row">
                      <span>Delivery:</span>
                      <span>Free</span>
                    </div>
                    <div className="summary-row total-row">
                      <span>Total:</span>
                      <span>Rs. {total.toLocaleString()}</span>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="place-order-btn"
                    disabled={loading}
                  >
                    {loading ? 'Placing Order...' : `Place Order (Rs. ${total.toLocaleString()})`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;