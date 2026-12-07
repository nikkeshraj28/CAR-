const express = require('express');
const router = express.Router();
const pool = require('../database');
const { authenticateToken, isAdmin } = require('../middleware/authMiddleware');
const { sendDatabaseError } = require('../utils/apiError');

router.get('/stats', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [[{ totalCars }]] = await pool.execute(`SELECT COUNT(*) as totalCars FROM cars`);
        const [[{ availableCars }]] = await pool.execute(`SELECT COUNT(*) as availableCars FROM cars WHERE status = 'available'`);
        const [[{ rentedCars }]] = await pool.execute(`SELECT COUNT(*) as rentedCars FROM cars WHERE status = 'rented'`);
        const [[{ totalCustomers }]] = await pool.execute(`SELECT COUNT(*) as totalCustomers FROM users WHERE role = 'customer'`);
        const [[{ totalBookings }]] = await pool.execute(`SELECT COUNT(*) as totalBookings FROM bookings`);
        const [[{ pendingBookings }]] = await pool.execute(`SELECT COUNT(*) as pendingBookings FROM bookings WHERE booking_status = 'pending'`);
        const [[{ completedRentals }]] = await pool.execute(`SELECT COUNT(*) as completedRentals FROM bookings WHERE booking_status = 'completed'`);
        const [[{ totalRevenue }]] = await pool.execute(`SELECT SUM(amount) as totalRevenue FROM payments WHERE payment_status = 'completed'`);

        res.json({
            totalCars,
            availableCars,
            rentedCars,
            totalCustomers,
            totalBookings,
            pendingBookings,
            completedRentals,
            totalRevenue: totalRevenue || 0
        });
    } catch (err) {
        sendDatabaseError(res, err, 'load dashboard statistics');
    }
});

router.get('/customers', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT id, name, email, phone, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC`
        );
        res.json(rows);
    } catch (err) {
        sendDatabaseError(res, err, 'load customers');
    }
});

// Added explicit dashboard revenue endpoint
router.get('/revenue', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [revenueData] = await pool.execute(`
            SELECT DATE_FORMAT(payment_date, '%Y-%m') as month, SUM(amount) as revenue 
            FROM payments 
            WHERE payment_status = 'completed' 
            GROUP BY month ORDER BY month DESC LIMIT 6
        `);
        res.json(revenueData);
    } catch (err) {
        sendDatabaseError(res, err, 'load revenue data');
    }
});

// Added explicit dashboard bookings endpoint
router.get('/bookings', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [bookingData] = await pool.execute(`
            SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count 
            FROM bookings 
            GROUP BY month ORDER BY month DESC LIMIT 6
        `);
        res.json(bookingData);
    } catch (err) {
        sendDatabaseError(res, err, 'load booking data');
    }
});

module.exports = router;
