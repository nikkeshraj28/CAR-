const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'car_rental.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        initializeDatabase();
    }
});

function initializeDatabase() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS Users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'CUSTOMER'
        )`);

        // Cars Table — with all required columns
        db.run(`CREATE TABLE IF NOT EXISTS Cars (
            car_id INTEGER PRIMARY KEY AUTOINCREMENT,
            brand TEXT NOT NULL,
            model TEXT NOT NULL,
            year INTEGER NOT NULL,
            car_type TEXT NOT NULL,
            fuel_type TEXT NOT NULL,
            transmission TEXT NOT NULL,
            seats INTEGER NOT NULL,
            price_per_day REAL NOT NULL,
            image TEXT NOT NULL,
            color TEXT DEFAULT 'White',
            registration TEXT DEFAULT '',
            description TEXT DEFAULT '',
            features TEXT DEFAULT '[]',
            location TEXT DEFAULT 'Mumbai',
            availability BOOLEAN DEFAULT 1
        )`);

        // Migration: add new columns to existing Cars table if they don't exist
        const alterColumns = [
            `ALTER TABLE Cars ADD COLUMN color TEXT DEFAULT 'White'`,
            `ALTER TABLE Cars ADD COLUMN registration TEXT DEFAULT ''`,
            `ALTER TABLE Cars ADD COLUMN description TEXT DEFAULT ''`,
            `ALTER TABLE Cars ADD COLUMN features TEXT DEFAULT '[]'`,
            `ALTER TABLE Cars ADD COLUMN location TEXT DEFAULT 'Mumbai'`,
        ];
        alterColumns.forEach(sql => {
            db.run(sql, [], (err) => {
                // Ignore "duplicate column" errors (table already has it)
            });
        });

        // Bookings Table
        db.run(`CREATE TABLE IF NOT EXISTS Bookings (
            booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            car_id INTEGER,
            rental_date TEXT NOT NULL,
            return_date TEXT NOT NULL,
            total_days INTEGER NOT NULL,
            total_amount REAL NOT NULL,
            booking_status TEXT DEFAULT 'PENDING',
            payment_status TEXT DEFAULT 'PENDING',
            FOREIGN KEY (user_id) REFERENCES Users(user_id),
            FOREIGN KEY (car_id) REFERENCES Cars(car_id)
        )`);

        // Payments Table
        db.run(`CREATE TABLE IF NOT EXISTS Payments (
            payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER,
            payment_date TEXT NOT NULL,
            amount REAL NOT NULL,
            payment_method TEXT NOT NULL,
            payment_status TEXT DEFAULT 'COMPLETED',
            FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id)
        )`);

        // Returns Table
        db.run(`CREATE TABLE IF NOT EXISTS Returns (
            return_id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER,
            return_date TEXT NOT NULL,
            late_days INTEGER DEFAULT 0,
            additional_charge REAL DEFAULT 0,
            final_amount REAL NOT NULL,
            FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id)
        )`);

        console.log('Database tables initialized.');
    });
}

module.exports = db;
