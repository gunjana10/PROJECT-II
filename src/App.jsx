import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import './styles/App.css';

import { products } from './data/products';
import { useAuth } from './hooks/useAuth';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Messages from './components/common/Messages';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';

function App() {
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();
  
  const { isLoggedIn, currentUser, login, register, logout } = useAuth();

  const addToCart = (product) => {
    if (!isLoggedIn) {
      setErrorMessage('Please login first to add items to cart!');
      navigate('/login');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }
    setCart([...cart, product]);
    setSuccessMessage(`${product.name} added to cart!`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setSearchResults(null);
      return;
    }
    const results = products.filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setSearchResults(results);
    navigate('/products');
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults(null);
  };

  const handleLogin = (email, password) => {
    const result = login(email, password);
    if (result.success) {
      setSuccessMessage('Login successful!');
      setTimeout(() => setSuccessMessage(''), 3000);
      navigate('/');
    }
    return result;
  };

  const handleRegister = (userData) => {
    const result = register(userData);
    if (result.success) {
      setSuccessMessage('Registration successful!');
      setTimeout(() => setSuccessMessage(''), 3000);
      navigate('/');
    }
    return result;
  };

  const handleLogout = () => {
    logout();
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
      />

      <Messages
        errorMessage={errorMessage}
        setErrorMessage={setErrorMessage}
        successMessage={successMessage}
        setSuccessMessage={setSuccessMessage}
      />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/products" element={
          <Products
            products={products}
            addToCart={addToCart}
            searchTerm={searchTerm}
            searchResults={searchResults}
            clearSearch={clearSearch}
          />
        } />
        <Route path="/login" element={
          <Login onLogin={handleLogin} />
        } />
        <Route path="/register" element={
          <Register onRegister={handleRegister} />
        } />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;