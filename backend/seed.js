const db = require('./database');
const bcrypt = require('bcrypt');

async function seed() {
    console.log('Seeding initial data...');

    // Add Admin User
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    db.run(`INSERT OR IGNORE INTO Users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)`,
        ['Admin User', 'admin@carrental.com', '1234567890', hashedAdminPassword, 'ADMIN']);

    const hashedCustomer = await bcrypt.hash('customer123', 10);
    db.run(`INSERT OR IGNORE INTO Users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)`,
        ['John Doe', 'john@example.com', '0987654321', hashedCustomer, 'CUSTOMER']);

    // Premium car data — 12 cars
    const cars = [
        {
            brand: 'BMW',
            model: '3 Series',
            year: 2024,
            car_type: 'Luxury Sedan',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 8000,
            color: 'Mineral White',
            registration: 'MH01AB1001',
            image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
            description: 'The BMW 3 Series redefines the luxury sedan segment with its dynamic driving dynamics, premium interior and cutting-edge technology. Featuring the iconic BMW twin-kidney grille and sporty silhouette, it delivers pure driving pleasure.',
            features: ['Air Conditioning', 'Bluetooth', 'Touchscreen Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Sunroof', 'Leather Seats']
        },
        {
            brand: 'BMW',
            model: '5 Series',
            year: 2024,
            car_type: 'Luxury Sedan',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 11000,
            color: 'Black Sapphire',
            registration: 'MH01AB1002',
            image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&q=80',
            description: 'The BMW 5 Series is the pinnacle of executive sedans, combining sophisticated design with advanced driver assistance systems. Its spacious cabin is adorned with premium materials for an unmatched travel experience.',
            features: ['Air Conditioning', 'Bluetooth', 'Touchscreen Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Sunroof', 'Leather Seats', 'Ventilated Seats', 'Head-Up Display']
        },
        {
            brand: 'Mercedes-Benz',
            model: 'C-Class',
            year: 2024,
            car_type: 'Luxury Sedan',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 9500,
            color: 'Obsidian Black',
            registration: 'MH01AB1003',
            image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80',
            description: 'The Mercedes-Benz C-Class exemplifies German engineering excellence with its elegant exterior and state-of-the-art MBUX infotainment system. The interior feels like a sanctuary with ambient lighting and premium upholstery.',
            features: ['Air Conditioning', 'Bluetooth', 'MBUX Touchscreen', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Panoramic Sunroof', 'Leather Seats', 'Ambient Lighting']
        },
        {
            brand: 'Mercedes-Benz',
            model: 'E-Class',
            year: 2024,
            car_type: 'Luxury Sedan',
            fuel_type: 'Diesel',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 14000,
            color: 'Selenite Grey',
            registration: 'MH01AB1004',
            image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=800&q=80',
            description: 'The Mercedes-Benz E-Class is a masterpiece of automotive engineering, offering the perfect blend of luxury, technology and performance. Its long-wheelbase configuration provides exceptional rear passenger comfort.',
            features: ['Air Conditioning', 'Bluetooth', 'Widescreen Cockpit', 'Rear Camera', '360° Parking Sensors', 'GPS Navigation', 'Adaptive Cruise Control', 'USB Charging', 'Panoramic Sunroof', 'Nappa Leather Seats', 'Ambient Lighting', 'Burmester Sound System']
        },
        {
            brand: 'Audi',
            model: 'A4',
            year: 2024,
            car_type: 'Luxury Sedan',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 7500,
            color: 'Glacier White',
            registration: 'MH01AB1005',
            image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&q=80',
            description: 'The Audi A4 combines progressive design with quattro all-wheel drive technology. Its virtual cockpit and MMI touch display deliver an intuitive digital experience, while the turbocharged engine provides spirited performance.',
            features: ['Air Conditioning', 'Bluetooth', 'MMI Touch Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Adaptive Cruise Control', 'USB Charging', 'Sunroof', 'Leather Seats', 'Audi Virtual Cockpit']
        },
        {
            brand: 'Audi',
            model: 'Q5',
            year: 2024,
            car_type: 'Luxury SUV',
            fuel_type: 'Diesel',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 10500,
            color: 'Daytona Grey',
            registration: 'MH01AB1006',
            image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80',
            description: 'The Audi Q5 is the quintessential premium SUV, offering quattro all-wheel drive, a raised driving position and exceptional cargo space. Its refined interior and smooth ride make every journey a pleasure.',
            features: ['Air Conditioning', 'Bluetooth', 'MMI Touch Display', 'Rear Camera', '360° Parking Sensors', 'GPS Navigation', 'Adaptive Cruise Control', 'USB Charging', 'Panoramic Sunroof', 'Leather Seats', 'Audi Virtual Cockpit', 'Matrix LED Headlights']
        },
        {
            brand: 'Toyota',
            model: 'Fortuner',
            year: 2024,
            car_type: 'Premium SUV',
            fuel_type: 'Diesel',
            transmission: 'Automatic',
            seats: 7,
            price_per_day: 6500,
            color: 'Phantom Brown',
            registration: 'MH01AB1007',
            image: 'https://images.unsplash.com/photo-1633177317976-3f9bc45e1d1d?w=800&q=80',
            description: 'The Toyota Fortuner is India\'s most iconic SUV, combining rugged off-road capability with premium comfort. Its powerful diesel engine and 4WD system make it perfect for both city commutes and adventure trips.',
            features: ['Air Conditioning', 'Bluetooth', 'Touchscreen Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Sunroof', '4x4 Drive', 'Third Row Seating', 'Hill Descent Control']
        },
        {
            brand: 'Toyota',
            model: 'Innova Crysta',
            year: 2023,
            car_type: 'Premium MPV',
            fuel_type: 'Diesel',
            transmission: 'Automatic',
            seats: 7,
            price_per_day: 4500,
            color: 'Silver Metallic',
            registration: 'MH01AB1008',
            image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80',
            description: 'The Toyota Innova Crysta is the benchmark for premium MPVs in India. With its powerful diesel engine, ultra-comfortable captain seats and class-leading reliability, it is the preferred choice for family road trips and corporate travel.',
            features: ['Air Conditioning', 'Bluetooth', 'Touchscreen Display', 'Rear Camera', 'Parking Sensors', 'USB Charging', 'Captain Seats', 'Rear AC Vents', 'Ambient Lighting', 'Auto Headlamps']
        },
        {
            brand: 'Hyundai',
            model: 'Creta',
            year: 2024,
            car_type: 'SUV',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 3500,
            color: 'Abyss Black',
            registration: 'MH01AB1009',
            image: 'https://images.unsplash.com/photo-1566008885218-90abf9200ddb?w=800&q=80',
            description: 'The Hyundai Creta is India\'s best-selling SUV, offering a perfect blend of style, features and value. Its panoramic sunroof, ADAS safety suite and connected car features make it a segment leader.',
            features: ['Air Conditioning', 'Bluetooth', 'Touchscreen Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Panoramic Sunroof', 'ADAS Safety Suite', 'Wireless Charging']
        },
        {
            brand: 'Hyundai',
            model: 'Verna',
            year: 2024,
            car_type: 'Sedan',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 2800,
            color: 'Typhoon Silver',
            registration: 'MH01AB1010',
            image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&q=80',
            description: 'The all-new Hyundai Verna arrives with a bold fluidic sculpture design and a feature-packed interior. Its turbocharged engine and level 2 ADAS make it the most technologically advanced sedan in its segment.',
            features: ['Air Conditioning', 'Bluetooth', 'Touchscreen Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Sunroof', 'Ventilated Front Seats', 'ADAS', 'Wireless Charging']
        },
        {
            brand: 'Kia',
            model: 'Seltos',
            year: 2024,
            car_type: 'SUV',
            fuel_type: 'Petrol',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 3800,
            color: 'Imperial Blue',
            registration: 'MH01AB1011',
            image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&q=80',
            description: 'The Kia Seltos is a feature-rich premium SUV that offers bold styling, a feature-loaded cabin and spirited performance. Its dual panoramic displays and Bose premium sound system create an immersive in-car experience.',
            features: ['Air Conditioning', 'Bluetooth', 'Dual Panoramic Display', 'Rear Camera', 'Parking Sensors', 'GPS Navigation', 'Cruise Control', 'USB Charging', 'Panoramic Sunroof', 'Bose Sound System', 'ADAS', 'Ambient Lighting']
        },
        {
            brand: 'Mahindra',
            model: 'XUV700',
            year: 2024,
            car_type: 'Premium SUV',
            fuel_type: 'Diesel',
            transmission: 'Automatic',
            seats: 7,
            price_per_day: 5500,
            color: 'Midnight Black',
            registration: 'MH01AB1012',
            image: 'https://images.unsplash.com/photo-1518987048-93e29699e79a?w=800&q=80',
            description: 'The Mahindra XUV700 is a technology powerhouse, offering features that rival European luxury SUVs at a fraction of the cost. With its ADAS suite, panoramic sunroof and powerful diesel engine, it redefines the premium SUV segment.',
            features: ['Air Conditioning', 'Bluetooth', 'Dual HD Displays', 'Rear Camera', '360° Parking Sensors', 'GPS Navigation', 'Adaptive Cruise Control', 'USB Charging', 'Panoramic Sunroof', 'ADAS Level 2', 'Sony Sound System', 'Third Row Seating']
        }
    ];

    // Delete only the old seed cars (by registration numbers) to avoid duplicates
    // We use INSERT OR IGNORE so re-running is safe IF we had unique constraints
    // Since we don't, we'll check by brand+model+year to avoid duplication
    cars.forEach(car => {
        const featuresJson = JSON.stringify(car.features);
        db.get(
            `SELECT car_id FROM Cars WHERE brand = ? AND model = ? AND year = ?`,
            [car.brand, car.model, car.year],
            (err, existing) => {
                if (existing) {
                    // Update existing record with new data
                    db.run(
                        `UPDATE Cars SET car_type=?, fuel_type=?, transmission=?, seats=?, price_per_day=?, 
                         image=?, color=?, registration=?, description=?, features=?
                         WHERE car_id=?`,
                        [car.car_type, car.fuel_type, car.transmission, car.seats, car.price_per_day,
                         car.image, car.color, car.registration, car.description, featuresJson, existing.car_id],
                        (err) => {
                            if (err) console.error(`Error updating ${car.brand} ${car.model}:`, err.message);
                            else console.log(`Updated: ${car.brand} ${car.model}`);
                        }
                    );
                } else {
                    // Insert new record
                    db.run(
                        `INSERT INTO Cars (brand, model, year, car_type, fuel_type, transmission, seats, 
                         price_per_day, image, color, registration, description, features, availability) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
                        [car.brand, car.model, car.year, car.car_type, car.fuel_type, car.transmission,
                         car.seats, car.price_per_day, car.image, car.color, car.registration,
                         car.description, featuresJson],
                        (err) => {
                            if (err) console.error(`Error inserting ${car.brand} ${car.model}:`, err.message);
                            else console.log(`Inserted: ${car.brand} ${car.model}`);
                        }
                    );
                }
            }
        );
    });

    setTimeout(() => {
        console.log('Seeding completed. You can safely Ctrl+C.');
        process.exit(0);
    }, 3000);
}

seed();
