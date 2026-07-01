import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h3>FASHION<span>HUB</span></h3>
            <p>Your one-stop shop for premium fashion accessories.</p>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li>About Us</li>
              <li>Contact Us</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Categories</h4>
            <ul>
              <li>Handbags</li>
              <li>Watches</li>
              <li>Glasses</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Follow Us</h4>
            <div className="socials">
              <span>Facebook</span>
              <span>Instagram</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 FashionHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;