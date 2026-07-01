import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ 
  searchTerm, 
  setSearchTerm, 
  handleSearch, 
  clearSearch,
  isLoggedIn,
  currentUser,
  handleLogout,
  cartCount
}) => {
  return (
    <header className="header">
      <nav className="navbar">
        <Link to="/" className="logo" onClick={clearSearch}>
          FASHION<span>HUB</span>
        </Link>
        
        <ul className="nav-menu">
          <li>
            <Link to="/" className="nav-link" onClick={clearSearch}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/products" className="nav-link" onClick={clearSearch}>
              Products
            </Link>
          </li>
        </ul>
        
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit">🔍</button>
        </form>
        
        <div className="auth-buttons">
          {isLoggedIn ? (
            <div className="user-info">
              <span>👋 {currentUser?.name}</span>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="login-nav-btn">Login</Link>
              <Link to="/register" className="register-nav-btn">Register</Link>
            </>
          )}
          <span className="cart-icon">🛒 <sup>{cartCount}</sup></span>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;