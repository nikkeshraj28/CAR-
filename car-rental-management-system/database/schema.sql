CREATE DATABASE IF NOT EXISTS car_rental;
USE car_rental;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'customer') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cars (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    car_type VARCHAR(50) NOT NULL,
    fuel_type VARCHAR(50) NOT NULL,
    transmission VARCHAR(50) NOT NULL,
    seats INT NOT NULL,
    price_per_day DECIMAL(10, 2) NOT NULL,
    image VARCHAR(500) NOT NULL,
    image_url VARCHAR(500) DEFAULT NULL,
    description TEXT,
    color VARCHAR(50) DEFAULT NULL,
    registration_no VARCHAR(50) DEFAULT NULL,
    features TEXT DEFAULT NULL,
    status ENUM('available', 'rented', 'maintenance') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cars_brand_model (brand, model),
    UNIQUE KEY uq_cars_registration_no (registration_no)
);

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    car_id INT NOT NULL,
    pickup_date DATE NOT NULL,
    return_date DATE NOT NULL,
    total_days INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    booking_status ENUM('pending', 'approved', 'rejected', 'cancelled', 'completed') DEFAULT 'pending',
    payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_bookings_overlap (car_id, booking_status, pickup_date, return_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    transaction_reference VARCHAR(100) DEFAULT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'completed',
    UNIQUE KEY uq_payments_transaction_reference (transaction_reference),
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS returns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    actual_return_date DATE NOT NULL,
    expected_return_date DATE NOT NULL,
    late_days INT DEFAULT 0,
    late_charge DECIMAL(10, 2) DEFAULT 0.00,
    additional_charge DECIMAL(10, 2) DEFAULT 0.00,
    final_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ==========================================
-- SAMPLE DATA
-- ==========================================
-- Local-demo password for the seeded users is 'DemoPass!2026'. Change these accounts before deployment.
INSERT INTO users (name, email, phone, password, role) VALUES 
('Admin User', 'admin@carrental.com', '1234567890', '$2b$10$Y8OD6ELxgH5M5sbahXvC2.SfbZHd6q.l9vtGcgKn1Y0SqGbGIFriG', 'admin'),
('John Doe', 'john@example.com', '0987654321', '$2b$10$Y8OD6ELxgH5M5sbahXvC2.SfbZHd6q.l9vtGcgKn1Y0SqGbGIFriG', 'customer'),
('Jane Smith', 'jane@example.com', '1122334455', '$2b$10$Y8OD6ELxgH5M5sbahXvC2.SfbZHd6q.l9vtGcgKn1Y0SqGbGIFriG', 'customer'),
('Bob Wilson', 'bob@example.com', '5544332211', '$2b$10$Y8OD6ELxgH5M5sbahXvC2.SfbZHd6q.l9vtGcgKn1Y0SqGbGIFriG', 'customer');

INSERT INTO cars (brand, model, year, car_type, fuel_type, transmission, seats, price_per_day, image, description, status) VALUES 
('BMW', '5 Series', 2023, 'Sedan', 'Petrol', 'Automatic', 5, 120.00, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80', 'Experience luxury with the BMW 5 Series.', 'available'),
('Mercedes-Benz', 'C-Class', 2023, 'Sedan', 'Petrol', 'Automatic', 5, 130.00, 'https://images.unsplash.com/photo-1618151313451-ea29994c6f37?w=800&q=80', 'The epitome of elegance and comfort.', 'available'),
('Audi', 'A6', 2022, 'Sedan', 'Petrol', 'Automatic', 5, 125.00, 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&q=80', 'Advanced technology meets superior performance.', 'available'),
('Toyota', 'Camry', 2022, 'Sedan', 'Hybrid', 'Automatic', 5, 55.00, 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fd?w=800&q=80', 'Reliable, fuel-efficient, and spacious.', 'available'),
('Toyota', 'Fortuner', 2021, 'SUV', 'Diesel', 'Automatic', 7, 90.00, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80', 'Tackle any terrain with the Fortuner.', 'available'),
('BMW', 'X5', 2023, 'SUV', 'Petrol', 'Automatic', 5, 150.00, 'https://images.unsplash.com/photo-1556800572-1b8aeef2c54f?w=800&q=80', 'The ultimate driving machine in an SUV format.', 'rented'),
('Mercedes-Benz', 'GLC', 2022, 'SUV', 'Petrol', 'Automatic', 5, 140.00, 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=80', 'Luxury and versatility combined.', 'available'),
('Audi', 'Q7', 2023, 'SUV', 'Diesel', 'Automatic', 7, 160.00, 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80', 'Spacious luxury for the whole family.', 'available'),
('Porsche', 'Cayenne', 2023, 'SUV', 'Petrol', 'Automatic', 5, 200.00, 'https://images.unsplash.com/photo-1503376713982-f5c7da497d39?w=800&q=80', 'Sports car performance in an SUV package.', 'available'),
('Range Rover', 'Sport', 2023, 'SUV', 'Petrol', 'Automatic', 5, 180.00, 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80', 'The iconic luxury SUV.', 'available');

INSERT INTO bookings (user_id, car_id, pickup_date, return_date, total_days, total_amount, booking_status, payment_status) VALUES
(2, 6, '2026-10-01', '2026-10-05', 4, 600.00, 'approved', 'completed'),
(3, 1, '2026-11-10', '2026-11-12', 2, 240.00, 'pending', 'pending');

INSERT INTO payments (booking_id, amount, payment_method, payment_status) VALUES
(1, 600.00, 'Credit Card', 'completed');
