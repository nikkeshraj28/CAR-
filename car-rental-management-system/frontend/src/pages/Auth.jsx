import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Auth = ({ type }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (type === 'login') {
        const res = await api.post('/auth/login', formData);
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate(res.data.user.role === 'admin' ? '/admin' : '/my-bookings');
      } else {
        await api.post('/auth/register', formData);
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
        <h2 className="text-center mb-4">{type === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        {error && <p style={{ color: '#ff4d4d', marginBottom: '15px' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          {type === 'register' && (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" autoComplete="name" onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="tel" autoComplete="tel" onChange={e => setFormData({...formData, phone: e.target.value})} required />
              </div>
            </>
          )}
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" autoComplete="email" onChange={e => setFormData({...formData, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" autoComplete={type === 'login' ? 'current-password' : 'new-password'} minLength={8} onChange={e => setFormData({...formData, password: e.target.value})} required />
          </div>
          <button type="submit" className="btn-primary w-100">{type === 'login' ? 'Login' : 'Register'}</button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
