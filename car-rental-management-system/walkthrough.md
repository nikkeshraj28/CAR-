# Local Setup & Walkthrough

*Note: This document contains local testing instructions and demo credentials. Do not publish this file publicly.*

## Prerequisites
1. **Node.js Installation:** Download and install from [nodejs.org](https://nodejs.org/).
2. **MySQL Installation:** Download and install MySQL Server and MySQL Workbench.

## Database Setup
1. Open your MySQL client or terminal.
2. Create the database: `CREATE DATABASE car_rental_db;`
3. Import the database schema and sample data:
   ```bash
   mysql -u root -p car_rental_db < database/schema.sql
   ```

## `.env` Setup
In the `backend/` directory, copy `.env.example` to `.env` and fill in your local MySQL credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=car_rental_db
JWT_SECRET=super_secret_jwt_key_for_development
```

## Backend Commands
Open a terminal in the `backend/` directory:
```bash
npm install
npm run dev
```
*(Server will start on port 5000)*

## Frontend Commands
Open a terminal in the `frontend/` directory:
```bash
npm install
npm run dev
```
*(Vite server will start usually on port 5173)*

## Browser URL
Open your browser and navigate to the Local URL provided by Vite (e.g., `http://localhost:5173`).

## Local Testing Instructions & Demo Credentials

Use these credentials to test the application locally. **Never expose these in production or public repositories.**

### Administrator Account
- **Email:** admin@carrental.com
- **Password:** admin123
- **Role:** Admin

### Customer Account
- **Email:** customer@demo.com
- **Password:** customer123
- **Role:** Customer
