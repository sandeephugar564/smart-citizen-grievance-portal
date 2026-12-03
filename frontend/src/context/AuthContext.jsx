import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('scgs_token');
      const storedUser = localStorage.getItem('scgs_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error('Failed to parse stored user authentication:', e);
      localStorage.removeItem('scgs_token');
      localStorage.removeItem('scgs_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: receivedToken, user: receivedUser } = res.data;

      localStorage.setItem('scgs_token', receivedToken);
      localStorage.setItem('scgs_user', JSON.stringify(receivedUser));

      setToken(receivedToken);
      setUser(receivedUser);

      toast.success(res.data.message || `Welcome, ${receivedUser.name}!`);
      return { success: true, user: receivedUser };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const register = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      const { token: receivedToken, user: receivedUser } = res.data;

      localStorage.setItem('scgs_token', receivedToken);
      localStorage.setItem('scgs_user', JSON.stringify(receivedUser));

      setToken(receivedToken);
      setUser(receivedUser);

      toast.success(res.data.message || 'Registration successful!');
      return { success: true, user: receivedUser };
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed.';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem('scgs_token');
    localStorage.removeItem('scgs_user');
    setToken(null);
    setUser(null);
    toast.success('You have been logged out.');
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isCitizen: user?.role === 'CITIZEN',
    isAdmin: user?.role === 'ADMIN',
    isOfficer: user?.role === 'OFFICER',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
