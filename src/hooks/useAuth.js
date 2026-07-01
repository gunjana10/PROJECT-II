import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('fashionHubUser');
    if (savedUser) {
      setIsLoggedIn(true);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      const userData = { name: user.firstName + ' ' + user.lastName, email: user.email };
      setIsLoggedIn(true);
      setCurrentUser(userData);
      localStorage.setItem('fashionHubUser', JSON.stringify(userData));
      return { success: true };
    }
    return { success: false, message: 'Invalid email or password' };
  };

  const register = (userData) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'Email already registered' };
    }
    
    users.push(userData);
    localStorage.setItem('users', JSON.stringify(users));
    
    const userInfo = { name: userData.firstName + ' ' + userData.lastName, email: userData.email };
    setIsLoggedIn(true);
    setCurrentUser(userInfo);
    localStorage.setItem('fashionHubUser', JSON.stringify(userInfo));
    
    return { success: true };
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('fashionHubUser');
  };

  return { isLoggedIn, currentUser, login, register, logout };
};