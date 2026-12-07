import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { Fuel, Settings, Users, Calendar } from 'lucide-react';

/* ── Fallback when an image URL breaks ── */
const CarImage = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div className="img-fallback">
      <span style={{ fontSize: '2rem' }}>🚗</span>
      <span>Image unavailable</span>
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      className="car-card__img"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

const CATEGORIES = ['All', 'Luxury Sedan', 'Executive Sedan', 'Luxury SUV', 'Premium SUV', 'Compact SUV', 'Full-Size SUV', 'Premium MPV'];
const FUEL_TYPES  = ['All', 'Petrol', 'Diesel', 'Hybrid', 'Electric'];

const Cars = () => {
  const [searchParams] = useSearchParams();
  const [cars, setCars]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [category, setCategory]   = useState('All');
  const [fuel, setFuel]           = useState('All');
  const [search, setSearch]       = useState(() => searchParams.get('search') || '');

  useEffect(() => {
    api.get('/cars').then(res => {
      setCars(res.data);
      setLoading(false);
    }).catch(() => {
      setLoadError(true);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const filtered = cars.filter(car => {
    const matchCat  = category === 'All' || car.car_type === category;
    const matchFuel = fuel     === 'All' || car.fuel_type === fuel;
    const matchSearch = `${car.brand} ${car.model}`.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchFuel && matchSearch;
  });

  return (
    <div className="container">
      {/* Page header */}
      <div style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '8px' }}>Our Premium Fleet</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          {cars.length} vehicles available — find your perfect ride
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '32px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search brand or model…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: '1 1 200px', maxWidth: '280px' }}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ flex: '1 1 180px', maxWidth: '220px' }}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={fuel} onChange={e => setFuel(e.target.value)} style={{ flex: '1 1 140px', maxWidth: '180px' }}>
          {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🚗</div>
          <p>Loading premium vehicles…</p>
        </div>
      ) : loadError ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <p>Fleet service is unavailable. Check that the backend and database are running.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <p>No cars match your filters. <button onClick={() => { setCategory('All'); setFuel('All'); setSearch(''); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Clear filters</button></p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(car => (
            <div key={car.id} className="car-card">
              {/* Image */}
              <div className="car-card__img-wrap">
                <CarImage src={car.image_url || car.image} alt={`${car.brand} ${car.model}`} />
                <span className={`car-card__badge badge-${car.status}`}>
                  {car.status === 'available' ? '✓ Available' : car.status === 'rented' ? '• Rented' : 'Maintenance'}
                </span>
                <span className="car-card__category">{car.car_type}</span>
              </div>

              {/* Body */}
              <div className="car-card__body">
                <div className="car-card__brand">{car.brand}</div>
                <div className="car-card__name">{car.model} <span style={{ fontWeight: 400, fontSize: '1rem', color: 'var(--text-muted)' }}>{car.year}</span></div>

                <div className="car-card__specs">
                  <span className="car-spec-chip"><Fuel size={12} />{car.fuel_type}</span>
                  <span className="car-spec-chip"><Settings size={12} />{car.transmission}</span>
                  <span className="car-spec-chip"><Users size={12} />{car.seats} Seats</span>
                  {car.color && <span className="car-spec-chip">🎨 {car.color}</span>}
                </div>

                <div className="car-card__price">
                  ₹{Number(car.price_per_day).toLocaleString('en-IN')}
                  <span>/ day</span>
                </div>

                <div className="car-card__actions">
                  <Link to={`/cars/${car.id}`} className="btn-outline">View Details</Link>
                  {car.status === 'available' ? (
                    <Link to={`/book/${car.id}`} className="btn-primary">Book Now</Link>
                  ) : (
                    <button className="btn-outline" disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>Unavailable</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Cars;
