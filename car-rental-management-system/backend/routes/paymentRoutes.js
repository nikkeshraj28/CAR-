const express = require('express');
const router = express.Router();
const pool = require('../database');
const { authenticateToken } = require('../middleware/authMiddleware');
const { randomUUID } = require('crypto');
const { sendDatabaseError } = require('../utils/apiError');
const DEMO_PAYMENT_METHODS = new Set(['DEMO_CARD', 'DEMO_UPI']);

router.get('/', authenticateToken, async (req, res) => {
    try {
        const customerFilter = req.user.role === 'admin' ? '' : 'WHERE b.user_id = ?';
        const params = req.user.role === 'admin' ? [] : [req.user.id];
        const [rows] = await pool.execute(
            `SELECT p.id, p.booking_id, p.amount, p.payment_method, p.payment_date,
                    p.payment_status, p.transaction_reference, b.user_id,
                    u.name AS customer_name, u.email AS customer_email, c.brand, c.model
             FROM payments p
             JOIN bookings b ON p.booking_id = b.id
             JOIN users u ON b.user_id = u.id
             JOIN cars c ON b.car_id = c.id
             ${customerFilter}
             ORDER BY p.payment_date DESC`,
            params
        );
        res.json(rows);
    } catch (err) {
        sendDatabaseError(res, err, 'load payments');
    }
});

router.post('/', authenticateToken, async (req, res) => {
    const { booking_id, amount, payment_method } = req.body;
    const bookingId = Number(booking_id);
    if (!Number.isInteger(bookingId) || bookingId < 1) return res.status(400).json({ error: 'A valid booking ID is required' });
    if (!DEMO_PAYMENT_METHODS.has(payment_method)) return res.status(400).json({ error: 'Payment method must be DEMO_CARD or DEMO_UPI' });

    let connection;
    let transactionStarted = false;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [bookings] = await connection.execute(
            `SELECT id, user_id, total_amount, payment_status, booking_status
             FROM bookings WHERE id = ? FOR UPDATE`,
            [bookingId]
        );
        if (!bookings.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({ error: 'Booking not found' });
        }
        const booking = bookings[0];
        if (req.user.role !== 'admin' && Number(booking.user_id) !== Number(req.user.id)) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(403).json({ error: 'You cannot pay for another customer’s booking' });
        }
        if (['rejected', 'cancelled'].includes(booking.booking_status)) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'This booking cannot be paid' });
        }
        if (booking.payment_status === 'completed') {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'This booking is already paid' });
        }
        const [completedPayments] = await connection.execute(
            `SELECT id FROM payments WHERE booking_id = ? AND payment_status = 'completed' LIMIT 1 FOR UPDATE`,
            [bookingId]
        );
        if (completedPayments.length) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({ error: 'A completed payment already exists for this booking' });
        }

        const bookingAmount = Number(booking.total_amount);
        if (amount !== undefined && (!Number.isFinite(Number(amount)) || Math.abs(Number(amount) - bookingAmount) > 0.01)) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(400).json({ error: 'Payment amount does not match the booking total' });
        }

        const transactionReference = `DEMO-${randomUUID()}`;
        await connection.execute(
            `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference)
             VALUES (?, ?, ?, 'completed', ?)`,
            [bookingId, bookingAmount, payment_method, transactionReference]
        );
        await connection.execute(`UPDATE bookings SET payment_status = 'completed' WHERE id = ?`, [bookingId]);
        await connection.commit();
        transactionStarted = false;
        res.status(201).json({
            success: true,
            demo: true,
            message: 'DEMO payment recorded; no real payment gateway was charged',
            bookingId,
            amount: bookingAmount,
            payment_status: 'completed',
            transaction_reference: transactionReference,
        });
    } catch (err) {
        if (connection && transactionStarted) await connection.rollback();
        sendDatabaseError(res, err, 'record demo payment');
    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
