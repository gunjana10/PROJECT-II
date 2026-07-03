import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = ({ onLogin, setIsAdmin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('🔑 Attempting login with:', { email });

      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      console.log('🔑 Login response:', response.data);

      if (response.data.success) {
        const userData = response.data.data;
        
        // Save to localStorage
        localStorage.setItem('token', userData.token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        console.log('✅ User data:', userData);
        console.log('✅ isAdmin value:', userData.isAdmin);

        // Call onLogin from App.jsx
        if (onLogin) {
          onLogin(userData);
        }

        // CHECK: Redirect based on user role
        // This is the important part - check if isAdmin is true or 1
        if (userData.isAdmin === true || userData.isAdmin === 1) {
          console.log('🔑 Redirecting to Admin Dashboard');
          if (setIsAdmin) setIsAdmin(true);
          localStorage.setItem('adminToken', userData.token);
          localStorage.setItem('adminUser', JSON.stringify(userData));
          navigate('/admin/dashboard');
        } else {
          console.log('🔑 Redirecting to User Dashboard');
          navigate('/dashboard');
        }
      }
    } catch (err) {
      console.error('❌ Login error:', err.response?.data);
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Welcome Back!</h2>
        <p>Login to your account</p>
        
        {error && (
          <div style={{
            background: '#fee2e2',
            color: '#dc2626',
            padding: '10px',
            borderRadius: '8px',
            marginBottom: '15px',
            textAlign: 'center'
          }}>
            ❌ {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <p className="switch-text">
          Don't have an account? <Link to="/register">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;