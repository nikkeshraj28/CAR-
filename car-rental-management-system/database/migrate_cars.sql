-- Repeatable, non-destructive fleet migration for car_rental.
-- Existing car IDs, booking history, payments, returns, and availability are preserved.
USE car_rental;

ALTER TABLE cars
  ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS color VARCHAR(50) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS registration_no VARCHAR(50) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS features TEXT DEFAULT NULL;

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS transaction_reference VARCHAR(100) DEFAULT NULL;

UPDATE payments
SET transaction_reference = CONCAT('LEGACY-', id)
WHERE transaction_reference IS NULL OR transaction_reference = '';

UPDATE cars SET image_url = image WHERE image_url IS NULL OR image_url = '';

DROP TEMPORARY TABLE IF EXISTS car_catalog;
CREATE TEMPORARY TABLE car_catalog (
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INT NOT NULL,
  car_type VARCHAR(50) NOT NULL,
  fuel_type VARCHAR(50) NOT NULL,
  transmission VARCHAR(50) NOT NULL,
  seats INT NOT NULL,
  price_per_day DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  color VARCHAR(50) NOT NULL,
  registration_no VARCHAR(50) NOT NULL,
  features TEXT NOT NULL,
  PRIMARY KEY (brand, model)
);

INSERT INTO car_catalog VALUES
('BMW', '3 Series', 2024, 'Luxury Sedan', 'Petrol', 'Automatic', 5, 8000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/BMW_3_SERIES_SEDAN_%28G20%29_China.jpg/1280px-BMW_3_SERIES_SEDAN_%28G20%29_China.jpg',
 'A driver-focused luxury sedan with precise handling, a turbocharged petrol engine, and a refined cabin.', 'Alpine White', 'MH01AB1234',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,Sunroof'),
('BMW', '5 Series', 2024, 'Executive Sedan', 'Petrol', 'Automatic', 5, 12000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/BMW_G60_520i_1X7A2443.jpg/1280px-BMW_G60_520i_1X7A2443.jpg',
 'An executive sedan balancing long-distance comfort, responsive performance, and advanced driver assistance.', 'Carbon Black', 'MH01BC5678',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,Heated Seats,Sunroof,Ambient Lighting'),
('Mercedes-Benz', 'C-Class', 2024, 'Luxury Sedan', 'Petrol', 'Automatic', 5, 10000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/MERCEDES-BENZ_C-CLASS_LWB_%28W206%29_China_%2817%29.jpg/1280px-MERCEDES-BENZ_C-CLASS_LWB_%28W206%29_China_%2817%29.jpg',
 'A polished compact luxury sedan with a quiet ride, premium materials, and intuitive MBUX technology.', 'Obsidian Black', 'MH02CD9012',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,Sunroof,Ambient Lighting'),
('Mercedes-Benz', 'E-Class', 2024, 'Executive Sedan', 'Diesel', 'Automatic', 5, 15000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Mercedes-Benz_W214_1X7A1841.jpg/1280px-Mercedes-Benz_W214_1X7A1841.jpg',
 'A spacious business-class saloon tuned for quiet highway travel, effortless torque, and first-class comfort.', 'Selenite Grey', 'DL01EF3456',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,Heated Seats,Ambient Lighting'),
('Audi', 'A4', 2024, 'Luxury Sedan', 'Petrol', 'Automatic', 5, 9000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Audi_A4_B9_sedans_%28FL%29_1X7A6817.jpg/1280px-Audi_A4_B9_sedans_%28FL%29_1X7A6817.jpg',
 'A refined sport sedan with confident road manners, an intuitive virtual cockpit, and a premium interior.', 'Mythos Black', 'KA01GH7890',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,Virtual Cockpit,Sunroof'),
('Audi', 'Q5', 2023, 'Luxury SUV', 'Diesel', 'Automatic', 5, 13000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/2023_Audi_Q5_quattro_front.jpg/1280px-2023_Audi_Q5_quattro_front.jpg',
 'A composed premium SUV with quattro all-wheel drive, generous luggage space, and an upscale cabin.', 'Glacier White', 'MH04IJ2345',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,Panoramic Roof,Virtual Cockpit'),
('Toyota', 'Fortuner', 2024, 'Premium SUV', 'Diesel', 'Automatic', 7, 6500,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Toyota_Fortuner_4x2_E_2024.jpg/1280px-Toyota_Fortuner_4x2_E_2024.jpg',
 'A capable seven-seat SUV with strong diesel torque, a commanding driving position, and touring comfort.', 'Pearl White', 'MH03KL6789',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,Cruise Control,USB Charging,7 Airbags,4WD Lock'),
('Toyota', 'Innova Crysta', 2023, 'Premium MPV', 'Diesel', 'Manual', 7, 4500,
 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/2022_Toyota_Innova_2.8_V_in_White_Pearl_Crystal_Shine%2C_front_left.jpg/1280px-2022_Toyota_Innova_2.8_V_in_White_Pearl_Crystal_Shine%2C_front_left.jpg',
 'A spacious family MPV with comfortable three-row seating, dependable diesel power, and generous luggage room.', 'Super White', 'GJ05MN1234',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,USB Charging,Captain Seats,Rear AC Vents'),
('Hyundai', 'Creta', 2024, 'Compact SUV', 'Petrol', 'Automatic', 5, 3500,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/2024_Hyundai_Creta_Alpha.jpg/1280px-2024_Hyundai_Creta_Alpha.jpg',
 'A versatile compact SUV with a comfortable cabin, modern infotainment, and confident city handling.', 'Abyss Black', 'TN01OP5678',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,USB Charging,Sunroof,Ventilated Seats'),
('Hyundai', 'Verna', 2020, 'Executive Sedan', 'Diesel', 'Automatic', 5, 3000,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/2020_Hyundai_Verna_SX%28O%29_1.5_Diesel_front_view_%28India%29.png/1280px-2020_Hyundai_Verna_SX%28O%29_1.5_Diesel_front_view_%28India%29.png',
 'A comfortable executive sedan with efficient diesel performance, generous rear seating, and useful everyday technology.', 'Typhoon Silver', 'AP09QR9012',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,Parking Sensors,GPS,USB Charging,Cruise Control'),
('Kia', 'Seltos', 2024, 'Compact SUV', 'Petrol', 'Automatic', 5, 3800,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Kia_Seltos_IMG_9477.jpg/1280px-Kia_Seltos_IMG_9477.jpg',
 'A feature-rich compact SUV with a confident stance, connected infotainment, and a practical interior.', 'Aurora Black Pearl', 'MH09ST3456',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,360 Camera,Parking Sensors,GPS,USB Charging,Sunroof'),
('Mahindra', 'XUV700', 2024, 'Full-Size SUV', 'Diesel', 'Automatic', 7, 5500,
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/2021_Mahindra_XUV700_2.2_AX7_%28India%29_front_view.png/1280px-2021_Mahindra_XUV700_2.2_AX7_%28India%29_front_view.png',
 'A powerful seven-seat SUV with a spacious cabin, advanced safety technology, and strong highway performance.', 'Midnight Black', 'MH06UV7890',
 'Air Conditioning,Bluetooth,Touchscreen Display,Rear Camera,360 Camera,Parking Sensors,GPS,USB Charging,Sunroof,ADAS,7 Airbags');

UPDATE cars c
JOIN car_catalog s ON LOWER(c.brand) = LOWER(s.brand) AND LOWER(c.model) = LOWER(s.model)
SET c.year = COALESCE(c.year, s.year),
    c.car_type = COALESCE(NULLIF(c.car_type, ''), s.car_type),
    c.fuel_type = COALESCE(NULLIF(c.fuel_type, ''), s.fuel_type),
    c.transmission = COALESCE(NULLIF(c.transmission, ''), s.transmission),
    c.seats = COALESCE(c.seats, s.seats),
    c.price_per_day = COALESCE(c.price_per_day, s.price_per_day),
    c.image = COALESCE(NULLIF(c.image, ''), s.image_url),
    c.image_url = COALESCE(NULLIF(c.image_url, ''), s.image_url),
    c.description = COALESCE(NULLIF(c.description, ''), s.description),
    c.color = COALESCE(NULLIF(c.color, ''), s.color),
    c.registration_no = COALESCE(NULLIF(c.registration_no, ''), s.registration_no),
    c.features = COALESCE(NULLIF(c.features, ''), s.features)
WHERE c.image_url IS NULL OR c.image_url = ''
  OR c.color IS NULL OR c.color = ''
  OR c.registration_no IS NULL OR c.registration_no = ''
  OR c.features IS NULL OR c.features = ''
  OR c.description IS NULL OR c.description = ''
  OR c.car_type IS NULL OR c.car_type = ''
  OR c.fuel_type IS NULL OR c.fuel_type = ''
  OR c.transmission IS NULL OR c.transmission = '';

UPDATE cars
SET image = CASE
      WHEN brand = 'Toyota' AND model = 'Camry' THEN 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/2022_Toyota_Camry_2.5_V_Hybrid_%28Front%29.jpg/1280px-2022_Toyota_Camry_2.5_V_Hybrid_%28Front%29.jpg'
      WHEN brand = 'Porsche' AND model = 'Cayenne' THEN 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Porsche_Cayenne_%282023%E2%80%93%29_IMG_5392.jpg/1280px-Porsche_Cayenne_%282023%E2%80%93%29_IMG_5392.jpg'
      WHEN brand = 'Range Rover' AND model = 'Sport' THEN 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Land_Rover_Range_Rover_Sport_L461_Varesine_Blue_%286%29.jpg/1280px-Land_Rover_Range_Rover_Sport_L461_Varesine_Blue_%286%29.jpg'
      ELSE image
    END,
    image_url = CASE
      WHEN brand = 'Toyota' AND model = 'Camry' THEN 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/2022_Toyota_Camry_2.5_V_Hybrid_%28Front%29.jpg/1280px-2022_Toyota_Camry_2.5_V_Hybrid_%28Front%29.jpg'
      WHEN brand = 'Porsche' AND model = 'Cayenne' THEN 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Porsche_Cayenne_%282023%E2%80%93%29_IMG_5392.jpg/1280px-Porsche_Cayenne_%282023%E2%80%93%29_IMG_5392.jpg'
      WHEN brand = 'Range Rover' AND model = 'Sport' THEN 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Land_Rover_Range_Rover_Sport_L461_Varesine_Blue_%286%29.jpg/1280px-Land_Rover_Range_Rover_Sport_L461_Varesine_Blue_%286%29.jpg'
      ELSE image_url
    END
WHERE (brand = 'Toyota' AND model = 'Camry' AND image_url = 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fd?w=800&q=80')
   OR (brand = 'Porsche' AND model = 'Cayenne' AND image_url = 'https://images.unsplash.com/photo-1503376713982-f5c7da497d39?w=800&q=80')
   OR (brand = 'Range Rover' AND model = 'Sport' AND image_url = 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80');

INSERT INTO cars
  (brand, model, year, car_type, fuel_type, transmission, seats, price_per_day,
   image, image_url, description, color, registration_no, features, status)
SELECT s.brand, s.model, s.year, s.car_type, s.fuel_type, s.transmission, s.seats,
       s.price_per_day, s.image_url, s.image_url, s.description, s.color,
       s.registration_no, s.features, 'available'
FROM car_catalog s
WHERE NOT EXISTS (
  SELECT 1 FROM cars c
  WHERE LOWER(c.brand) = LOWER(s.brand) AND LOWER(c.model) = LOWER(s.model)
);

UPDATE cars
SET image_url = COALESCE(NULLIF(image_url, ''), image),
    color = COALESCE(NULLIF(color, ''), 'Silver'),
    registration_no = COALESCE(NULLIF(registration_no, ''), CONCAT('DEMO-', LPAD(id, 6, '0'))),
    features = COALESCE(NULLIF(features, ''), 'Air Conditioning,Bluetooth,Rear Camera,Parking Sensors,USB Charging'),
    description = COALESCE(NULLIF(description, ''), CONCAT('A well-maintained ', year, ' ', brand, ' ', model, ' in the ', LOWER(car_type), ' category.'))
WHERE image_url IS NULL OR image_url = ''
   OR color IS NULL OR color = ''
   OR registration_no IS NULL OR registration_no = ''
   OR features IS NULL OR features = ''
   OR description IS NULL OR description = '';

SET @has_car_model_index = (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'cars' AND index_name = 'uq_cars_brand_model'
);
SET @duplicate_model_count = (
  SELECT COUNT(*) FROM (
    SELECT 1 FROM cars GROUP BY LOWER(brand), LOWER(model) HAVING COUNT(*) > 1
  ) duplicate_models
);

SET @car_model_index_sql = IF(
  @has_car_model_index = 0 AND @duplicate_model_count = 0,
  'ALTER TABLE cars ADD UNIQUE INDEX uq_cars_brand_model (brand, model)',
  'SELECT 1'
);
PREPARE car_model_index_stmt FROM @car_model_index_sql;
EXECUTE car_model_index_stmt;
DEALLOCATE PREPARE car_model_index_stmt;

SET @has_registration_index = (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'cars' AND index_name = 'uq_cars_registration_no'
);
SET @duplicate_registration_count = (
  SELECT COUNT(*) FROM (
    SELECT 1 FROM cars
    WHERE registration_no IS NOT NULL AND registration_no <> ''
    GROUP BY LOWER(registration_no) HAVING COUNT(*) > 1
  ) duplicate_registrations
);

SET @registration_index_sql = IF(
  @has_registration_index = 0 AND @duplicate_registration_count = 0,
  'ALTER TABLE cars ADD UNIQUE INDEX uq_cars_registration_no (registration_no)',
  'SELECT 1'
);
PREPARE registration_index_stmt FROM @registration_index_sql;
EXECUTE registration_index_stmt;
DEALLOCATE PREPARE registration_index_stmt;

SET @has_booking_overlap_index = (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'bookings' AND index_name = 'idx_bookings_overlap'
);
SET @booking_overlap_index_sql = IF(
  @has_booking_overlap_index = 0,
  'ALTER TABLE bookings ADD INDEX idx_bookings_overlap (car_id, booking_status, pickup_date, return_date)',
  'SELECT 1'
);
PREPARE booking_overlap_index_stmt FROM @booking_overlap_index_sql;
EXECUTE booking_overlap_index_stmt;
DEALLOCATE PREPARE booking_overlap_index_stmt;

SET @has_payment_reference_index = (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'payments' AND index_name = 'uq_payments_transaction_reference'
);
SET @duplicate_payment_reference_count = (
  SELECT COUNT(*) FROM (
    SELECT 1 FROM payments
    WHERE transaction_reference IS NOT NULL AND transaction_reference <> ''
    GROUP BY transaction_reference HAVING COUNT(*) > 1
  ) duplicate_references
);
SET @payment_reference_index_sql = IF(
  @has_payment_reference_index = 0 AND @duplicate_payment_reference_count = 0,
  'ALTER TABLE payments ADD UNIQUE INDEX uq_payments_transaction_reference (transaction_reference)',
  'SELECT 1'
);
PREPARE payment_reference_index_stmt FROM @payment_reference_index_sql;
EXECUTE payment_reference_index_stmt;
DEALLOCATE PREPARE payment_reference_index_stmt;

DROP TEMPORARY TABLE car_catalog;

SELECT COUNT(*) AS fleet_count,
       SUM(image_url IS NULL OR image_url = '') AS missing_images
FROM cars;
