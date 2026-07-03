import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ 
  searchTerm, 
  setSearchTerm, 
  handleSearch, 
  clearSearch,
  isLoggedIn,
  currentUser,
  handleLogout,
  cartCount,
  isAdmin
}) => {
  const location = useLocation();
  
  // Check if user is on admin page
  const isAdminPage = location.pathname.startsWith('/admin');

  // If on admin page, show admin navbar ONLY
  if (isAdminPage) {
    return (
      <header className="admin-navbar">
        <div className="admin-navbar-inner">
          <Link to="/admin/dashboard" className="admin-navbar-logo">
            🛍️ FashionHub <span>Admin</span>
          </Link>
          <div className="admin-navbar-user">
            <span>👋 {currentUser?.name || currentUser?.firstName || 'Admin'}</span>
            <button onClick={handleLogout} className="admin-navbar-logout">
              Logout
            </button>
          </div>
        </div>
      </header>
    );
  }

  // Regular user navbar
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
          {isLoggedIn && !isAdmin && (
            <li>
              <Link to="/dashboard" className="nav-link">
                📊 Dashboard
              </Link>
            </li>
          )}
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
              <span>👋 {currentUser?.name || currentUser?.firstName || 'User'}</span>
              {isAdmin && (
                <Link to="/admin/dashboard" className="admin-link">
                  👑 Admin
                </Link>
              )}
              <Link to="/orders" className="orders-link">📋 Orders</Link>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="login-nav-btn">Login</Link>
              <Link to="/register" className="register-nav-btn">Register</Link>
            </>
          )}
          <Link to="/cart" className="cart-icon">
            🛒 <sup>{cartCount}</sup>
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;