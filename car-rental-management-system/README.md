# Car Rental Management System

## Project Title
Car Rental Management System

## Abstract
The Car Rental Management System is a comprehensive web-based application designed to streamline and automate the operations of a car rental agency. Traditional car rental processes are often manual, leading to inefficiencies, double bookings, and inaccurate late fee billing. This project proposes a robust digital solution leveraging a modern technology stack, including React.js for a responsive frontend, Node.js and Express.js for a scalable backend, and MySQL for reliable data management. The system features secure JWT authentication and role-based access control, offering dedicated dashboards for customers and administrators. A key innovation is its robust SQL-level date overlap validation, which prevents double booking. Ultimately, this system provides a seamless, efficient, and transparent experience for all users.

## Problem Statement
Manual car rental processes are inefficient, error-prone, and lack transparency. Traditional systems struggle with preventing double bookings, calculating accurate late fees, managing car inventory, and providing a seamless booking experience for customers.

## Objectives
- Automate booking and return processes.
- Prevent double bookings using strict database constraints.
- Accurately calculate dynamic rental prices and late fees.
- Provide secure authentication and role-based access for Admins and Customers.

## Technologies
- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Security:** JWT (JSON Web Tokens), bcrypt

## System Architecture
```text
Customer / Admin (Client)
       ↓
React.js + Vite (Frontend Presentation Layer)
       ↓
REST API (Communication Interface)
       ↓
Node.js + Express.js (Backend Logic Layer)
       ↓
MySQL (Relational Database)
```

## Modules
1. **Authentication:** Secure login/registration with JWT and bcrypt.
2. **Customer Dashboard:** Personal stats, booking history, and active rentals.
3. **Car Management:** Admin tools to add, edit, delete, and view cars.
4. **Booking System:** Core engine for date selection, overlap validation, and reservation.
5. **Payment Simulation:** Handling financial transactions securely.
6. **Return Management:** Processing actual returns and assessing car condition.
7. **Admin Dashboard:** Global statistics, revenue metrics, and booking approvals.

## Database Documentation
- **`users`:** Stores `email`, `password_hash`, `role` (Customer/Admin). Primary key: `user_id`.
- **`cars`:** Stores `make`, `model`, `price_per_day`, `status`. Primary key: `car_id`.
- **`bookings`:** Stores `pickup_date`, `return_date`, `status`, `total_price`. Primary key: `booking_id`. Foreign keys: `user_id`, `car_id`.
- **`payments`:** Stores `amount`, `payment_method`. Primary key: `payment_id`. Foreign key: `booking_id`.
- **`returns`:** Stores `actual_return_date`, `late_fee_amount`. Primary key: `return_id`. Foreign key: `booking_id`.

## Main Algorithms
- **Dynamic Price Calculation:** `Rental Days (Return - Pickup) × Price Per Day`
- **Late Fee Calculation:** `Late Days (Actual - Expected) × (Price Per Day + Penalty Rate)`
- **Double Booking Prevention:** `New_Pickup <= Existing_Return AND New_Return >= Existing_Pickup` (If true, reject).

## Security
- **Authentication:** JWT for stateless session management.
- **Data Protection:** Passwords hashed with `bcrypt`.
- **Authorization:** Middleware blocking unauthorized role access.
- **Input Validation:** Prevents bad date formats or negative pricing.

## Advantages
- Eliminates manual paperwork.
- Guarantees zero double bookings.
- Automates complex financial calculations.
- Centralizes data for agency administrators.

## Limitations
- Payments are currently simulated; requires real gateway (Stripe/PayPal) for production.
- No real-time GPS tracking of vehicles.
- Does not currently support digital e-signatures for contracts.

## Future Enhancements
- Real Payment Gateway Integration.
- SMS & Email Notifications.
- Real-time GPS Tracking.
- Mobile Application for iOS/Android.

## Conclusion
The Car Rental Management System successfully automates agency operations, significantly reducing administrative overhead while improving the customer experience. By utilizing modern web technologies and a robust database design, the system provides a scalable, secure, and highly efficient solution ready for future enhancements.

## Fleet Catalog Upgrade
For an existing database, run `database/migrate_cars.sql` against `car_rental` after taking a backup. The migration adds the image and specification columns, updates matching catalog entries, adds only missing models, and preserves existing car IDs, availability, bookings, payments, and returns. It is safe to rerun.

For a fresh database, run `database/schema.sql` first, then `database/migrate_cars.sql`. The frontend continues to read the legacy `image` field while the API also returns `image_url`.

The model photos are externally hosted Wikimedia Commons images. Their creators and applicable Creative Commons licenses are listed in [database/car-image-attributions.md](database/car-image-attributions.md).

## Run with XAMPP
1. Start **MySQL** in the XAMPP Control Panel and confirm it listens on port `3306`.
2. Copy `.env.example` to `.env` if `.env` does not already exist. Set a private random `JWT_SECRET` of at least 32 characters. Keep `.env` local; it is git-ignored.
3. For a fresh database, run from the project root: `C:\xampp\mysql\bin\mysql.exe -u root < car-rental-management-system\database\schema.sql`.
4. For an existing or fresh database, back up `car_rental`, then run: `C:\xampp\mysql\bin\mysql.exe -u root car_rental < car-rental-management-system\database\migrate_cars.sql`.
5. In separate terminals, start the services from the project root with `npm.cmd --prefix car-rental-management-system/backend start` and `npm.cmd --prefix car-rental-management-system/frontend run dev -- --host 127.0.0.1`.
6. Open `http://localhost:5173`. Check backend/database connectivity at `http://localhost:5000/api/health`.

Booking payments are **DEMO only** (`DEMO_CARD`); no payment gateway is connected and no real payment is processed.
