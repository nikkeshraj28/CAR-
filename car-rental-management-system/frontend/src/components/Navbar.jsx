import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo"><Car size={28} /> LuxeDrive</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/cars">Fleet</Link>
        {!user ? (
          <>
            <Link to="/login" className="btn-outline">Login</Link>
            <Link to="/register" className="btn-primary">Register</Link>
          </>
        ) : (
          <>
            <Link to={user.role === 'admin' ? '/admin' : '/my-bookings'} className="btn-outline">
              <LayoutDashboard size={18} /> Dashboard
            </Link>
            <button onClick={handleLogout} className="btn-danger"><LogOut size={18} /> Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
