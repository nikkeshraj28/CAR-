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

router.post('/', authenticateToken, isAdmin, async (req, res) => {
    const bookingId = Number(req.body.booking_id);
    const { actual_return_date } = req.body;
    const additionalCharge = Number(req.body.additional_charge || 0);
    if (!Number.isInteger(bookingId) || bookingId < 1) return res.status(400).json({ error: 'A valid booking ID is required' });
    if (!isValidDate(actual_return_date)) return res.status(400).json({ error: 'A valid actual return date is required' });
    if (!Number.isFinite(additionalCharge) || additionalCharge < 0) return res.status(400).json({ error: 'Additional charge must be zero or greater' });

    let connection;
    let transactionStarted = false;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;
        const [bookings] = await connection.execute(
            `SELECT b.id, b.return_date, b.car_id, b.total_amount, b.booking_status, c.price_per_day
             FROM bookings b JOIN cars c ON b.car_id = c.id WHERE b.id = ? FOR UPDATE`,
            [bookingId]
        );
        if (!bookings.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({ error: 'Booking not found' });
        }
        const booking = bookings[0];
        if (booking.booking_status !== 'approved') {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'Only approved bookings can be returned' });
        }
        const [existingReturns] = await connection.execute(`SELECT id FROM returns WHERE booking_id = ? LIMIT 1 FOR UPDATE`, [bookingId]);
        if (existingReturns.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'A return is already recorded for this booking' });
        }

        const [lateDaysRows] = await connection.execute(`SELECT GREATEST(DATEDIFF(?, ?), 0) AS late_days`, [actual_return_date, booking.return_date]);
        const lateDays = Number(lateDaysRows[0].late_days);
        const lateCharge = Number((lateDays * Number(booking.price_per_day)).toFixed(2));
        const finalAmount = Number((Number(booking.total_amount) + lateCharge + additionalCharge).toFixed(2));

        await connection.execute(
            `INSERT INTO returns (booking_id, actual_return_date, expected_return_date, late_days, late_charge, additional_charge, final_amount) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [bookingId, actual_return_date, booking.return_date, lateDays, lateCharge, additionalCharge, finalAmount]
        );
        await connection.execute(`UPDATE bookings SET booking_status = 'completed' WHERE id = ?`, [bookingId]);
        const [[{ activeBookings }]] = await connection.execute(
            `SELECT COUNT(*) AS activeBookings FROM bookings WHERE car_id = ? AND booking_status = 'approved'`,
            [booking.car_id]
        );
        if (!activeBookings) await connection.execute(`UPDATE cars SET status = 'available' WHERE id = ?`, [booking.car_id]);
        await connection.commit();
        transactionStarted = false;
        res.status(201).json({ success: true, message: 'Return recorded successfully', late_days: lateDays, late_charge: lateCharge, final_amount: finalAmount });
    } catch (err) {
        if (connection && transactionStarted) await connection.rollback();
        sendDatabaseError(res, err, 'process return');
    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
