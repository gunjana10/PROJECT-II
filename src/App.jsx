import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import './styles/App.css';

import { useAuth } from './hooks/useAuth';
import { searchProducts } from './services/api';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Messages from './components/common/Messages';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import PaymentSuccess from './pages/PaymentSuccess';  // ✅ ADD THIS
import PaymentFailure from './pages/PaymentFailure';  // ✅ ADD THIS

function App() {
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  
  const { isLoggedIn, currentUser, login, register, logout } = useAuth();

  useEffect(() => {
    console.log('🔄 App - isLoggedIn:', isLoggedIn);
    console.log('🔄 App - currentUser:', currentUser);
    console.log('🔄 App - isAdmin:', isAdmin);
  }, [isLoggedIn, currentUser, isAdmin]);

  const addToCart = (product, quantity = 1) => {
    const token = localStorage.getItem('token');
    
    if (!token || !isLoggedIn) {
      setErrorMessage('Please login first to add items to cart!');
      navigate('/login');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      const updatedCart = cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
      setCart(updatedCart);
      setSuccessMessage(`${product.name} quantity updated!`);
    } else {
      setCart([...cart, { ...product, quantity: quantity }]);
      setSuccessMessage(`${quantity} × ${product.name} added to cart!`);
    }
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setSearchResults(null);
      return;
    }
    
    try {
      const results = await searchProducts(searchTerm);
      setSearchResults(results);
      navigate('/products');
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults(null);
  };

  const handleLogin = (userData) => {
    login(userData);
    
    if (userData.isAdmin) {
      setIsAdmin(true);
      setSuccessMessage('Welcome Admin!');
    } else {
      setSuccessMessage('Login successful!');
    }
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleRegister = (userData) => {
    const result = register(userData);
    if (result.success) {
      setSuccessMessage('Registration successful!');
      setTimeout(() => setSuccessMessage(''), 3000);
      navigate('/login');
    }
    return result;
  };

  const handleLogout = () => {
    logout();
    setIsAdmin(false);
    setCart([]);
    setSuccessMessage('Logged out successfully');
    setTimeout(() => setSuccessMessage(''), 3000);
    navigate('/');
  };

  return (
    <div>
      <Navbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        handleSearch={handleSearch}
        clearSearch={clearSearch}
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        handleLogout={handleLogout}
        cartCount={cart.length}
        isAdmin={isAdmin}
      />

      <Messages
        errorMessage={errorMessage}
        setErrorMessage={setErrorMessage}
        successMessage={successMessage}
        setSuccessMessage={setSuccessMessage}
      />

      <Routes>
        <Route path="/" element={<Home addToCart={addToCart} />} />
        <Route path="/home" element={<Home addToCart={addToCart} />} />
        <Route path="/products" element={
          <Products
            addToCart={addToCart}
            searchTerm={searchTerm}
            searchResults={searchResults}
            clearSearch={clearSearch}
          />
        } />
        <Route path="/products/:id" element={
          <ProductDetail addToCart={addToCart} />
        } />
        <Route path="/login" element={
          <Login 
            onLogin={handleLogin}
            setIsAdmin={setIsAdmin}
          />
        } />
        <Route path="/register" element={
          <Register 
            onRegister={handleRegister}
          />
        } />
        <Route path="/cart" element={
          <Cart 
            cart={cart} 
            setCart={setCart} 
            isLoggedIn={isLoggedIn} 
          />
        } />
        <Route path="/orders" element={<Orders />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/dashboard" element={<UserDashboard />} />
        
        {/* ✅ ADD THESE PAYMENT ROUTES */}
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failure" element={<PaymentFailure />} />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;