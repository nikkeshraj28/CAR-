const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'super_secret_car_rental_key_for_demo';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
}

function isAdmin(req, res, next) {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
    next();
}

// Helper to parse features JSON safely
function parseCar(car) {
    if (!car) return car;
    try {
        car.features = typeof car.features === 'string' ? JSON.parse(car.features) : (car.features || []);
    } catch (e) {
        car.features = [];
    }
    car.availability = car.availability === 1 || car.availability === true;
    return car;
}

// --- AUTH ROUTES ---
app.post('/api/register', async (req, res) => {
    const { name, email, phone, password, role } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
        db.run(`INSERT INTO Users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone, hashedPassword, userRole],
            function (err) {
                if (err) return res.status(400).json({ error: 'Email already exists or invalid data' });
                res.status(201).json({ message: 'User registered successfully', userId: this.lastID });
            }
        );
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    db.get(`SELECT * FROM Users WHERE email = ?`, [email], async (err, user) => {
        if (err || !user) return res.status(400).json({ error: 'User not found' });
        
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });
        
        const token = jwt.sign({ id: user.user_id, role: user.role }, SECRET_KEY, { expiresIn: '24h' });
        res.json({ token, user: { id: user.user_id, name: user.name, email: user.email, role: user.role } });
    });
});

// --- CAR ROUTES ---

// GET all cars — with optional filters
app.get('/api/cars', (req, res) => {
    const { brand, fuel_type, transmission, location, status, minPrice, maxPrice, search } = req.query;

    let conditions = [];
    let params = [];

    if (brand) { conditions.push(`LOWER(brand) = LOWER(?)`); params.push(brand); }
    if (fuel_type) { conditions.push(`LOWER(fuel_type) = LOWER(?)`); params.push(fuel_type); }
    if (transmission) { conditions.push(`LOWER(transmission) = LOWER(?)`); params.push(transmission); }
    if (location) { conditions.push(`LOWER(location) = LOWER(?)`); params.push(location); }
    if (status === 'available') { conditions.push(`availability = 1`); }
    else if (status === 'booked') { conditions.push(`availability = 0`); }
    if (minPrice) { conditions.push(`price_per_day >= ?`); params.push(parseFloat(minPrice)); }
    if (maxPrice) { conditions.push(`price_per_day <= ?`); params.push(parseFloat(maxPrice)); }
    if (search) {
        conditions.push(`(LOWER(brand) LIKE LOWER(?) OR LOWER(model) LIKE LOWER(?) OR LOWER(car_type) LIKE LOWER(?))`);
        const like = `%${search}%`;
        params.push(like, like, like);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM Cars ${where} ORDER BY car_id ASC`;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Failed to load cars', error: err.message });
        res.json(rows.map(parseCar));
    });
});

// GET single car
app.get('/api/cars/:id', (req, res) => {
    db.get(`SELECT * FROM Cars WHERE car_id = ?`, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error', error: err.message });
        if (!row) return res.status(404).json({ success: false, message: 'Car not found' });
        res.json(parseCar(row));
    });
});

// POST add new car (admin only)
app.post('/api/cars', authenticateToken, isAdmin, (req, res) => {
    const { brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image, color, registration, description, features, location } = req.body;

    // Validate required fields
    if (!brand || !model || !year || !car_type || !fuel_type || !transmission || !seats || !price_per_day || !image) {
        return res.status(400).json({ success: false, message: 'Missing required fields: brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image' });
    }
    if (isNaN(year) || year < 1980 || year > 2030) {
        return res.status(400).json({ success: false, message: 'Invalid year. Must be between 1980 and 2030.' });
    }
    if (isNaN(price_per_day) || price_per_day <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid price. Must be a positive number.' });
    }
    if (isNaN(seats) || seats < 1 || seats > 12) {
        return res.status(400).json({ success: false, message: 'Invalid seats. Must be between 1 and 12.' });
    }

    const featuresJson = JSON.stringify(Array.isArray(features) ? features : []);
    const regNum = (registration || '').trim();

    // Check for duplicate registration number (if provided)
    const checkDupReg = (cb) => {
        if (!regNum) return cb(null);
        db.get(`SELECT car_id FROM Cars WHERE LOWER(registration) = LOWER(?) AND registration != ''`, [regNum], (err, existing) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error' });
            if (existing) return res.status(400).json({ success: false, message: `Registration number '${regNum}' already exists for another car.` });
            cb(null);
        });
    };

    checkDupReg(() => {
        db.run(`INSERT INTO Cars (brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image, color, registration, description, features, location) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image,
             color || 'White', regNum, description || '', featuresJson, location || 'Mumbai'],
            function (err) {
                if (err) return res.status(500).json({ success: false, message: 'Failed to add car', error: err.message });
                res.status(201).json({ success: true, message: 'Car added successfully', car_id: this.lastID });
            }
        );
    });
});

// PUT update car (admin only)
app.put('/api/cars/:id', authenticateToken, isAdmin, (req, res) => {
    const { brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image, color, registration, description, features, location, availability } = req.body;

    // Validate required fields
    if (!brand || !model || !year || !car_type || !fuel_type || !transmission || !seats || !price_per_day || !image) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    const featuresJson = JSON.stringify(Array.isArray(features) ? features : []);
    const avail = availability === false || availability === 0 || availability === '0' ? 0 : 1;
    const carId = req.params.id;
    const regNum = (registration || '').trim();

    // Check for duplicate registration number (excluding this car)
    const checkDupReg = (cb) => {
        if (!regNum) return cb(null);
        db.get(`SELECT car_id FROM Cars WHERE LOWER(registration) = LOWER(?) AND car_id != ? AND registration != ''`, [regNum, carId], (err, existing) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error' });
            if (existing) return res.status(400).json({ success: false, message: `Registration number '${regNum}' already exists for another car.` });
            cb(null);
        });
    };

    checkDupReg(() => {
        db.run(`UPDATE Cars SET brand=?, model=?, year=?, car_type=?, fuel_type=?, transmission=?, seats=?, 
                price_per_day=?, image=?, color=?, registration=?, description=?, features=?, location=?, availability=?
                WHERE car_id=?`,
            [brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image,
             color || 'White', regNum, description || '', featuresJson, location || 'Mumbai', avail, carId],
            function (err) {
                if (err) return res.status(500).json({ success: false, message: 'Failed to update car', error: err.message });
                if (this.changes === 0) return res.status(404).json({ success: false, message: 'Car not found' });
                res.json({ success: true, message: 'Car updated successfully' });
            }
        );
    });
});

// DELETE car (admin only)
app.delete('/api/cars/:id', authenticateToken, isAdmin, (req, res) => {
    db.run(`DELETE FROM Cars WHERE car_id = ?`, [req.params.id], function (err) {
        if (err) return res.status(500).json({ success: false, message: 'Failed to delete car', error: err.message });
        if (this.changes === 0) return res.status(404).json({ success: false, message: 'Car not found' });
        res.json({ success: true, message: 'Car deleted successfully' });
    });
});

// --- BOOKING ROUTES ---
app.post('/api/bookings', authenticateToken, (req, res) => {
    const { car_id, rental_date, return_date, total_days, total_amount } = req.body;
    // Basic check if car is available
    db.get(`SELECT availability FROM Cars WHERE car_id = ?`, [car_id], (err, car) => {
        if (err || !car) return res.status(400).json({ error: 'Car not found' });
        if (!car.availability) return res.status(400).json({ error: 'Car is currently unavailable' });

        db.run(`INSERT INTO Bookings (user_id, car_id, rental_date, return_date, total_days, total_amount) 
                VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, car_id, rental_date, return_date, total_days, total_amount],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                const booking_id = this.lastID;
                
                // Update car availability
                db.run(`UPDATE Cars SET availability = 0 WHERE car_id = ?`, [car_id]);
                res.status(201).json({ message: 'Booking successful', booking_id });
            }
        );
    });
});

app.get('/api/bookings', authenticateToken, (req, res) => {
    let query = `SELECT b.*, c.brand, c.model, c.image, u.name as customer_name 
                 FROM Bookings b 
                 JOIN Cars c ON b.car_id = c.car_id 
                 JOIN Users u ON b.user_id = u.user_id`;
    let params = [];
    
    if (req.user.role !== 'ADMIN') {
        query += ` WHERE b.user_id = ?`;
        params.push(req.user.id);
    }
    query += ` ORDER BY b.rental_date DESC`;

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/bookings/:id/status', authenticateToken, isAdmin, (req, res) => {
    const { status } = req.body;
    db.run(`UPDATE Bookings SET booking_status = ? WHERE booking_id = ?`, [status, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // If rejected, cancelled or completed, make car available again
        if (['REJECTED', 'CANCELLED', 'COMPLETED'].includes(status)) {
            db.get(`SELECT car_id FROM Bookings WHERE booking_id = ?`, [req.params.id], (err, row) => {
                if (row) db.run(`UPDATE Cars SET availability = 1 WHERE car_id = ?`, [row.car_id]);
            });
        }
        res.json({ message: 'Status updated' });
    });
});

// --- ADMIN STATS ---
app.get('/api/stats', authenticateToken, isAdmin, (req, res) => {
    const stats = {};
    db.serialize(() => {
        db.get(`SELECT COUNT(*) as count FROM Cars`, (err, row) => { stats.totalCars = row ? row.count : 0; });
        db.get(`SELECT COUNT(*) as count FROM Cars WHERE availability = 1`, (err, row) => { stats.availableCars = row ? row.count : 0; });
        db.get(`SELECT COUNT(*) as count FROM Cars WHERE availability = 0`, (err, row) => { stats.bookedCars = row ? row.count : 0; });
        db.get(`SELECT COUNT(*) as count FROM Users WHERE role = 'CUSTOMER'`, (err, row) => { stats.totalCustomers = row ? row.count : 0; });
        db.get(`SELECT COUNT(*) as count FROM Bookings`, (err, row) => { stats.totalBookings = row ? row.count : 0; });
        db.get(`SELECT COUNT(*) as count FROM Bookings WHERE booking_status = 'PENDING'`, (err, row) => { stats.pendingBookings = row ? row.count : 0; });
        db.get(`SELECT SUM(total_amount) as rev FROM Bookings WHERE booking_status IN ('APPROVED','COMPLETED')`, (err, row) => {
            stats.totalRevenue = row ? (row.rev || 0) : 0;
            res.json(stats);
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
