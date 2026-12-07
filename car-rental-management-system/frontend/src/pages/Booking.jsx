import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Fuel, Settings, Users, Calendar } from 'lucide-react';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar]               = useState(null);
  const [pickup, setPickup]         = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [total, setTotal]           = useState({ days: 0, amount: 0 });
  const [error, setError]           = useState('');
  const [imgFailed, setImgFailed]   = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setCar(null);
    setError('');
    setImgFailed(false);
    api.get(`/cars/${id}`).then(res => setCar(res.data)).catch(err => {
      setError(err.response?.status === 404 ? 'Car not found.' : 'Unable to load vehicle details. Check the backend and database connection.');
    });
  }, [id]);

  useEffect(() => {
    if (pickup && returnDate && car) {
      const p = new Date(pickup);
      const r = new Date(returnDate);
      const diffDays = Math.round((r - p) / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        setTotal({ days: diffDays, amount: diffDays * parseFloat(car.price_per_day) });
      } else {
        setTotal({ days: 0, amount: 0 });
      }
    }
  }, [pickup, returnDate, car]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (total.days <= 0) return setError('Please select valid dates (return must be after pickup).');
    try {
      const res = await api.post('/bookings', {
        car_id: id,
        pickup_date: pickup,
        return_date: returnDate,
      });
      const payment = await api.post('/payments', {
        booking_id: res.data.bookingId,
        amount: res.data.total_amount,
        payment_method: 'DEMO_CARD',
      });
      alert(`DEMO payment recorded. Reference: ${payment.data.transaction_reference}`);
      navigate('/my-bookings');
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
    }
  };

  if (!car) return (
    <div className="container" style={{ textAlign: 'center', padding: '60px 0' }}>
      {error ? <p style={{ color: '#ff4d4d' }}>{error}</p> : <p style={{ color: 'var(--text-muted)' }}>Loading vehicle details…</p>}
    </div>
  );

  return (
    <div className="container" style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', alignItems: 'flex-start' }}>

      {/* Left: Car Info Panel */}
      <div style={{ flex: '1 1 340px' }}>
        <div style={{ borderRadius: '20px', overflow: 'hidden', marginBottom: '24px', background: '#1a1d24' }}>
          {imgFailed ? (
            <div className="img-fallback" style={{ height: '220px' }}>
              <span style={{ fontSize: '3rem' }}>🚗</span>
              <span>Image unavailable</span>
            </div>
          ) : (
            <img
              src={car.image_url || car.image}
              alt={`${car.brand} ${car.model}`}
              style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
              onError={() => setImgFailed(true)}
            />
          )}
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>
            {car.brand}
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>
            {car.model} <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '1.1rem' }}>{car.year}</span>
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            <span className="car-spec-chip"><Fuel size={12} />{car.fuel_type}</span>
            <span className="car-spec-chip"><Settings size={12} />{car.transmission}</span>
            <span className="car-spec-chip"><Users size={12} />{car.seats} Seats</span>
            <span className="car-spec-chip"><Calendar size={12} />{car.car_type}</span>
          </div>
          {car.description && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '16px' }}>
              {car.description.slice(0, 160)}{car.description.length > 160 ? '…' : ''}
            </p>
          )}
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>
            ₹{Number(car.price_per_day).toLocaleString('en-IN')}
            <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 400 }}> / day</span>
          </div>
        </div>
      </div>

      {/* Right: Booking Form */}
      <div className="glass-panel" style={{ flex: '1 1 360px', padding: '40px' }}>
        <h2 style={{ marginBottom: '6px' }}>Complete Your Booking</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '0.9rem' }}>Select your rental dates below</p>

        {error && (
          <div style={{ background: 'rgba(220,53,69,0.1)', border: '1px solid rgba(220,53,69,0.3)', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', color: '#ff4d4d', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleBooking}>
          <div className="form-group">
            <label>📅 Pickup Date</label>
            <input type="date" required min={today} value={pickup} onChange={e => { setPickup(e.target.value); setError(''); }} />
          </div>
          <div className="form-group">
            <label>📅 Return Date</label>
            <input type="date" required min={pickup || today} value={returnDate} onChange={e => { setReturnDate(e.target.value); setError(''); }} />
          </div>

          {/* Summary */}
          <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border-color)', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Rental Duration</span>
              <strong>{total.days > 0 ? `${total.days} day${total.days > 1 ? 's' : ''}` : '—'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Rate</span>
              <strong>₹{Number(car.price_per_day).toLocaleString('en-IN')}/day</strong>
            </div>
            <div style={{ height: '1px', background: 'var(--border-color)', margin: '12px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>Total Amount</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)' }}>
                {total.amount > 0 ? `₹${Number(total.amount).toLocaleString('en-IN')}` : '—'}
              </span>
            </div>
          </div>

          {car.status !== 'available' && (
            <p style={{ color: '#ffb36b', marginBottom: '16px' }}>This vehicle is currently unavailable for booking.</p>
          )}
          <button
            type="submit"
            className="btn-primary w-100"
            disabled={total.days <= 0 || car.status !== 'available'}
            style={{ padding: '15px', fontSize: '1rem', opacity: total.days <= 0 || car.status !== 'available' ? 0.5 : 1 }}
          >
            Confirm Booking & DEMO Payment
          </button>
          <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '12px' }}>
            DEMO only. No real payment method is charged.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Booking;
