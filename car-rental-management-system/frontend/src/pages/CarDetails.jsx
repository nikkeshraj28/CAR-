import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Fuel, Settings, Users, Calendar, Palette, Hash,
  Tag, CheckCircle, ArrowLeft, ShieldCheck
} from 'lucide-react';

const FEATURE_ICONS = {
  'Air Conditioning': '❄️',
  'Bluetooth': '📶',
  'Touchscreen Display': '📱',
  'Rear Camera': '📷',
  '360 Camera': '🎥',
  'Parking Sensors': '🅿️',
  'GPS': '🗺️',
  'Cruise Control': '🚀',
  'USB Charging': '🔌',
  'Wireless Charging': '⚡',
  'Heated Seats': '🔥',
  'Ventilated Seats': '💨',
  'Sunroof': '☀️',
  'Panoramic Roof': '🌅',
  'Ambient Lighting': '💡',
  'Massaging Seats': '💆',
  'Captain Seats': '🪑',
  'Rear AC Vents': '🌬️',
  'ADAS': '🤖',
  '7 Airbags': '🛡️',
  '4WD Lock': '🔒',
  'AWD': '⚙️',
  'Burmester Sound': '🎵',
  'B&O Sound': '🎵',
  'Bose Sound': '🎵',
  'Sony Sound': '🎵',
  'Virtual Cockpit': '🖥️',
};

const CarImageHero = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className="car-detail-hero">
      {failed ? (
        <div className="img-fallback" style={{ aspectRatio: '16/7' }}>
          <span style={{ fontSize: '4rem' }}>🚗</span>
          <span>Image unavailable</span>
        </div>
      ) : (
        <img src={src} alt={alt} loading="eager" onError={() => setFailed(true)} />
      )}
    </div>
  );
};

const SpecItem = ({ icon: Icon, label, value }) => (
  <div className="spec-item">
    <div className="spec-item__label">{label}</div>
    <div className="spec-item__value" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {Icon && <Icon size={16} color="var(--primary)" />}
      {value || '—'}
    </div>
  </div>
);

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setCar(null);
    api.get(`/cars/${id}`)
      .then(res => { setCar(res.data); setLoading(false); })
      .catch(err => {
        setError(err.response?.status === 404 ? 'Car not found.' : 'Unable to load car details. Check the backend and database connection.');
        setLoading(false);
      });
  }, [id]);

  if (loading) return (
    <div className="container" style={{ textAlign: 'center', padding: '80px 0' }}>
      <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🚗</div>
      <p style={{ color: 'var(--text-muted)' }}>Loading car details…</p>
    </div>
  );

  if (error || !car) return (
    <div className="container" style={{ textAlign: 'center', padding: '80px 0' }}>
      <p style={{ color: '#ff4d4d', marginBottom: '20px' }}>{error || 'Car not found'}</p>
      <Link to="/cars" className="btn-outline">← Back to Fleet</Link>
    </div>
  );

  const features = Array.isArray(car.features)
    ? car.features
    : typeof car.features === 'string'
      ? car.features.split(',').map(f => f.trim()).filter(Boolean)
      : [];

  return (
    <div className="container" style={{ maxWidth: '1100px' }}>
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="btn-outline btn-sm"
        style={{ marginBottom: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
      >
        <ArrowLeft size={16} /> Back to Fleet
      </button>

      {/* Hero image */}
      <div style={{ marginBottom: '36px' }}>
        <CarImageHero src={car.image_url || car.image} alt={`${car.brand} ${car.model}`} />
      </div>

      {/* Header row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', marginBottom: '32px' }}>
        <div>
          <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>
            {car.brand}
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '10px' }}>
            {car.model} <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '1.6rem' }}>{car.year}</span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span className={`status-badge status-${car.status}`}>{car.status}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{car.car_type}</span>
            {car.registration_no && (
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Hash size={12} />{car.registration_no}
              </span>
            )}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '2.8rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>
            ₹{Number(car.price_per_day).toLocaleString('en-IN')}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>per day</div>
          {car.status === 'available' ? (
            <Link to={`/book/${car.id}`} className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              Book Now
            </Link>
          ) : (
            <button className="btn-outline" disabled style={{ padding: '14px 32px', opacity: 0.4, cursor: 'not-allowed' }}>
              Currently Unavailable
            </button>
          )}
        </div>
      </div>

      {/* Specifications */}
      <div className="glass-panel" style={{ padding: '28px', marginBottom: '28px' }}>
        <h3 style={{ marginBottom: '20px', fontSize: '1.1rem', fontWeight: 700 }}>Specifications</h3>
        <div className="spec-grid">
          <SpecItem icon={Tag}      label="Brand"        value={car.brand} />
          <SpecItem icon={null}     label="Model"        value={car.model} />
          <SpecItem icon={Calendar} label="Year"         value={car.year} />
          <SpecItem icon={null}     label="Category"     value={car.car_type} />
          <SpecItem icon={Fuel}     label="Fuel Type"    value={car.fuel_type} />
          <SpecItem icon={Settings} label="Transmission" value={car.transmission} />
          <SpecItem icon={Users}    label="Seating"      value={`${car.seats} Seats`} />
          <SpecItem icon={Palette}  label="Color"        value={car.color} />
          <SpecItem icon={Hash}     label="Reg. Number"  value={car.registration_no} />
          <SpecItem icon={ShieldCheck} label="Status"   value={car.status} />
        </div>
      </div>

      {/* Description */}
      {car.description && (
        <div className="glass-panel" style={{ padding: '28px', marginBottom: '28px' }}>
          <h3 style={{ marginBottom: '14px', fontSize: '1.1rem', fontWeight: 700 }}>About this Car</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.75, fontSize: '0.95rem' }}>{car.description}</p>
        </div>
      )}

      {/* Features */}
      {features.length > 0 && (
        <div className="glass-panel" style={{ padding: '28px', marginBottom: '28px' }}>
          <h3 style={{ marginBottom: '18px', fontSize: '1.1rem', fontWeight: 700 }}>Features & Amenities</h3>
          <div className="features-grid">
            {features.map(f => (
              <span key={f} className="feature-tag">
                {FEATURE_ICONS[f] || <CheckCircle size={12} />} {f}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* CTA Banner */}
      {car.status === 'available' && (
        <div className="glass-panel" style={{ padding: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', borderColor: 'rgba(205,168,115,0.25)' }}>
          <div>
            <h3 style={{ marginBottom: '6px' }}>Ready to drive the {car.brand} {car.model}?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Starting at ₹{Number(car.price_per_day).toLocaleString('en-IN')}/day — instant confirmation
            </p>
          </div>
          <Link to={`/book/${car.id}`} className="btn-primary" style={{ padding: '14px 36px', fontSize: '1rem' }}>
            Book Now →
          </Link>
        </div>
      )}
    </div>
  );
};

export default CarDetails;
