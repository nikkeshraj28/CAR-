import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Pencil, Trash2, Car, Users, BarChart2, CheckCircle } from 'lucide-react';

/* ─────────────────────────────────────────
   Car Form Modal (Add / Edit)
───────────────────────────────────────── */
const EMPTY_CAR = {
  brand: '', model: '', year: new Date().getFullYear(), car_type: 'Luxury Sedan',
  fuel_type: 'Petrol', transmission: 'Automatic', seats: 5,
  price_per_day: '', image: '', description: '',
  color: '', registration_no: '', features: '', status: 'available',
};

const CAR_TYPES = ['Luxury Sedan', 'Executive Sedan', 'Luxury SUV', 'Premium SUV', 'Compact SUV', 'Full-Size SUV', 'Premium MPV'];
const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
const TRANSMISSIONS = ['Automatic', 'Manual'];
const STATUSES = ['available', 'rented', 'maintenance'];

const AdminCarImage = ({ src, alt }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);
  return failed ? (
    <div className="img-fallback" style={{ aspectRatio: '16/9' }}>
      <Car size={28} />
      <span>Image unavailable</span>
    </div>
  ) : (
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
  );
};

const CarFormModal = ({ car, onClose, onSaved }) => {
  const [form, setForm] = useState(car || EMPTY_CAR);
  const [saving, setSaving] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const isEdit = !!car?.id;

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/cars/${car.id}`, { ...form, image: form.image_url || form.image, image_url: form.image_url || form.image });
      } else {
        await api.post('/cars', { ...form, image: form.image_url || form.image, image_url: form.image_url || form.image });
      }
      onSaved();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Error saving car');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <h3>{isEdit ? '✏️ Edit Car' : '➕ Add New Car'}</h3>

        {/* Image preview */}
        {(form.image_url || form.image) && (
          <div style={{ marginBottom: '20px', borderRadius: '12px', overflow: 'hidden', height: '160px', background: '#1a1d24' }}>
            {imgFailed ? (
              <div className="img-fallback" style={{ height: '100%' }}>
                <span>🚗</span><span style={{ fontSize: '0.75rem' }}>Invalid image URL</span>
              </div>
            ) : (
              <img
                src={form.image_url || form.image} alt="Car image preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={() => setImgFailed(true)}
                onLoad={() => setImgFailed(false)}
              />
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Brand *</label>
              <input required value={form.brand} onChange={e => set('brand', e.target.value)} placeholder="e.g. BMW" />
            </div>
            <div className="form-group">
              <label>Model *</label>
              <input required value={form.model} onChange={e => set('model', e.target.value)} placeholder="e.g. 3 Series" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Year *</label>
              <input required type="number" min="1990" max="2030" value={form.year} onChange={e => set('year', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select value={form.car_type} onChange={e => set('car_type', e.target.value)}>
                {CAR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fuel Type *</label>
              <select value={form.fuel_type} onChange={e => set('fuel_type', e.target.value)}>
                {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Transmission *</label>
              <select value={form.transmission} onChange={e => set('transmission', e.target.value)}>
                {TRANSMISSIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Seats *</label>
              <input required type="number" min="1" max="12" value={form.seats} onChange={e => set('seats', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Price / Day (₹) *</label>
              <input required type="number" min="0" value={form.price_per_day} onChange={e => set('price_per_day', e.target.value)} placeholder="e.g. 8000" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Color *</label>
              <input required value={form.color} onChange={e => set('color', e.target.value)} placeholder="e.g. Alpine White" />
            </div>
            <div className="form-group">
              <label>Registration No. *</label>
              <input required value={form.registration_no} onChange={e => set('registration_no', e.target.value)} placeholder="e.g. MH01AB1234" />
            </div>
          </div>

          <div className="form-group">
            <label>Car Image URL *</label>
            <input
              required
              type="url"
              value={form.image_url || form.image}
              onChange={e => { set('image_url', e.target.value); set('image', e.target.value); setImgFailed(false); }}
              placeholder="https://images.unsplash.com/…"
            />
          </div>

          <div className="form-group">
            <label>Features (comma-separated)</label>
            <input value={form.features} onChange={e => set('features', e.target.value)}
              placeholder="Air Conditioning,Bluetooth,GPS,Sunroof" />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Brief description of the car…" style={{ resize: 'vertical' }} />
          </div>

          <div className="form-group">
            <label>Availability *</label>
            <select value={form.status || 'available'} onChange={e => set('status', e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Car'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   Main Admin Dashboard
───────────────────────────────────────── */
const AdminDashboard = () => {
  const [tab, setTab]         = useState('bookings');
  const [stats, setStats]     = useState(null);
  const [bookings, setBookings] = useState([]);
  const [cars, setCars]       = useState([]);
  const [customers, setCustomers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [modal, setModal]     = useState(null); // null | 'add' | carObj (edit)
  const [deleting, setDeleting] = useState(null);

  const fetchData = async () => {
    try {
      const [resStats, resBook, resCars, resCustomers, resPayments] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/bookings'),
        api.get('/cars'),
        api.get('/dashboard/customers'),
        api.get('/payments'),
      ]);
      setStats(resStats.data);
      setBookings(resBook.data);
      setCars(resCars.data);
      setCustomers(resCustomers.data);
      setPayments(resPayments.data);
      setLoadError('');
    } catch (err) {
      setLoadError(err.response?.data?.error || 'Unable to load admin data. Check the backend and database connection.');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const updateBookingStatus = async (id, status) => {
    try { await api.put(`/bookings/${id}`, { status }); fetchData(); }
    catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const processReturn = async (b) => {
    try {
      const actual_return_date = new Date().toISOString().split('T')[0];
      await api.post('/returns', {
        booking_id: b.id, actual_return_date, late_days: 0, late_charge: 0,
        additional_charge: 0, final_amount: b.total_amount,
      });
      fetchData();
    } catch (err) { alert(err.response?.data?.error || 'Error processing return'); }
  };

  const handleDeleteCar = async (id) => {
    if (!window.confirm('Delete this car? This action cannot be undone.')) return;
    setDeleting(id);
    try { await api.delete(`/cars/${id}`); fetchData(); }
    catch (err) { alert(err.response?.data?.error || 'Cannot delete car (it may have bookings).'); }
    finally { setDeleting(null); }
  };

  if (!stats) return <div className="container">{loadError || 'Loading Dashboard…'}</div>;

  return (
    <div className="container">
      <h2 className="mb-4" style={{ fontSize: '2rem', fontWeight: 800 }}>Admin Dashboard</h2>

      {/* Stats */}
      <div className="grid-4 mb-4">
        {[
          { label: 'Total Cars',    value: stats.totalCars,      icon: Car },
          { label: 'Available',     value: stats.availableCars,  icon: CheckCircle },
          { label: 'Customers',     value: stats.totalCustomers, icon: Users },
          { label: 'Revenue (₹)',   value: `₹${Number(stats.totalRevenue).toLocaleString('en-IN')}`, icon: BarChart2 },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass-panel text-center" style={{ padding: '24px 16px' }}>
            <Icon size={28} color="var(--primary)" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '1.8rem', color: 'var(--primary)', marginBottom: '6px' }}>{value}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={`admin-tab ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
          📋 Manage Bookings
        </button>
        <button className={`admin-tab ${tab === 'cars' ? 'active' : ''}`} onClick={() => setTab('cars')}>
          🚗 Manage Cars
        </button>
        <button className={`admin-tab ${tab === 'customers' ? 'active' : ''}`} onClick={() => setTab('customers')}>
          Customers
        </button>
        <button className={`admin-tab ${tab === 'payments' ? 'active' : ''}`} onClick={() => setTab('payments')}>
          Payments
        </button>
      </div>

      {/* ── Bookings Tab ── */}
      {tab === 'bookings' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 className="mb-4">All Bookings</h3>
          <div className="table-responsive" style={{ background: 'transparent', border: 'none', padding: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Car</th>
                  <th>Dates</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>No bookings yet.</td></tr>
                )}
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td>{b.customer_name}</td>
                    <td>{b.brand} {b.model}</td>
                    <td style={{ fontSize: '0.85rem' }}>
                      {new Date(b.pickup_date).toLocaleDateString('en-IN')} →{' '}
                      {new Date(b.return_date).toLocaleDateString('en-IN')}
                    </td>
                    <td>₹{Number(b.total_amount).toLocaleString('en-IN')}</td>
                    <td><span className={`status-badge status-${b.booking_status}`}>{b.booking_status}</span></td>
                    <td>
                      {b.booking_status === 'pending' && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => updateBookingStatus(b.id, 'approved')}  className="btn-primary btn-sm">Approve</button>
                          <button onClick={() => updateBookingStatus(b.id, 'rejected')}  className="btn-danger btn-sm">Reject</button>
                        </div>
                      )}
                      {b.booking_status === 'approved' && (
                        <button onClick={() => processReturn(b)} className="btn-outline btn-sm">Process Return</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Cars Tab ── */}
      {tab === 'cars' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>Fleet Management <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 400 }}>({cars.length} cars)</span></h3>
            <button className="btn-primary" onClick={() => setModal('add')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} /> Add New Car
            </button>
          </div>

          <div className="admin-car-grid">
            {cars.map(car => (
              <div key={car.id} className="admin-car-card">
                <div style={{ position: 'relative' }}>
                  <AdminCarImage src={car.image_url || car.image} alt={`${car.brand} ${car.model}`} />
                  <span className={`car-card__badge badge-${car.status}`} style={{ position: 'absolute', top: 8, right: 8 }}>
                    {car.status}
                  </span>
                </div>
                <div className="admin-car-card__body">
                  <h4>{car.brand} {car.model}</h4>
                  <p>{car.year} • {car.car_type} • ₹{Number(car.price_per_day).toLocaleString('en-IN')}/day</p>
                  <div className="admin-car-card__actions">
                    <button
                      className="btn-outline btn-sm"
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      onClick={() => setModal(car)}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      className="btn-danger btn-sm"
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      onClick={() => handleDeleteCar(car.id)}
                      disabled={deleting === car.id}
                    >
                      <Trash2 size={13} /> {deleting === car.id ? '…' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'customers' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 className="mb-4">Customers ({customers.length})</h3>
          <div className="table-responsive" style={{ background: 'transparent', border: 'none', padding: 0 }}>
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead>
              <tbody>
                {customers.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>No customers found.</td></tr>}
                {customers.map(customer => (
                  <tr key={customer.id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{new Date(customer.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 className="mb-4">Payments ({payments.length})</h3>
          <div className="table-responsive" style={{ background: 'transparent', border: 'none', padding: 0 }}>
            <table>
              <thead><tr><th>Customer</th><th>Car</th><th>Booking</th><th>Amount</th><th>Method</th><th>Reference</th><th>Status</th></tr></thead>
              <tbody>
                {payments.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>No payments found.</td></tr>}
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{payment.customer_name}</td>
                    <td>{payment.brand} {payment.model}</td>
                    <td>#{payment.booking_id}</td>
                    <td>₹{Number(payment.amount).toLocaleString('en-IN')}</td>
                    <td>{payment.payment_method}</td>
                    <td style={{ fontSize: '0.8rem' }}>{payment.transaction_reference || 'Legacy payment'}</td>
                    <td><span className={`status-badge status-${payment.payment_status}`}>{payment.payment_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {modal === 'add' && (
        <CarFormModal car={null} onClose={() => setModal(null)} onSaved={fetchData} />
      )}
      {modal && modal !== 'add' && (
        <CarFormModal car={modal} onClose={() => setModal(null)} onSaved={fetchData} />
      )}
    </div>
  );
};

export default AdminDashboard;
