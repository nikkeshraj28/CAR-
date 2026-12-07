const express = require('express');
const router = express.Router();
const pool = require('../database');
const { authenticateToken, isAdmin } = require('../middleware/authMiddleware');
const { sendDatabaseError } = require('../utils/apiError');

const isValidDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const validId = value => /^\d+$/.test(String(value)) && Number(value) > 0;
const BOOKING_STATUSES = new Set(['pending', 'approved', 'rejected', 'cancelled', 'completed']);

router.get('/', authenticateToken, async (req, res) => {
    try {
        const customerFilter = req.user.role === 'admin' ? '' : 'WHERE b.user_id = ?';
        const params = req.user.role === 'admin' ? [] : [req.user.id];
        const [rows] = await pool.execute(
            `SELECT b.*, c.brand, c.model, COALESCE(c.image_url, c.image) AS image, u.name AS customer_name
             FROM bookings b
             JOIN cars c ON b.car_id = c.id
             JOIN users u ON b.user_id = u.id
             ${customerFilter}
             ORDER BY b.created_at DESC`,
            params
        );
        res.json(rows);
    } catch (err) {
        sendDatabaseError(res, err, 'load bookings');
    }
});

router.post('/', authenticateToken, async (req, res) => {
    const carId = Number(req.body.car_id);
    const { pickup_date, return_date } = req.body;
    if (!validId(carId)) return res.status(400).json({ error: 'A valid car ID is required' });
    if (!isValidDate(pickup_date) || !isValidDate(return_date)) {
        return res.status(400).json({ error: 'Pickup and return dates must be valid YYYY-MM-DD dates' });
    }
    const today = new Date().toISOString().slice(0, 10);
    if (pickup_date < today) return res.status(400).json({ error: 'Pickup date cannot be in the past' });
    if (return_date <= pickup_date) return res.status(400).json({ error: 'Return date must be after pickup date' });

    let connection;
    let transactionStarted = false;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [cars] = await connection.execute(
            `SELECT id, price_per_day, status FROM cars WHERE id = ? FOR UPDATE`,
            [carId]
        );
        if (!cars.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({ error: 'Car not found' });
        }
        if (cars[0].status !== 'available') {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'Car is currently unavailable' });
        }

        const [existing] = await connection.execute(
            `SELECT id FROM bookings
             WHERE car_id = ? AND booking_status IN ('pending', 'approved')
               AND pickup_date < ? AND return_date > ?
             LIMIT 1 FOR UPDATE`,
            [carId, return_date, pickup_date]
        );
        if (existing.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'Car is already booked for these dates' });
        }

        const totalDays = Math.round((Date.parse(`${return_date}T00:00:00Z`) - Date.parse(`${pickup_date}T00:00:00Z`)) / 86400000);
        const totalAmount = Number((totalDays * Number(cars[0].price_per_day)).toFixed(2));

        const [result] = await connection.execute(
            `INSERT INTO bookings (user_id, car_id, pickup_date, return_date, total_days, total_amount) VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, carId, pickup_date, return_date, totalDays, totalAmount]
        );
        await connection.commit();
        transactionStarted = false;
        res.status(201).json({ success: true, message: 'Booking created', bookingId: result.insertId, total_days: totalDays, total_amount: totalAmount });
    } catch (err) {
        if (connection && transactionStarted) await connection.rollback();
        sendDatabaseError(res, err, 'create booking');
    } finally {
        if (connection) connection.release();
    }
});

router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
    const { status } = req.body;
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid booking ID' });
    if (!BOOKING_STATUSES.has(status)) return res.status(400).json({ error: 'Invalid booking status' });
    let connection;
    let transactionStarted = false;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;
        const [bookingReferences] = await connection.execute(
            `SELECT car_id FROM bookings WHERE id = ?`,
            [req.params.id]
        );
        if (!bookingReferences.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({ error: 'Booking not found' });
        }
        await connection.execute(`SELECT id FROM cars WHERE id = ? FOR UPDATE`, [bookingReferences[0].car_id]);
        const [bookings] = await connection.execute(
            `SELECT id, car_id, pickup_date, return_date FROM bookings WHERE id = ? FOR UPDATE`,
            [req.params.id]
        );
        const booking = bookings[0];

        if (status === 'approved') {
            const [overlaps] = await connection.execute(
                `SELECT id FROM bookings
                 WHERE car_id = ? AND id <> ? AND booking_status = 'approved'
                   AND pickup_date < ? AND return_date > ? LIMIT 1 FOR UPDATE`,
                [booking.car_id, req.params.id, booking.return_date, booking.pickup_date]
            );
            if (overlaps.length) {
                await connection.rollback();
                transactionStarted = false;
                return res.status(409).json({ error: 'Another approved booking overlaps these dates' });
            }
        }

        await connection.execute(`UPDATE bookings SET booking_status = ? WHERE id = ?`, [status, req.params.id]);
        if (status === 'approved') {
            await connection.execute(`UPDATE cars SET status = 'rented' WHERE id = ?`, [booking.car_id]);
        } else if (['rejected', 'cancelled', 'completed'].includes(status)) {
            const [[{ activeBookings }]] = await connection.execute(
                `SELECT COUNT(*) AS activeBookings FROM bookings WHERE car_id = ? AND booking_status = 'approved'`,
                [booking.car_id]
            );
            if (!activeBookings) await connection.execute(`UPDATE cars SET status = 'available' WHERE id = ?`, [booking.car_id]);
        }

        await connection.commit();
        transactionStarted = false;
        res.json({ success: true, message: 'Booking status updated' });
    } catch (err) {
        if (connection && transactionStarted) await connection.rollback();
        sendDatabaseError(res, err, 'update booking');
    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
