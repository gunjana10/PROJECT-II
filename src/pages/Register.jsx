import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { validateRegister } from '../utils/validation';

const Register = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    gender: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validationErrors = validateRegister(formData);
    setErrors(validationErrors);
    
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    
    const result = onRegister(formData);
    if (result.success) {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        gender: '',
        password: '',
        confirmPassword: ''
      });
      setErrors({});
      setErrorMessage('');
      navigate('/');
    } else {
      setErrorMessage(result.message);
    }
  };

  return (
    <div className="page-container">
      <div className="register-card">
        <h2>Create Account</h2>
        <p>Join FashionHub today</p>
        {errorMessage && <div className="error-text">{errorMessage}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input 
              type="text" 
              name="firstName"
              placeholder="First Name *" 
              value={formData.firstName} 
              onChange={handleChange} 
            />
            {errors.firstName && <span className="error-text">{errors.firstName}</span>}
          </div>

          <div className="form-group">
            <input 
              type="text" 
              name="lastName"
              placeholder="Last Name *" 
              value={formData.lastName} 
              onChange={handleChange} 
            />
            {errors.lastName && <span className="error-text">{errors.lastName}</span>}
          </div>

          <div className="form-group">
            <input 
              type="email" 
              name="email"
              placeholder="Email Address *" 
              value={formData.email} 
              onChange={handleChange} 
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <input 
              type="tel" 
              name="phone"
              placeholder="Phone Number (10 digits) *" 
              value={formData.phone} 
              onChange={handleChange} 
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <input 
              type="text" 
              name="address"
              placeholder="Full Address *" 
              value={formData.address} 
              onChange={handleChange} 
            />
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>

          <div className="form-group">
            <input 
              type="text" 
              name="city"
              placeholder="City *" 
              value={formData.city} 
              onChange={handleChange} 
            />
            {errors.city && <span className="error-text">{errors.city}</span>}
          </div>

          <div className="form-group">
            <select name="gender" value={formData.gender} onChange={handleChange}>
              <option value="">Select Gender *</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {errors.gender && <span className="error-text">{errors.gender}</span>}
          </div>

          <div className="form-group">
            <input 
              type="password" 
              name="password"
              placeholder="Password (min 6 chars) *" 
              value={formData.password} 
              onChange={handleChange} 
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="form-group">
            <input 
              type="password" 
              name="confirmPassword"
              placeholder="Confirm Password *" 
              value={formData.confirmPassword} 
              onChange={handleChange} 
            />
            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
          </div>

          <button type="submit">Register</button>
        </form>
        <p className="register-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;