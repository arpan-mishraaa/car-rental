import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

const VendorDashboard = () => {
    const [cars, setCars] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        model_name: '',
        location_city: '',
        price_per_hour: ''
    });

    const [addMessage, setAddMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [carsRes, bookingsRes] = await Promise.all([
                api.get('/cars/vendor'),
                api.get('/orders/vendor')
            ]);

            setCars(carsRes.data);
            setBookings(bookingsRes.data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch dashboard data', err);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddCar = async (e) => {
        e.preventDefault();
        setAddMessage({ type: '', text: '' });

        try {
            const { data } = await api.post('/cars', formData);
            setCars([data, ...cars]);
            setFormData({ model_name: '', location_city: '', price_per_hour: '' });
            setAddMessage({ type: 'success', text: 'Car added successfully!' });

            setTimeout(() => setAddMessage({ type: '', text: '' }), 3000);
        } catch (err) {
            setAddMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add car' });
        }
    };

    const handleToggleActive = async (carId, currentStatus) => {
        try {
            await api.put(`/cars/${carId}/toggle-active`, { is_active: !currentStatus });
            setCars(cars.map(c => c.id === carId ? { ...c, is_active: !currentStatus ? 1 : 0 } : c));
        } catch (err) {
            console.error('Failed to toggle car status', err);
        }
    };

    // Calculations
    const totalEarnings = bookings
        .filter(b => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
        .reduce((acc, curr) => acc + parseFloat(curr.total_price), 0);

    const activeBookings = bookings.filter(b => b.status === 'CONFIRMED').length;
    const completedBookings = bookings.filter(b => b.status === 'COMPLETED').length;

    if (loading) return <div>Loading vendor data...</div>;

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <h2 style={{ marginBottom: '2rem' }}>Vendor Dashboard</h2>

            {/* Summary Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Total Earnings</p>
                    <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary-dark)' }}>₹{totalEarnings.toFixed(2)}</p>
                </div>
                <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Active Bookings</p>
                    <p style={{ fontSize: '2rem', fontWeight: 700 }}>{activeBookings}</p>
                </div>
                <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Completed Bookings</p>
                    <p style={{ fontSize: '2rem', fontWeight: 700 }}>{completedBookings}</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>

                {/* Add Car Section */}
                <div className="card" style={{ flex: '1 1 350px', alignSelf: 'start' }}>
                    <h3 style={{ marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>Add New Car</h3>

                    {addMessage.text && (
                        <div style={{ color: addMessage.type === 'error' ? 'red' : 'green', marginBottom: '1rem' }}>
                            {addMessage.text}
                        </div>
                    )}

                    <form onSubmit={handleAddCar}>
                        <div className="form-group">
                            <label className="form-label">Car Model Name</label>
                            <input type="text" name="model_name" className="form-input" required value={formData.model_name} onChange={handleInputChange} placeholder="e.g. Toyota Innova Crysta" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Location (City)</label>
                            <input type="text" name="location_city" className="form-input" required value={formData.location_city} onChange={handleInputChange} placeholder="e.g. Mumbai" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Price Per Hour (₹)</label>
                            <input type="number" step="0.01" name="price_per_hour" className="form-input" required value={formData.price_per_hour} onChange={handleInputChange} placeholder="500.00" />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Car</button>
                    </form>
                </div>

                {/* Existing Cars List */}
                <div className="card" style={{ flex: '2 1 500px' }}>
                    <h3 style={{ marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>Your Listed Cars ({cars.length})</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                        {cars.map(car => (
                            <div key={car.id} style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)' }}>
                                <h4 style={{ marginBottom: '0.5rem' }}>{car.model_name}</h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>📍 {car.location_city}</p>
                                <p style={{ fontWeight: 600, marginTop: '0.5rem', color: 'var(--primary-dark)' }}>₹{car.price_per_hour}/hr</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                                    <p style={{ fontSize: '0.8rem', color: car.is_active ? 'var(--primary-dark)' : 'red' }}>
                                        {car.is_active ? '• Active' : '• Inactive'}
                                    </p>
                                    <button
                                        className="btn btn-outline"
                                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                                        onClick={() => handleToggleActive(car.id, car.is_active)}
                                    >
                                        Toggle
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Bookings Table */}
            <h3 style={{ marginTop: '3rem', marginBottom: '1.5rem' }}>Recent Bookings</h3>
            <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: '1rem' }}>Order ID</th>
                            <th style={{ padding: '1rem' }}>Car Model</th>
                            <th style={{ padding: '1rem' }}>User Context</th>
                            <th style={{ padding: '1rem' }}>Dates</th>
                            <th style={{ padding: '1rem' }}>Total Price</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.length === 0 ? (
                            <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No bookings found</td></tr>
                        ) : (
                            bookings.map(b => (
                                <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem', fontWeight: 500 }}>#{b.id}</td>
                                    <td style={{ padding: '1rem' }}>{b.model_name}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 500 }}>{b.user_name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📞 {b.user_phone}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>DL: {b.dl_number}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ whiteSpace: 'nowrap' }}>Up: {new Date(b.pickup_time).toLocaleDateString()}</div>
                                        <div style={{ whiteSpace: 'nowrap' }}>Out: {new Date(b.dropoff_time).toLocaleDateString()}</div>
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: 600 }}>₹{b.total_price}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            backgroundColor: b.status === 'CONFIRMED' ? 'var(--primary-light)' : (b.status === 'PENDING' ? '#fde68a' : '#fee2e2'),
                                            color: b.status === 'CONFIRMED' ? 'var(--primary-dark)' : (b.status === 'PENDING' ? '#b45309' : '#991b1b')
                                        }}>
                                            {b.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default VendorDashboard;
