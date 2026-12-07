import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Car, CheckCircle, Clock, DollarSign } from 'lucide-react';

const CustomerDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [metrics, setMetrics] = useState({ total: 0, active: 0, completed: 0, spent: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api.get('/bookings').then(res => {
      const data = res.data;
      setBookings(data);

      let active = 0, completed = 0, spent = 0;
      data.forEach(b => {
        if (b.booking_status === 'approved') active++;
        if (b.booking_status === 'completed') completed++;
        if (b.payment_status === 'completed') spent += Number(b.total_amount);
      });
      setMetrics({ total: data.length, active, completed, spent });
    }).catch(err => {
      setLoadError(err.response?.data?.error || 'Unable to load booking history. Check the backend and database connection.');
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container">Loading booking history…</div>;
  if (loadError) return <div className="container" role="alert">{loadError}</div>;

  return (
    <div className="container">
      <h2 className="mb-4">My Dashboard</h2>
      
      {/* Customer Metrics */}
      <div className="grid-4 mb-4">
        <div className="glass-panel text-center">
            <Car size={32} color="var(--primary)" className="mb-2"/>
            <h3 style={{ fontSize: '1.8rem' }}>{metrics.total}</h3>
            <p className="text-muted">Total Bookings</p>
        </div>
        <div className="glass-panel text-center">
            <Clock size={32} color="var(--primary)" className="mb-2"/>
            <h3 style={{ fontSize: '1.8rem' }}>{metrics.active}</h3>
            <p className="text-muted">Active Rentals</p>
        </div>
        <div className="glass-panel text-center">
            <CheckCircle size={32} color="var(--primary)" className="mb-2"/>
            <h3 style={{ fontSize: '1.8rem' }}>{metrics.completed}</h3>
            <p className="text-muted">Completed Rentals</p>
        </div>
        <div className="glass-panel text-center">
            <DollarSign size={32} color="var(--primary)" className="mb-2"/>
            <h3 style={{ fontSize: '1.8rem' }}>₹{metrics.spent.toLocaleString('en-IN')}</h3>
            <p className="text-muted">Amount Spent</p>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Car Details</th>
              <th>Pickup Date</th>
              <th>Return Date</th>
              <th>Days</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Payment</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? <tr><td colSpan="8" className="text-center">No bookings found.</td></tr> : null}
            {bookings.map(b => (
              <tr key={b.id}>
                <td>#{b.id}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <img src={b.image_url || b.image} alt={`${b.brand} ${b.model}`} loading="lazy" onError={e => { e.currentTarget.style.visibility = 'hidden'; }} style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                    <div><strong>{b.brand} {b.model}</strong></div>
                  </div>
                </td>
                <td>{new Date(b.pickup_date).toLocaleDateString()}</td>
                <td>{new Date(b.return_date).toLocaleDateString()}</td>
                <td>{b.total_days}</td>
                <td>₹{Number(b.total_amount).toLocaleString('en-IN')}</td>
                <td><span className={`status-badge status-${b.booking_status}`}>{b.booking_status}</span></td>
                <td><span className={`status-badge status-${b.payment_status}`}>{b.payment_status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerDashboard;
