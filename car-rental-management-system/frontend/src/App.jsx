import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Cars from './pages/Cars';
import CarDetails from './pages/CarDetails';
import Auth from './pages/Auth';
import Booking from './pages/Booking';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';

const PrivateRoute = ({ children, role }) => {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <Router>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/cars"       element={<Cars />} />
          <Route path="/cars/:id"   element={<CarDetails />} />
          <Route path="/login"      element={<Auth type="login" />} />
          <Route path="/register"   element={<Auth type="register" />} />

          <Route path="/book/:id"     element={<PrivateRoute><Booking /></PrivateRoute>} />
          <Route path="/my-bookings"  element={<PrivateRoute><CustomerDashboard /></PrivateRoute>} />

          <Route path="/admin/*" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
