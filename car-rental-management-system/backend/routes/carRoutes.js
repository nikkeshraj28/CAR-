const express = require('express');
const router = express.Router();
const pool = require('../database');
const { authenticateToken, isAdmin } = require('../middleware/authMiddleware');
const { sendDatabaseError } = require('../utils/apiError');

const CAR_STATUSES = new Set(['available', 'rented', 'maintenance']);
const isValidImageUrl = value => {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
};
const validId = value => /^\d+$/.test(String(value)) && Number(value) > 0;

// GET all cars
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.execute(`SELECT * FROM cars ORDER BY id ASC`);
        res.json(rows.map(car => ({ ...car, image: car.image_url || car.image })));
    } catch (err) {
        sendDatabaseError(res, err, 'load cars');
    }
});

// GET single car by ID
router.get('/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid car ID' });
    try {
        const [rows] = await pool.execute(`SELECT * FROM cars WHERE id = ?`, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Car not found' });
        res.json({ ...rows[0], image: rows[0].image_url || rows[0].image });
    } catch (err) {
        sendDatabaseError(res, err, 'load car');
    }
});

// POST – add a new car (admin only)
router.post('/', authenticateToken, isAdmin, async (req, res) => {
    const {
        brand, model, year, car_type, fuel_type, transmission,
        seats, price_per_day, image, image_url, description,
        color, registration_no, features, status
    } = req.body;
    const cleanBrand = typeof brand === 'string' ? brand.trim() : '';
    const cleanModel = typeof model === 'string' ? model.trim() : '';
    const cleanCarType = typeof car_type === 'string' ? car_type.trim() : '';
    const cleanFuelType = typeof fuel_type === 'string' ? fuel_type.trim() : '';
    const cleanTransmission = typeof transmission === 'string' ? transmission.trim() : '';
    const imageUrl = image_url || image;
    const parsedYear = Number(year);
    const parsedSeats = Number(seats);
    const parsedPrice = Number(price_per_day);
    const cleanColor = typeof color === 'string' ? color.trim() : '';
    const cleanRegistration = typeof registration_no === 'string' ? registration_no.trim() : '';
    if (!cleanBrand || !cleanModel || !cleanCarType || !cleanFuelType || !cleanTransmission || !cleanColor || !cleanRegistration || !isValidImageUrl(imageUrl)) {
        return res.status(400).json({ error: 'Complete car specifications, registration, color, and a valid image URL are required' });
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > new Date().getFullYear() + 2) {
        return res.status(400).json({ error: 'Year must be a valid four-digit year' });
    }
    if (!Number.isInteger(parsedSeats) || parsedSeats < 1 || parsedSeats > 12) {
        return res.status(400).json({ error: 'Seats must be between 1 and 12' });
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({ error: 'Daily price must be greater than zero' });
    }
    const carStatus = status || 'available';
    if (!CAR_STATUSES.has(carStatus)) return res.status(400).json({ error: 'Invalid availability status' });
    if (features !== undefined && !Array.isArray(features) && typeof features !== 'string') {
        return res.status(400).json({ error: 'Features must be a comma-separated string or a list of strings' });
    }
    if (Array.isArray(features) && features.some(feature => typeof feature !== 'string')) {
        return res.status(400).json({ error: 'Each feature must be text' });
    }
    if (description !== undefined && typeof description !== 'string') {
        return res.status(400).json({ error: 'Description must be text' });
    }
    const featureList = Array.isArray(features) ? features.join(',') : (features || '');
    try {
        const [duplicates] = await pool.execute(
            `SELECT id FROM cars WHERE LOWER(brand) = LOWER(?) AND LOWER(model) = LOWER(?) LIMIT 1`,
            [cleanBrand, cleanModel]
        );
        if (duplicates.length) return res.status(409).json({ error: 'A car with this brand and model already exists' });
        const [registrationMatches] = await pool.execute(
            `SELECT id FROM cars WHERE LOWER(registration_no) = LOWER(?) LIMIT 1`,
            [cleanRegistration]
        );
        if (registrationMatches.length) return res.status(409).json({ error: 'This vehicle number is already registered' });

        const [result] = await pool.execute(
            `INSERT INTO cars
               (brand, model, year, car_type, fuel_type, transmission,
                seats, price_per_day, image, image_url, description, color, registration_no, features, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [cleanBrand, cleanModel, parsedYear, cleanCarType, cleanFuelType, cleanTransmission,
             parsedSeats, parsedPrice, imageUrl, imageUrl, description || '',
             cleanColor, cleanRegistration, featureList, carStatus]
        );
        res.status(201).json({ success: true, message: 'Car added', carId: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Car model or vehicle number already exists' });
        sendDatabaseError(res, err, 'add car');
    }
});

// PUT – update car (admin only) – supports all fields
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
    const {
        brand, model, year, car_type, fuel_type, transmission,
        seats, price_per_day, image, image_url, description,
        color, registration_no, features, status
    } = req.body;
    const imageUrl = image_url || image;
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid car ID' });
    try {
        // Build dynamic update
        const fields = [];
        const values = [];

        if (brand       !== undefined) { if (typeof brand !== 'string' || !brand.trim()) return res.status(400).json({ error: 'Brand is required' }); fields.push('brand = ?'); values.push(brand.trim()); }
        if (model       !== undefined) { if (typeof model !== 'string' || !model.trim()) return res.status(400).json({ error: 'Model is required' }); fields.push('model = ?'); values.push(model.trim()); }
        if (year        !== undefined) { if (!Number.isInteger(Number(year)) || Number(year) < 1900 || Number(year) > new Date().getFullYear() + 2) return res.status(400).json({ error: 'Invalid year' }); fields.push('year = ?'); values.push(Number(year)); }
        if (car_type    !== undefined) { if (typeof car_type !== 'string' || !car_type.trim()) return res.status(400).json({ error: 'Category is required' }); fields.push('car_type = ?'); values.push(car_type.trim()); }
        if (fuel_type   !== undefined) { if (typeof fuel_type !== 'string' || !fuel_type.trim()) return res.status(400).json({ error: 'Fuel type is required' }); fields.push('fuel_type = ?'); values.push(fuel_type.trim()); }
        if (transmission!== undefined) { if (typeof transmission !== 'string' || !transmission.trim()) return res.status(400).json({ error: 'Transmission is required' }); fields.push('transmission = ?'); values.push(transmission.trim()); }
        if (seats       !== undefined) { if (!Number.isInteger(Number(seats)) || Number(seats) < 1 || Number(seats) > 12) return res.status(400).json({ error: 'Seats must be between 1 and 12' }); fields.push('seats = ?'); values.push(Number(seats)); }
        if (price_per_day!== undefined){ if (!Number.isFinite(Number(price_per_day)) || Number(price_per_day) <= 0) return res.status(400).json({ error: 'Daily price must be greater than zero' }); fields.push('price_per_day = ?'); values.push(Number(price_per_day)); }
        if (imageUrl    !== undefined) {
            if (!isValidImageUrl(imageUrl)) return res.status(400).json({ error: 'Image must be a valid HTTP or HTTPS URL' });
            fields.push('image = ?', 'image_url = ?');
            values.push(imageUrl, imageUrl);
        }
        if (description !== undefined) { if (typeof description !== 'string') return res.status(400).json({ error: 'Description must be text' }); fields.push('description = ?'); values.push(description); }
        if (color       !== undefined) { if (typeof color !== 'string' || !color.trim()) return res.status(400).json({ error: 'Color is required' }); fields.push('color = ?'); values.push(color.trim()); }
        if (registration_no !== undefined) { if (typeof registration_no !== 'string' || !registration_no.trim()) return res.status(400).json({ error: 'Registration number is required' }); fields.push('registration_no = ?'); values.push(registration_no.trim()); }
        if (features    !== undefined) {
            if (!Array.isArray(features) && typeof features !== 'string') return res.status(400).json({ error: 'Features must be a comma-separated string or a list of strings' });
            if (Array.isArray(features) && features.some(feature => typeof feature !== 'string')) return res.status(400).json({ error: 'Each feature must be text' });
            fields.push('features = ?');
            values.push(Array.isArray(features) ? features.join(',') : features);
        }
        if (status      !== undefined) { fields.push('status = ?');         values.push(status); }

        if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

        const [currentRows] = await pool.execute(`SELECT brand, model FROM cars WHERE id = ?`, [req.params.id]);
        if (!currentRows.length) return res.status(404).json({ error: 'Car not found' });
        const nextBrand = brand === undefined ? currentRows[0].brand : brand;
        const nextModel = model === undefined ? currentRows[0].model : model;
        const [duplicates] = await pool.execute(
            `SELECT id FROM cars WHERE LOWER(brand) = LOWER(?) AND LOWER(model) = LOWER(?) AND id <> ? LIMIT 1`,
            [nextBrand, nextModel, req.params.id]
        );
        if (duplicates.length) return res.status(409).json({ error: 'A car with this brand and model already exists' });
        if (registration_no !== undefined) {
            const [registrationMatches] = await pool.execute(
                `SELECT id FROM cars WHERE LOWER(registration_no) = LOWER(?) AND id <> ? LIMIT 1`,
                [registration_no.trim(), req.params.id]
            );
            if (registrationMatches.length) return res.status(409).json({ error: 'This vehicle number is already registered' });
        }

        if (status !== undefined && !CAR_STATUSES.has(status)) {
            return res.status(400).json({ error: 'Invalid availability status' });
        }

        values.push(req.params.id);
        await pool.execute(
            `UPDATE cars SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
        res.json({ success: true, message: 'Car updated successfully' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Car model or vehicle number already exists' });
        sendDatabaseError(res, err, 'update car');
    }
});

// DELETE – remove a car (admin only)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid car ID' });
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        const [cars] = await connection.execute(`SELECT id FROM cars WHERE id = ? FOR UPDATE`, [req.params.id]);
        if (!cars.length) {
            await connection.rollback();
            return res.status(404).json({ error: 'Car not found' });
        }
        const [[{ bookingCount }]] = await connection.execute(
            `SELECT COUNT(*) AS bookingCount FROM bookings WHERE car_id = ?`,
            [req.params.id]
        );
        if (bookingCount > 0) {
            await connection.rollback();
            return res.status(409).json({ error: 'Car has booking history and cannot be deleted' });
        }
        await connection.execute(`DELETE FROM cars WHERE id = ?`, [req.params.id]);
        await connection.commit();
        res.json({ success: true, message: 'Car deleted' });
    } catch (err) {
        if (connection) await connection.rollback();
        sendDatabaseError(res, err, 'delete car');
    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
