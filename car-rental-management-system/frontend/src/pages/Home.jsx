import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CalendarCheck, CreditCard, Search } from 'lucide-react';

const Home = () => {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/cars?search=${encodeURIComponent(query)}` : '/cars');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-copy">
          <h1 style={{ fontSize: '4rem', marginBottom: '20px', lineHeight: '1.1' }}>Drive Your Journey With Confidence</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '40px' }}>Premium cars. Flexible rentals. Exceptional service.</p>
          
          <form className="glass-panel home-search" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search brand or model..."
              aria-label="Search cars by brand or model"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            <button type="submit" className="btn-primary"><Search size={20}/> Find Car</button>
          </form>
        </div>
        <div className="hero-media">
          <img src="https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=1200&q=85" alt="Audi luxury sedan" />
        </div>
      </section>

      {/* How it Works */}
      <section className="container" style={{ background: 'rgba(0,0,0,0.2)', padding: '60px 5%', borderRadius: '24px', margin: '40px auto' }}>
        <h2 className="text-center mb-4">How It Works</h2>
        <div className="grid-3 text-center">
            <div>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.5rem', fontWeight: 'bold' }}>1</div>
                <h3>Choose Location & Dates</h3>
                <p className="text-muted mt-2">Select your pickup and return dates with maximum flexibility.</p>
            </div>
            <div>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.5rem', fontWeight: 'bold' }}>2</div>
                <h3>Select Your Car</h3>
                <p className="text-muted mt-2">Browse our premium fleet and pick the perfect vehicle for your journey.</p>
            </div>
            <div>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.5rem', fontWeight: 'bold' }}>3</div>
                <h3>Book & Drive</h3>
                <p className="text-muted mt-2">Complete the secure payment and drive away with confidence.</p>
            </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container">
        <h2 className="text-center mb-4">Why Choose Us</h2>
        <div className="grid-3 text-center">
          <div className="glass-panel" style={{ padding: '40px 20px' }}>
            <ShieldCheck size={48} color="var(--primary)" style={{ marginBottom: '20px' }} />
            <h3>Account-protected bookings</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>Bookings and payment records are linked to your signed-in account.</p>
          </div>
          <div className="glass-panel" style={{ padding: '40px 20px' }}>
            <CalendarCheck size={48} color="var(--primary)" style={{ marginBottom: '20px' }} />
            <h3>Date-aware availability</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>The booking service checks selected dates against existing reservations.</p>
          </div>
          <div className="glass-panel" style={{ padding: '40px 20px' }}>
            <CreditCard size={48} color="var(--primary)" style={{ marginBottom: '20px' }} />
            <h3>Upfront rental totals</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>Rental totals use the selected dates and stored daily rate.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '40px 5%', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>&copy; 2026 LuxeDrive Premium Car Rentals. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
