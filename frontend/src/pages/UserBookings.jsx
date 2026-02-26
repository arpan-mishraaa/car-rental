import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

const UserBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await api.get('/orders');
            setBookings(data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch bookings', err);
            setLoading(false);
        }
    };

    const handleCancel = async (orderId, startDate) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;

        try {
            setMessage({ text: 'Processing cancellation...', type: 'info' });
            const { data } = await api.put(`/orders/${orderId}/cancel`);
            setMessage({ text: data.message, type: 'success' });
            fetchBookings(); // Refresh the list
        } catch (err) {
            setMessage({ text: err.response?.data?.message || 'Failed to cancel', type: 'error' });
        }
    };

    if (loading) return <div>Loading your bookings...</div>;

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <h2 style={{ marginBottom: '2rem' }}>My Bookings</h2>

            <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                <strong>Cancellation Policy:</strong> You can get a <strong>full refund (100%)</strong> if you cancel the day before your booking start date. Cancellations made <strong>on or after</strong> the booking start date will be subject to a <strong>10% deduction (90% refund)</strong>.
            </div>

            {message.text && (
                <div style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius)',
                    marginBottom: '2rem',
                    backgroundColor: message.type === 'error' ? '#fee2e2' : (message.type === 'success' ? '#dcfce7' : '#e0f2fe'),
                    color: message.type === 'error' ? '#991b1b' : (message.type === 'success' ? '#166534' : '#075985')
                }}>
                    {message.text}
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {bookings.length === 0 ? (
                    <p>You have no bookings yet.</p>
                ) : (
                    bookings.map(book => (
                        <div key={book.id} className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ flex: '1 1 300px' }}>
                                <h3 style={{ marginBottom: '0.5rem' }}>{book.model_name}</h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>📍 Vendor: {book.vendor_name}</p>
                                <p style={{ marginTop: '0.5rem' }}>
                                    <strong>From:</strong> {new Date(book.pickup_time).toLocaleString()} <br />
                                    <strong>To:</strong> {new Date(book.dropoff_time).toLocaleString()}
                                </p>
                            </div>

                            <div style={{ textAlign: 'right', flex: '1 1 150px' }}>
                                <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>
                                    ₹{book.total_price}
                                </p>
                                <span style={{
                                    display: 'inline-block',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '999px',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    marginBottom: '1rem',
                                    backgroundColor: book.status === 'CONFIRMED' ? '#dcfce7' : (book.status.includes('REFUND') || book.status === 'CANCELLED' ? '#fee2e2' : '#fef3c7'),
                                    color: book.status === 'CONFIRMED' ? '#166534' : (book.status.includes('REFUND') || book.status === 'CANCELLED' ? '#991b1b' : '#b45309')
                                }}>
                                    {book.status}
                                </span>

                                {book.status === 'CONFIRMED' && (
                                    <div>
                                        <button
                                            className="btn btn-outline"
                                            style={{ borderColor: 'red', color: 'red', padding: '0.5rem 1rem' }}
                                            onClick={() => handleCancel(book.id, book.pickup_time)}
                                        >
                                            Cancel Booking
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default UserBookings;
