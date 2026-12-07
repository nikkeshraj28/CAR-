const API_URL = 'http://localhost:3000/api';

// ===== TOAST SYSTEM =====
const toast = {
    show(message, type = 'info', duration = 3500) {
        const container = document.getElementById('toastContainer');
        const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info', warning: 'fa-triangle-exclamation' };
        const el = document.createElement('div');
        el.className = `toast ${type}`;
        el.innerHTML = `
            <div class="toast-icon"><i class="fa-solid ${icons[type]}"></i></div>
            <span>${message}</span>
        `;
        container.appendChild(el);
        setTimeout(() => {
            el.classList.add('removing');
            setTimeout(() => el.remove(), 300);
        }, duration);
    }
};

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

// ===== PLACEHOLDER IMAGE =====
const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80';

function imgError(el) {
    el.onerror = null;
    el.src = PLACEHOLDER_IMG;
}

// ===== APP =====
const app = {
    state: {
        token: localStorage.getItem('token') || null,
        user: JSON.parse(localStorage.getItem('user')) || null,
        cars: [],
        filteredCars: [],
        activeTypeFilter: 'all',
        currentCarToBook: null,
        currentQuickView: null,
        currentFeature: null,
    },

    // ===== LIFECYCLE =====
    init() {
        window.setTimeout(() => document.getElementById('driveIntro')?.classList.add('intro-complete'), 2600);
        this.updateNav();
        this.navigate('home');
        this.setupScrollReveal();
        this.setupNavbarScroll();

        if (this.state.token) {
            if (this.state.user?.role === 'ADMIN') this.loadAdminData();
            else this.loadCustomerBookings();
        }

        // Close modals on overlay click
        document.getElementById('quickViewOverlay').addEventListener('click', (e) => {
            if (e.target === document.getElementById('quickViewOverlay')) this.closeQuickView();
        });
        document.getElementById('bookingModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('bookingModal')) this.closeBookingModal();
        });
        document.getElementById('featureDetailsModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('featureDetailsModal')) this.closeFeatureDetails();
        });
    },

    setupScrollReveal() {
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    },

    setupNavbarScroll() {
        window.addEventListener('scroll', () => {
            const nav = document.getElementById('mainNavbar');
            nav?.classList.toggle('scrolled', window.scrollY > 40);
        });
    },

    // ===== NAVIGATION =====
    navigate(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-links > a').forEach(a => a.classList.remove('active'));

        let resolvedId = viewId;

        if (viewId === 'dashboard' && this.state.user?.role === 'ADMIN') {
            resolvedId = 'admin';
            this.loadAdminData();
        } else if (viewId === 'dashboard') {
            this.loadCustomerBookings();
        }

        if (viewId === 'cars') {
            this.fetchCars();
        }

        const view = document.getElementById(`view-${resolvedId}`);
        if (view) view.classList.add('active');

        // Highlight active nav
        const navMap = { home: 'navHome', cars: 'navCars' };
        const activeNav = document.getElementById(navMap[viewId]);
        if (activeNav) activeNav.classList.add('active');

        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Re-observe reveal elements on new views
        setTimeout(() => this.setupScrollReveal(), 100);
    },

    updateNav() {
        const authNav = document.getElementById('authNavLinks');
        const userNav = document.getElementById('userNavLinks');
        if (this.state.token) {
            authNav.style.display = 'none';
            userNav.style.display = 'flex';
        } else {
            authNav.style.display = 'flex';
            userNav.style.display = 'none';
        }
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.state.token = null;
        this.state.user = null;
        this.updateNav();
        this.navigate('home');
        toast.show('You have been logged out.', 'info');
    },

    openFeatureDetails(feature) {
        const details = {
            compare: {
                eyebrow: 'Smart renting', title: 'Compare every detail',
                body: 'Open any car listing to see all the specifications that matter before you book.',
                points: ['Model year and category', 'Fuel type, gearbox, and seats', 'Price per day and total cost'], action: 'Browse Fleet'
            },
            verified: {
                eyebrow: 'Your safety first', title: 'Verified fleet',
                body: 'Every vehicle in our fleet is inspected, insured, and fully documented for your peace of mind.',
                points: ['Regular maintenance and inspection', 'Comprehensive insurance cover', 'GPS tracked for safety'], action: 'See Fleet'
            },
            prices: {
                eyebrow: 'No surprises', title: 'Transparent pricing',
                body: 'Your total is calculated instantly. Days × price per day — no hidden charges, no surprises.',
                points: ['Clear price per day on every card', 'Instant total calculation on booking', 'No hidden fees'], action: 'Compare prices'
            },
            booking: {
                eyebrow: 'Seamless booking', title: 'Book in 60 seconds',
                body: 'Select your car, choose your pickup and return dates, and confirm. It\'s that simple.',
                points: ['View Details → Book Now flow', 'Dates auto-validate for conflicts', 'Instant booking confirmation'], action: 'Book Now'
            },
            models: {
                eyebrow: 'Explore the range', title: 'Premium models',
                body: 'Choose from top global and Indian brands across sedans, SUVs, MPVs, and luxury categories.',
                points: ['BMW, Mercedes-Benz, Audi', 'Toyota, Hyundai, Kia, Mahindra', 'Sedan, SUV, MPV, and Luxury filters'], action: 'Explore Models'
            },
            decisions: {
                eyebrow: 'Your shortlist', title: 'Made for real decisions',
                body: 'LuxeDrive keeps the path from first look to confirmed booking short, focused, and satisfying.',
                points: ['Search by brand or model name', 'Sort by price or alphabetically', 'View full specs before booking'], action: 'Start Browsing'
            }
        }[feature];
        if (!details) return;
        this.state.currentFeature = feature;
        document.getElementById('featureDetailsEyebrow').textContent = details.eyebrow;
        document.getElementById('featureDetailsTitle').textContent = details.title;
        document.getElementById('featureDetailsBody').textContent = details.body;
        document.getElementById('featureDetailsList').innerHTML = details.points.map(point => `<div><i class="fa-solid fa-circle-check"></i><span>${point}</span></div>`).join('');
        document.getElementById('featureDetailsAction').innerHTML = `<i class="fa-solid fa-arrow-right"></i> ${details.action}`;
        document.getElementById('featureDetailsModal').classList.add('open');
        document.body.style.overflow = 'hidden';
    },

    closeFeatureDetails() {
        document.getElementById('featureDetailsModal').classList.remove('open');
        document.body.style.overflow = '';
        this.state.currentFeature = null;
    },

    handleFeatureAction() {
        this.closeFeatureDetails();
        this.navigate('cars');
    },

    // ===== API =====
    async apiCall(endpoint, options = {}) {
        const headers = { 'Content-Type': 'application/json' };
        if (this.state.token) headers['Authorization'] = `Bearer ${this.state.token}`;
        try {
            const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'API Error');
            return data;
        } catch (err) { throw err; }
    },

    // ===== AUTH =====
    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const errorEl = document.getElementById('loginError');

        try {
            const data = await this.apiCall('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
            this.state.token = data.token;
            this.state.user = data.user;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            errorEl.textContent = '';
            document.getElementById('loginForm').reset();
            this.updateNav();
            toast.show(`Welcome back, ${data.user.name}!`, 'success');
            this.navigate('dashboard');
        } catch (err) {
            errorEl.textContent = err.message;
            toast.show('Login failed. Check your credentials.', 'error');
        }
    },

    async handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const phone = document.getElementById('regPhone').value;
        const password = document.getElementById('regPassword').value;
        const errorEl = document.getElementById('regError');

        try {
            await this.apiCall('/register', { method: 'POST', body: JSON.stringify({ name, email, phone, password, role: 'CUSTOMER' }) });
            errorEl.textContent = '';
            toast.show('Account created! Please login.', 'success');
            this.navigate('login');
        } catch (err) {
            errorEl.textContent = err.message;
            toast.show('Registration failed.', 'error');
        }
    },

    // ===== CARS =====
    async fetchCars() {
        this.showSkeletons();
        try {
            const cars = await this.apiCall('/cars');
            this.state.cars = cars;
            this.state.filteredCars = [...cars];
            this.applyFiltersAndRender();
        } catch (err) {
            console.error('Failed to load cars:', err);
            const container = document.getElementById('carsContainer');
            container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:80px 20px; color:var(--text-muted);">
                <i class="fa-solid fa-triangle-exclamation" style="font-size:3rem;display:block;margin-bottom:16px;color:#F87171;"></i>
                Failed to load cars. Make sure the server is running.
            </div>`;
            toast.show('Failed to load cars. Is the server running?', 'error');
        }
    },

    showSkeletons() {
        const container = document.getElementById('carsContainer');
        container.innerHTML = Array(6).fill(`
            <div class="skeleton-card">
                <div class="skeleton-media"></div>
                <div class="skeleton-body">
                    <div class="skeleton-line"></div>
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line xshort"></div>
                </div>
            </div>
        `).join('');
        document.getElementById('carsCount').textContent = '';
    },

    setTypeFilter(type, chipEl) {
        this.state.activeTypeFilter = type;
        document.querySelectorAll('#typeChips .chip').forEach(c => c.classList.remove('active'));
        chipEl.classList.add('active');
        this.applyFiltersAndRender();
    },

    filterCars() {
        this.applyFiltersAndRender();
    },

    applyFiltersAndRender() {
        const query = (document.getElementById('searchBrand')?.value || '').toLowerCase();
        const type = this.state.activeTypeFilter;
        const sort = document.getElementById('sortSelect')?.value || 'default';

        let filtered = this.state.cars.filter(car => {
            const matchesQuery = car.brand.toLowerCase().includes(query) || car.model.toLowerCase().includes(query);
            let matchesType = true;
            if (type !== 'all') {
                if (type === 'Luxury') {
                    matchesType = car.car_type.toLowerCase().includes('luxury');
                } else if (type === 'SUV') {
                    matchesType = car.car_type.toLowerCase().includes('suv');
                } else if (type === 'MPV') {
                    matchesType = car.car_type.toLowerCase().includes('mpv');
                } else {
                    matchesType = car.car_type.toLowerCase().includes(type.toLowerCase());
                }
            }
            return matchesQuery && matchesType;
        });

        const priceKey = 'price_per_day';
        if (sort === 'price_asc') filtered.sort((a, b) => a[priceKey] - b[priceKey]);
        else if (sort === 'price_desc') filtered.sort((a, b) => b[priceKey] - a[priceKey]);
        else if (sort === 'name_asc') filtered.sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`));

        this.state.filteredCars = filtered;
        this.renderCars(filtered);
    },

    renderCars(cars) {
        const container = document.getElementById('carsContainer');
        const countEl = document.getElementById('carsCount');

        countEl.innerHTML = `Showing <span>${cars.length}</span> vehicle${cars.length !== 1 ? 's' : ''}`;

        if (cars.length === 0) {
            container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:80px 20px; color:var(--text-muted);">
                <i class="fa-solid fa-car-burst" style="font-size:3rem;display:block;margin-bottom:16px;color:var(--border-hover);"></i>
                No cars match your filters. <a href="#" onclick="app.setTypeFilter('all', document.querySelector('.chip[data-type=all]'))" style="color:var(--accent)">Clear filters</a>
            </div>`;
            return;
        }

        container.innerHTML = cars.map(car => `
            <div class="car-card reveal" id="car-card-${car.car_id}">
                <div class="car-card-media" onclick="app.openCarDetail(${car.car_id})">
                    <img 
                        src="${car.image}" 
                        alt="${car.brand} ${car.model}" 
                        class="car-img" 
                        loading="lazy" 
                        onerror="imgError(this)"
                    >
                    <div class="car-card-badge">${car.car_type}</div>
                    <div class="car-avail-badge ${car.availability ? 'avail-yes' : 'avail-no'}">
                        <i class="fa-solid fa-circle" style="font-size:0.5rem;"></i>
                        ${car.availability ? 'Available' : 'Booked'}
                    </div>
                    <button class="quick-view-btn" onclick="event.stopPropagation(); app.openCarDetail(${car.car_id})">
                        <i class="fa-solid fa-expand"></i> View Details
                    </button>
                </div>
                <div class="car-info">
                    <div class="car-title">${car.brand} ${car.model} <span style="font-size:0.8rem;color:var(--text-muted);font-weight:400;">${car.year}</span></div>
                    <div class="car-specs">
                        <span><i class="fa-solid fa-gas-pump"></i> ${car.fuel_type}</span>
                        <span><i class="fa-solid fa-gear"></i> ${car.transmission}</span>
                        <span><i class="fa-solid fa-user-group"></i> ${car.seats} seats</span>
                    </div>
                    <div class="car-price">₹${Number(car.price_per_day).toLocaleString('en-IN')}<span class="per-day">/day</span></div>
                    <div style="display:flex;gap:8px;">
                        <button class="btn-outline" style="flex:1;padding:9px;" onclick="app.openCarDetail(${car.car_id})">
                            <i class="fa-solid fa-eye"></i> View Details
                        </button>
                        ${car.availability
                ? `<button class="btn-primary" style="flex:1;padding:9px;" onclick="app.openBookingModal(${car.car_id})"><i class="fa-solid fa-calendar-check"></i> Book Now</button>`
                : `<button class="btn-outline" style="flex:1;padding:9px;opacity:0.5;cursor:not-allowed;" disabled><i class="fa-solid fa-ban"></i> Booked</button>`
            }
                    </div>
                </div>
            </div>
        `).join('');

        // Re-observe new elements for scroll reveal
        setTimeout(() => this.setupScrollReveal(), 50);
    },

    // ===== CAR DETAIL VIEW =====
    async openCarDetail(carId) {
        // First try from state, fallback to API
        let car = this.state.cars.find(c => c.car_id === carId);
        if (!car) {
            try {
                car = await this.apiCall(`/cars/${carId}`);
                // Add to state if not present
                if (!this.state.cars.find(c => c.car_id === carId)) {
                    this.state.cars.push(car);
                }
            } catch (err) {
                toast.show('Could not load car details.', 'error');
                return;
            }
        }

        const features = Array.isArray(car.features) ? car.features : [];
        const featureIcons = {
            'Air Conditioning': 'fa-wind',
            'Bluetooth': 'fa-bluetooth',
            'Touchscreen Display': 'fa-tablet-screen-button',
            'Rear Camera': 'fa-video',
            'Parking Sensors': 'fa-circle-dot',
            'GPS Navigation': 'fa-location-dot',
            'GPS': 'fa-location-dot',
            'Cruise Control': 'fa-gauge-high',
            'Adaptive Cruise Control': 'fa-gauge-high',
            'USB Charging': 'fa-plug',
            'Sunroof': 'fa-sun',
            'Panoramic Sunroof': 'fa-sun',
            'Leather Seats': 'fa-couch',
            'Nappa Leather Seats': 'fa-couch',
            'Ventilated Seats': 'fa-couch',
            'Ventilated Front Seats': 'fa-couch',
            'Captain Seats': 'fa-couch',
            'Head-Up Display': 'fa-display',
            'ADAS': 'fa-shield-halved',
            'ADAS Level 2': 'fa-shield-halved',
            'ADAS Safety Suite': 'fa-shield-halved',
            'Wireless Charging': 'fa-bolt',
            'Ambient Lighting': 'fa-lightbulb',
            '360° Parking Sensors': 'fa-circle-dot',
            'Third Row Seating': 'fa-users',
            'Rear AC Vents': 'fa-snowflake',
            '4x4 Drive': 'fa-mountain-sun',
            'Hill Descent Control': 'fa-mountain',
        };

        const getIcon = (f) => featureIcons[f] || 'fa-circle-check';

        const container = document.getElementById('carDetailContainer');
        container.innerHTML = `
            <div class="car-detail-wrapper">
                <!-- Back button -->
                <button class="car-detail-back" onclick="app.navigate('cars')">
                    <i class="fa-solid fa-arrow-left"></i> Back to Fleet
                </button>

                <div class="car-detail-hero">
                    <!-- Large image -->
                    <div class="car-detail-image-wrap">
                        <img 
                            src="${car.image}" 
                            alt="${car.brand} ${car.model}" 
                            class="car-detail-img"
                            onerror="imgError(this)"
                        >
                        <div class="car-detail-img-overlay">
                            <div class="car-avail-badge-lg ${car.availability ? 'avail-yes' : 'avail-no'}">
                                <i class="fa-solid fa-circle" style="font-size:0.6rem;"></i>
                                ${car.availability ? 'Available for Booking' : 'Currently Booked'}
                            </div>
                        </div>
                    </div>

                    <!-- Main info -->
                    <div class="car-detail-info">
                        <div class="section-label">${car.car_type}</div>
                        <h1 class="car-detail-title">${car.brand} ${car.model}</h1>
                        <div class="car-detail-subtitle">${car.year} · ${car.color || 'N/A'}</div>

                        <div class="car-detail-price">
                            <span class="price-amount">₹${Number(car.price_per_day).toLocaleString('en-IN')}</span>
                            <span class="price-unit">/ day</span>
                        </div>

                        <div class="car-detail-specs-grid">
                            <div class="car-detail-spec">
                                <div class="spec-icon"><i class="fa-solid fa-gas-pump"></i></div>
                                <div>
                                    <div class="spec-label">Fuel Type</div>
                                    <div class="spec-val">${car.fuel_type}</div>
                                </div>
                            </div>
                            <div class="car-detail-spec">
                                <div class="spec-icon"><i class="fa-solid fa-gear"></i></div>
                                <div>
                                    <div class="spec-label">Transmission</div>
                                    <div class="spec-val">${car.transmission}</div>
                                </div>
                            </div>
                            <div class="car-detail-spec">
                                <div class="spec-icon"><i class="fa-solid fa-user-group"></i></div>
                                <div>
                                    <div class="spec-label">Seating</div>
                                    <div class="spec-val">${car.seats} Persons</div>
                                </div>
                            </div>
                            <div class="car-detail-spec">
                                <div class="spec-icon"><i class="fa-solid fa-palette"></i></div>
                                <div>
                                    <div class="spec-label">Color</div>
                                    <div class="spec-val">${car.color || 'N/A'}</div>
                                </div>
                            </div>
                            <div class="car-detail-spec">
                                <div class="spec-icon"><i class="fa-solid fa-id-card"></i></div>
                                <div>
                                    <div class="spec-label">Registration</div>
                                    <div class="spec-val">${car.registration || 'N/A'}</div>
                                </div>
                            </div>
                            <div class="car-detail-spec">
                                <div class="spec-icon"><i class="fa-solid fa-calendar"></i></div>
                                <div>
                                    <div class="spec-label">Model Year</div>
                                    <div class="spec-val">${car.year}</div>
                                </div>
                            </div>
                        </div>

                        <div style="display:flex;gap:12px;margin-top:28px;">
                            ${car.availability
                ? `<button class="btn-primary btn-large" style="flex:1;" onclick="app.openBookingModal(${car.car_id})">
                                       <i class="fa-solid fa-calendar-check"></i> Book Now
                                   </button>`
                : `<button class="btn-outline btn-large" style="flex:1;opacity:0.5;cursor:not-allowed;" disabled>
                                       <i class="fa-solid fa-ban"></i> Currently Unavailable
                                   </button>`
            }
                            <button class="btn-outline btn-large" onclick="app.openQuickView(${car.car_id})">
                                <i class="fa-solid fa-expand"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Description + Features -->
                <div class="car-detail-body">
                    ${car.description ? `
                    <div class="car-detail-section">
                        <h3 class="car-detail-section-title"><i class="fa-solid fa-circle-info"></i> About This Car</h3>
                        <p class="car-detail-description">${car.description}</p>
                    </div>` : ''}

                    ${features.length > 0 ? `
                    <div class="car-detail-section">
                        <h3 class="car-detail-section-title"><i class="fa-solid fa-star"></i> Features & Amenities</h3>
                        <div class="car-detail-features-grid">
                            ${features.map(f => `
                                <div class="car-detail-feature">
                                    <div class="feature-icon-sm"><i class="fa-solid ${getIcon(f)}"></i></div>
                                    <span>${f}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>` : ''}

                    <!-- Full specs table -->
                    <div class="car-detail-section">
                        <h3 class="car-detail-section-title"><i class="fa-solid fa-list"></i> Complete Specifications</h3>
                        <div class="car-specs-table">
                            <div class="specs-row"><span>Brand</span><strong>${car.brand}</strong></div>
                            <div class="specs-row"><span>Model</span><strong>${car.model}</strong></div>
                            <div class="specs-row"><span>Year</span><strong>${car.year}</strong></div>
                            <div class="specs-row"><span>Category</span><strong>${car.car_type}</strong></div>
                            <div class="specs-row"><span>Fuel Type</span><strong>${car.fuel_type}</strong></div>
                            <div class="specs-row"><span>Transmission</span><strong>${car.transmission}</strong></div>
                            <div class="specs-row"><span>Seating Capacity</span><strong>${car.seats} Persons</strong></div>
                            <div class="specs-row"><span>Color</span><strong>${car.color || 'N/A'}</strong></div>
                            <div class="specs-row"><span>Registration</span><strong>${car.registration || 'N/A'}</strong></div>
                            <div class="specs-row"><span>Price Per Day</span><strong style="color:var(--accent)">₹${Number(car.price_per_day).toLocaleString('en-IN')}</strong></div>
                            <div class="specs-row"><span>Availability</span><strong style="color:${car.availability ? '#34D399' : '#F87171'}">${car.availability ? 'Available' : 'Booked'}</strong></div>
                        </div>
                    </div>

                </div>
            </div>
        `;

        this.navigate('car-detail');
    },

    // ===== QUICK VIEW MODAL =====
    openQuickView(carId) {
        const car = this.state.cars.find(c => c.car_id === carId);
        if (!car) return;
        this.state.currentQuickView = car;

        const mediaEl = document.getElementById('qvMedia');
        const infoEl = document.getElementById('qvInfo');

        mediaEl.innerHTML = `<img src="${car.image}" alt="${car.brand} ${car.model}" class="qv-img" onerror="imgError(this)">`;

        // Render info
        const features = Array.isArray(car.features) ? car.features : [];
        const featuresHTML = features.map(f => `<span class="qv-feature-tag">${f}</span>`).join('');
        infoEl.innerHTML = `
            <div class="qv-category"><i class="fa-solid fa-tag"></i> ${car.car_type}</div>
            <div class="qv-title">${car.brand} ${car.model} (${car.year})</div>
            <div class="qv-price">₹${Number(car.price_per_day).toLocaleString('en-IN')} <small>/ day</small></div>

            <div class="qv-specs-grid">
                <div class="qv-spec">
                    <div class="qv-spec-label"><i class="fa-solid fa-gas-pump"></i> Fuel</div>
                    <div class="qv-spec-val">${car.fuel_type}</div>
                </div>
                <div class="qv-spec">
                    <div class="qv-spec-label"><i class="fa-solid fa-gear"></i> Gearbox</div>
                    <div class="qv-spec-val">${car.transmission}</div>
                </div>
                <div class="qv-spec">
                    <div class="qv-spec-label"><i class="fa-solid fa-user-group"></i> Seating</div>
                    <div class="qv-spec-val">${car.seats} Persons</div>
                </div>
                <div class="qv-spec">
                    <div class="qv-spec-label"><i class="fa-solid fa-circle-check"></i> Status</div>
                    <div class="qv-spec-val" style="color:${car.availability ? 'var(--accent)' : '#F87171'}">${car.availability ? 'Available' : 'Booked'}</div>
                </div>
                <div class="qv-spec">
                    <div class="qv-spec-label"><i class="fa-solid fa-palette"></i> Color</div>
                    <div class="qv-spec-val">${car.color || 'N/A'}</div>
                </div>
                <div class="qv-spec">
                    <div class="qv-spec-label"><i class="fa-solid fa-id-card"></i> Registration</div>
                    <div class="qv-spec-val">${car.registration || 'N/A'}</div>
                </div>
            </div>

            ${featuresHTML ? `
            <div class="qv-features-title">Key Features</div>
            <div class="qv-features">${featuresHTML}</div>` : ''}

            <div class="qv-actions">
                <button class="btn-outline" style="flex:1" onclick="app.closeQuickView(); app.openCarDetail(${car.car_id})"><i class="fa-solid fa-eye"></i> Full Details</button>
                ${car.availability
                ? `<button class="btn-primary" style="flex:1" onclick="app.closeQuickView(); app.openBookingModal(${car.car_id})"><i class="fa-solid fa-calendar-check"></i> Book Now</button>`
                : `<button class="btn-outline" style="flex:1;opacity:0.5;" disabled>Unavailable</button>`
            }
            </div>
        `;

        document.getElementById('quickViewOverlay').classList.add('open');
        document.body.style.overflow = 'hidden';
    },

    closeQuickView() {
        document.getElementById('quickViewOverlay').classList.remove('open');
        document.body.style.overflow = '';
        this.state.currentQuickView = null;
    },

    // ===== BOOKING MODAL =====
    openBookingModal(carId) {
        if (!this.state.token) {
            toast.show('Please login to book a car.', 'warning');
            this.navigate('login');
            return;
        }
        const car = this.state.cars.find(c => c.car_id === carId);
        if (!car) return;
        this.state.currentCarToBook = car;

        document.getElementById('bookingCarDetails').innerHTML = `
            <div class="booking-car-summary">
                <img src="${car.image}" alt="${car.brand}" onerror="imgError(this)">
                <div>
                    <strong>${car.brand} ${car.model} (${car.year})</strong>
                    <p>${car.car_type} · ${car.fuel_type} · ${car.seats} seats</p>
                    <p class="booking-price-tag">₹${Number(car.price_per_day).toLocaleString('en-IN')} per day</p>
                </div>
            </div>
        `;

        // Set min date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('rentalDate').min = today;
        document.getElementById('returnDate').min = today;
        document.getElementById('rentalDate').value = '';
        document.getElementById('returnDate').value = '';
        document.getElementById('summaryDays').textContent = '0';
        document.getElementById('summaryAmount').textContent = '₹0';
        document.getElementById('summaryPricePerDay').textContent = `₹${Number(car.price_per_day).toLocaleString('en-IN')}`;
        document.getElementById('bookingError').textContent = '';

        document.getElementById('bookingModal').style.display = 'block';
        document.body.style.overflow = 'hidden';
    },

    closeBookingModal() {
        document.getElementById('bookingModal').style.display = 'none';
        document.body.style.overflow = '';
        document.getElementById('bookingForm').reset();
        document.getElementById('summaryDays').textContent = '0';
        document.getElementById('summaryAmount').textContent = '₹0';
        document.getElementById('bookingError').textContent = '';
        this.state.currentCarToBook = null;
    },

    calculateTotal() {
        const start = document.getElementById('rentalDate').value;
        const end = document.getElementById('returnDate').value;
        if (!start || !end || !this.state.currentCarToBook) return;

        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

        if (diffDays > 0) {
            const total = diffDays * this.state.currentCarToBook.price_per_day;
            document.getElementById('summaryDays').textContent = diffDays;
            document.getElementById('summaryAmount').textContent = `₹${total.toLocaleString('en-IN')}`;
        } else {
            document.getElementById('summaryDays').textContent = '0';
            document.getElementById('summaryAmount').textContent = '₹0';
        }
    },

    async submitBooking(e) {
        e.preventDefault();
        const rentalDate = document.getElementById('rentalDate').value;
        const returnDate = document.getElementById('returnDate').value;
        const totalDays = parseInt(document.getElementById('summaryDays').textContent);
        const totalAmountStr = document.getElementById('summaryAmount').textContent.replace(/[₹,]/g, '');
        const totalAmount = parseFloat(totalAmountStr);
        const errorEl = document.getElementById('bookingError');
        const btn = document.getElementById('btnConfirmBooking');

        if (totalDays <= 0) { errorEl.textContent = 'Please select valid dates. Return date must be after pickup date.'; return; }

        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing…';

        try {
            await this.apiCall('/bookings', {
                method: 'POST',
                body: JSON.stringify({
                    car_id: this.state.currentCarToBook.car_id,
                    rental_date: rentalDate,
                    return_date: returnDate,
                    total_days: totalDays,
                    total_amount: totalAmount
                })
            });

            // Mark car as unavailable in local state
            const carInState = this.state.cars.find(c => c.car_id === this.state.currentCarToBook.car_id);
            if (carInState) carInState.availability = false;

            this.closeBookingModal();
            toast.show(`Booking confirmed for ${this.state.currentCarToBook.brand} ${this.state.currentCarToBook.model}!`, 'success', 4000);
            this.navigate('dashboard');
        } catch (err) {
            errorEl.textContent = err.message;
            toast.show('Booking failed. Please try again.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Confirm Booking';
        }
    },

    // ===== CUSTOMER DASHBOARD =====
    async loadCustomerBookings() {
        const user = this.state.user;
        if (user) {
            document.getElementById('customerName').textContent = user.name;
        }
        try {
            const bookings = await this.apiCall('/bookings');
            const tbody = document.getElementById('customerBookingsBody');
            if (!bookings.length) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:40px;">No bookings yet. <a href="#" onclick="app.navigate('cars')" style="color:var(--accent)">Browse the fleet →</a></td></tr>`;
                return;
            }
            tbody.innerHTML = bookings.map(b => `
                <tr>
                    <td>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${b.image}" alt="${b.brand}" style="width:48px;height:36px;object-fit:cover;border-radius:6px;" onerror="imgError(this)">
                            <strong>${b.brand} ${b.model}</strong>
                        </div>
                    </td>
                    <td>${b.rental_date}</td>
                    <td>${b.return_date}</td>
                    <td>${b.total_days}</td>
                    <td>₹${parseFloat(b.total_amount).toLocaleString('en-IN')}</td>
                    <td><span class="status-badge status-${b.booking_status}">${b.booking_status}</span></td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load bookings', err);
        }
    },

    // ===== ADMIN DASHBOARD =====
    switchAdminTab(tab, btn) {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const panel = document.getElementById(`adminTab-${tab}`);
        if (panel) panel.classList.add('active');

        if (tab === 'fleet') this.loadAdminFleet();
    },

    async loadAdminData() {
        try {
            const stats = await this.apiCall('/stats');
            document.getElementById('statTotalCars').textContent = stats.totalCars;
            document.getElementById('statAvailableCars').textContent = stats.availableCars;
            document.getElementById('statCustomers').textContent = stats.totalCustomers;
            document.getElementById('statRevenue').textContent = `₹${parseFloat(stats.totalRevenue || 0).toLocaleString('en-IN')}`;

            const bookings = await this.apiCall('/bookings');
            const tbody = document.getElementById('adminBookingsBody');
            if (!bookings.length) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:30px;">No bookings yet.</td></tr>`;
                return;
            }
            tbody.innerHTML = bookings.map(b => `
                <tr>
                    <td>#${b.booking_id}</td>
                    <td>${b.customer_name}</td>
                    <td>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <img src="${b.image}" alt="${b.brand}" style="width:40px;height:30px;object-fit:cover;border-radius:4px;" onerror="imgError(this)">
                            ${b.brand} ${b.model}
                        </div>
                    </td>
                    <td>${b.rental_date} → ${b.return_date}</td>
                    <td>₹${parseFloat(b.total_amount).toLocaleString('en-IN')}</td>
                    <td><span class="status-badge status-${b.booking_status}">${b.booking_status}</span></td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                        ${b.booking_status === 'PENDING'
                    ? `<button onclick="app.updateBookingStatus(${b.booking_id},'APPROVED')" class="btn-primary" style="padding:5px 10px;font-size:0.78rem;">Approve</button>
                               <button onclick="app.updateBookingStatus(${b.booking_id},'REJECTED')" class="btn-ghost" style="padding:5px 10px;font-size:0.78rem;color:#F87171;border-color:#F87171;">Reject</button>`
                    : b.booking_status === 'APPROVED'
                        ? `<button onclick="app.updateBookingStatus(${b.booking_id},'COMPLETED')" class="btn-ghost" style="padding:5px 10px;font-size:0.78rem;color:#34D399;border-color:#34D399;">Mark Returned</button>`
                        : '—'}
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load admin data', err);
        }
    },

    async loadAdminFleet() {
        try {
            const cars = await this.apiCall('/cars');
            this.state.cars = cars;
            const tbody = document.getElementById('adminFleetBody');
            if (!cars.length) {
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:30px;">No cars in fleet.</td></tr>`;
                return;
            }
            tbody.innerHTML = cars.map(car => `
                <tr>
                    <td>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${car.image}" alt="${car.brand}" style="width:56px;height:40px;object-fit:cover;border-radius:8px;" onerror="imgError(this)">
                            <div>
                                <strong>${car.brand} ${car.model}</strong>
                                <div style="font-size:0.78rem;color:var(--text-muted);">${car.year} · ${car.color || 'N/A'}</div>
                            </div>
                        </div>
                    </td>
                    <td>${car.car_type}</td>
                    <td>₹${Number(car.price_per_day).toLocaleString('en-IN')}/day</td>
                    <td><span class="status-badge ${car.availability ? 'status-APPROVED' : 'status-REJECTED'}">${car.availability ? 'Available' : 'Booked'}</span></td>
                    <td>
                        <div style="display:flex;gap:6px;">
                            <button onclick="app.editCar(${car.car_id})" class="btn-ghost" style="padding:5px 10px;font-size:0.78rem;"><i class="fa-solid fa-pen"></i> Edit</button>
                            <button onclick="app.deleteCar(${car.car_id}, '${car.brand} ${car.model}')" class="btn-ghost" style="padding:5px 10px;font-size:0.78rem;color:#F87171;border-color:#F87171;"><i class="fa-solid fa-trash"></i> Delete</button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load fleet', err);
            toast.show('Failed to load fleet.', 'error');
        }
    },

    async updateBookingStatus(id, status) {
        try {
            await this.apiCall(`/bookings/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) });
            toast.show(`Booking #${id} marked as ${status}.`, 'success');
            this.loadAdminData();
        } catch (err) {
            toast.show('Error updating booking: ' + err.message, 'error');
        }
    },

    // ===== ADMIN CAR CRUD =====
    async handleSaveCar() {
        const editId = document.getElementById('editCarId').value;
        const featuresRaw = document.getElementById('carFeatures').value;
        const features = featuresRaw.split(',').map(f => f.trim()).filter(Boolean);

        const carData = {
            brand: document.getElementById('carBrand').value.trim(),
            model: document.getElementById('carModel').value.trim(),
            year: parseInt(document.getElementById('carYear').value),
            car_type: document.getElementById('carType').value,
            fuel_type: document.getElementById('carFuel').value,
            transmission: document.getElementById('carTrans').value,
            seats: parseInt(document.getElementById('carSeats').value),
            price_per_day: parseFloat(document.getElementById('carPrice').value),
            image: document.getElementById('carImage').value.trim(),
            color: document.getElementById('carColor').value.trim(),
            registration: document.getElementById('carRegistration').value.trim(),
            description: document.getElementById('carDescription').value.trim(),
            features,
        };

        // Validate
        if (!carData.brand || !carData.model || !carData.year || !carData.price_per_day || !carData.image) {
            toast.show('Please fill in all required fields.', 'warning');
            return;
        }

        if (editId) {
            // Update existing
            carData.availability = parseInt(document.getElementById('carAvailability').value) === 1;
            try {
                await this.apiCall(`/cars/${editId}`, { method: 'PUT', body: JSON.stringify(carData) });
                toast.show(`${carData.brand} ${carData.model} updated successfully!`, 'success');
                this.cancelEditCar();
                this.loadAdminFleet();
                this.loadAdminData();
            } catch (err) {
                toast.show('Error updating car: ' + err.message, 'error');
            }
        } else {
            // Add new
            try {
                await this.apiCall('/cars', { method: 'POST', body: JSON.stringify(carData) });
                toast.show(`${carData.brand} ${carData.model} added successfully!`, 'success');
                this.resetCarForm();
                this.loadAdminData();
                // Switch to fleet tab to see the new car
                const fleetTab = document.querySelector('.admin-tab:nth-child(2)');
                if (fleetTab) this.switchAdminTab('fleet', fleetTab);
            } catch (err) {
                toast.show('Error adding car: ' + err.message, 'error');
            }
        }
    },

    editCar(carId) {
        const car = this.state.cars.find(c => c.car_id === carId);
        if (!car) return;

        // Switch to Add/Edit tab
        const addTab = document.querySelectorAll('.admin-tab')[2];
        if (addTab) this.switchAdminTab('addCar', addTab);

        // Populate form
        document.getElementById('editCarId').value = car.car_id;
        document.getElementById('carBrand').value = car.brand;
        document.getElementById('carModel').value = car.model;
        document.getElementById('carYear').value = car.year;
        document.getElementById('carType').value = car.car_type;
        document.getElementById('carFuel').value = car.fuel_type;
        document.getElementById('carTrans').value = car.transmission;
        document.getElementById('carSeats').value = car.seats;
        document.getElementById('carPrice').value = car.price_per_day;
        document.getElementById('carColor').value = car.color || '';
        document.getElementById('carRegistration').value = car.registration || '';
        document.getElementById('carImage').value = car.image;
        document.getElementById('carDescription').value = car.description || '';
        const features = Array.isArray(car.features) ? car.features : [];
        document.getElementById('carFeatures').value = features.join(', ');
        document.getElementById('carAvailability').value = car.availability ? '1' : '0';

        // Update UI
        document.getElementById('carFormTitle').textContent = `Edit Car — ${car.brand} ${car.model}`;
        document.getElementById('carFormIcon').className = 'fa-solid fa-floppy-disk';
        document.getElementById('carFormBtnText').textContent = 'Save Changes';
        document.getElementById('editAvailabilityGroup').style.display = 'flex';
        document.getElementById('cancelEditBtn').style.display = 'inline-flex';

        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    cancelEditCar() {
        this.resetCarForm();
    },

    resetCarForm() {
        document.getElementById('editCarId').value = '';
        document.getElementById('carBrand').value = '';
        document.getElementById('carModel').value = '';
        document.getElementById('carYear').value = '';
        document.getElementById('carType').value = 'Sedan';
        document.getElementById('carFuel').value = 'Petrol';
        document.getElementById('carTrans').value = 'Automatic';
        document.getElementById('carSeats').value = '';
        document.getElementById('carPrice').value = '';
        document.getElementById('carColor').value = '';
        document.getElementById('carRegistration').value = '';
        document.getElementById('carImage').value = '';
        document.getElementById('carDescription').value = '';
        document.getElementById('carFeatures').value = '';
        document.getElementById('carFormTitle').textContent = 'Add New Car';
        document.getElementById('carFormIcon').className = 'fa-solid fa-plus';
        document.getElementById('carFormBtnText').textContent = 'Add Car';
        document.getElementById('editAvailabilityGroup').style.display = 'none';
        document.getElementById('cancelEditBtn').style.display = 'none';
    },

    async deleteCar(carId, carName) {
        if (!confirm(`Are you sure you want to delete "${carName}"? This cannot be undone.`)) return;
        try {
            await this.apiCall(`/cars/${carId}`, { method: 'DELETE' });
            toast.show(`${carName} deleted successfully.`, 'success');
            this.loadAdminFleet();
            this.loadAdminData();
        } catch (err) {
            toast.show('Error deleting car: ' + err.message, 'error');
        }
    },
};

window.addEventListener('DOMContentLoaded', () => app.init());
