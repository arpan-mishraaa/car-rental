import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const UserDashboard = () => {
    const [cars, setCars] = useState([]);
    const [filteredCars, setFilteredCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filters
    const [sortOrder, setSortOrder] = useState('asc'); // asc or desc
    const [cityFilter, setCityFilter] = useState('');
    const [cities, setCities] = useState([]);

    // Modal
    const [selectedCar, setSelectedCar] = useState(null);
    const [pickupDate, setPickupDate] = useState('');
    const [dropoffDate, setDropoffDate] = useState('');
    const [bookError, setBookError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        fetchCars();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [cars, sortOrder, cityFilter]);

    const fetchCars = async () => {
        try {
            const { data } = await api.get('/cars');
            setCars(data);

            const uniqueCities = [...new Set(data.map(car => car.location_city))];
            setCities(uniqueCities);

            setLoading(false);
        } catch (err) {
            setError('Failed to load cars');
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let result = [...cars];

        if (cityFilter) {
            result = result.filter(car => car.location_city === cityFilter);
        }

        result.sort((a, b) => {
            if (sortOrder === 'asc') return parseFloat(a.price_per_hour) - parseFloat(b.price_per_hour);
            return parseFloat(b.price_per_hour) - parseFloat(a.price_per_hour);
        });

        setFilteredCars(result);
    };

    const toggleSort = () => {
        setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    };

    const calculateTotalPrice = () => {
        if (!pickupDate || !dropoffDate || !selectedCar) return 0;

        const start = new Date(pickupDate);
        const end = new Date(dropoffDate);
        const diffHours = Math.ceil((end - start) / (1000 * 60 * 60));

        return diffHours > 0 ? diffHours * selectedCar.price_per_hour : 0;
    };

    const handleBookNow = (car) => {
        setSelectedCar(car);
        setPickupDate('');
        setDropoffDate('');
        setBookError('');
    };

    const handleProceedToPay = () => {
        setBookError('');
        if (!pickupDate || !dropoffDate) {
            return setBookError('Please select both pickup and drop-off dates');
        }

        const start = new Date(pickupDate);
        const end = new Date(dropoffDate);

        if (start >= end) {
            return setBookError('Drop-off date must be after pickup date');
        }

        // Check if dates are in past
        if (start < new Date()) {
            return setBookError('Pickup date cannot be in the past');
        }

        const totalPrice = calculateTotalPrice();

        // Store booking details in session and navigate to payment
        const bookingDetails = {
            car_id: selectedCar.id,
            model_name: selectedCar.model_name,
            pickup_time: pickupDate,
            dropoff_time: dropoffDate,
            total_price: totalPrice
        };

        sessionStorage.setItem('pendingOrder', JSON.stringify(bookingDetails));
        navigate('/payment');
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h2>Available Cars</h2>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <select
                        className="form-input"
                        style={{ width: 'auto' }}
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                    >
                        <option value="">All Locations</option>
                        {cities.map(city => (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>

                    <button className="btn btn-outline" onClick={toggleSort}>
                        Sort by Price: {sortOrder === 'asc' ? 'Low to High' : 'High to Low'}
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {filteredCars.length === 0 ? (
                    <p>No cars available matching your criteria.</p>
                ) : (
                    filteredCars.map(car => (
                        <div key={car.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius)', textAlign: 'center', fontSize: '3rem', marginBottom: '1rem' }}>
                                🚘
                            </div>
                            <h3 style={{ marginBottom: '0.5rem' }}>{car.model_name}</h3>
                            <p style={{ color: 'var(--primary-dark)', fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
                                ₹{car.price_per_hour} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>/ hr</span>
                            </p>

                            <div style={{ marginBottom: '1.5rem', flex: 1 }}>
                                <p>📍 {car.location_city}</p>
                                <p>🏢 {car.vendor_name}</p>
                                <p style={{ fontSize: '0.9rem' }}>{car.vendor_address}</p>
                            </div>

                            <button className="btn btn-primary" onClick={() => handleBookNow(car)} style={{ width: '100%' }}>
                                Book Now
                            </button>
                        </div>
                    ))
                )}
            </div>

            {/* Booking Modal */}
            {selectedCar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={() => setSelectedCar(null)}>&times;</button>
                        <h3 style={{ marginBottom: '1.5rem' }}>Book {selectedCar.model_name}</h3>

                        {bookError && <div style={{ color: 'red', marginBottom: '1rem' }}>{bookError}</div>}

                        <div className="form-group">
                            <label className="form-label">Pickup Date & Time</label>
                            <input
                                type="datetime-local"
                                className="form-input"
                                value={pickupDate}
                                onChange={(e) => setPickupDate(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Drop-off Date & Time</label>
                            <input
                                type="datetime-local"
                                className="form-input"
                                value={dropoffDate}
                                onChange={(e) => setDropoffDate(e.target.value)}
                            />
                        </div>

                        {pickupDate && dropoffDate && calculateTotalPrice() > 0 && (
                            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}>
                                <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span>Price per hour:</span>
                                    <strong>₹{selectedCar.price_per_hour}</strong>
                                </p>
                                <p style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                                    <span>Total Estimated Price:</span>
                                    <strong style={{ color: 'var(--primary-dark)', fontSize: '1.2rem' }}>₹{calculateTotalPrice().toFixed(2)}</strong>
                                </p>
                            </div>
                        )}

                        <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleProceedToPay}>
                            Proceed to Pay
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;
