import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const SilanPay = () => {
    const [orderData, setOrderData] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('TEST');
    const [processing, setProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState(null); // 'SUCCESS', 'FAILED'
    const [transactionInfo, setTransactionInfo] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const data = sessionStorage.getItem('pendingOrder');
        if (data) {
            setOrderData(JSON.parse(data));
        } else {
            navigate('/dashboard/user'); // redirect if no pending order
        }
    }, [navigate]);

    const handlePayment = async (status) => {
        setProcessing(true);
        try {
            // 1. Create Order inside backend orders table
            const orderResponse = await api.post('/orders', {
                car_id: orderData.car_id,
                pickup_time: orderData.pickup_time,
                dropoff_time: orderData.dropoff_time,
                total_price: orderData.total_price
            });

            const orderId = orderResponse.data.id;

            // 2. Process mock payment and update transaction logs
            const paymentResponse = await api.post('/payments', {
                order_id: orderId,
                amount: orderData.total_price,
                status: status,
                payment_method: paymentMethod
            });

            setTransactionInfo(paymentResponse.data);
            setPaymentStatus(status);

            sessionStorage.removeItem('pendingOrder');
        } catch (err) {
            console.error(err);
            setPaymentStatus('FAILED');
        } finally {
            setProcessing(false);
        }
    };

    if (!orderData) return null;

    if (paymentStatus === 'SUCCESS') {
        return (
            <div className="card animate-fade-in" style={{ maxWidth: '500px', margin: '4rem auto', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', color: 'var(--primary-dark)', marginBottom: '1rem' }}>✓</div>
                <h2 style={{ marginBottom: '1rem', color: 'var(--primary-dark)' }}>Payment Successful!</h2>
                <p style={{ marginBottom: '2rem' }}>Your booking for <strong>{orderData.model_name}</strong> is confirmed.</p>

                <div style={{ textAlign: 'left', backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '2rem' }}>
                    <p><strong>Transaction No:</strong> {transactionInfo?.transaction_number}</p>
                    <p><strong>Amount Paid:</strong> ₹{orderData.total_price}</p>
                </div>

                <button className="btn btn-primary" onClick={() => navigate('/dashboard/user')}>
                    Return to Dashboard
                </button>
            </div>
        );
    }

    if (paymentStatus === 'FAILED') {
        return (
            <div className="card animate-fade-in" style={{ maxWidth: '500px', margin: '4rem auto', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', color: 'red', marginBottom: '1rem' }}>✗</div>
                <h2 style={{ marginBottom: '1rem', color: 'red' }}>Payment Failed</h2>
                <p style={{ marginBottom: '2rem' }}>Unfortunately, your payment could not be processed.</p>

                <button className="btn btn-primary" onClick={() => navigate('/dashboard/user')}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="card animate-fade-in" style={{ maxWidth: '500px', margin: '4rem auto', boxShadow: '0 20px 40px -10px rgba(74, 222, 128, 0.2)', backgroundImage: 'linear-gradient(145deg, var(--bg-primary), var(--bg-secondary))', border: '1px solid rgba(74, 222, 128, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                <span style={{ fontSize: '2rem', padding: '0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: '50%' }}>💳</span>
                <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'transparent', backgroundClip: 'text', backgroundImage: 'linear-gradient(90deg, var(--primary-dark), #10b981)' }}>SilanPay</span>
                <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Secure Checkout</span>
            </div>

            <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius)', marginBottom: '2.5rem', boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.04)' }}>
                <h3 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>Order Summary</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Car Model:</span>
                    <strong>{orderData.model_name}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <span>Duration:</span>
                    <span>{new Date(orderData.pickup_time).toLocaleDateString()} - {new Date(orderData.dropoff_time).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary-dark)' }}>
                    <span>Total to Pay:</span>
                    <span>₹{parseFloat(orderData.total_price).toFixed(2)}</span>
                </div>
            </div>

            <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select
                    className="form-input"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                >
                    <option value="UPI">UPI Payment</option>
                    <option value="CARD">Credit / Debit Card</option>
                    <option value="TEST">Test Payment (Dev Mode)</option>
                </select>
            </div>

            {processing ? (
                <div style={{ textAlign: 'center', padding: '1rem' }}>
                    <div className="car-driving">💳</div>
                    <p>Processing Payment...</p>
                </div>
            ) : (
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                    <button
                        className="btn btn-primary"
                        style={{ flex: 1, backgroundColor: 'var(--primary-dark)' }}
                        onClick={() => handlePayment('SUCCESS')}
                    >
                        Accept Payment
                    </button>
                    <button
                        className="btn btn-outline"
                        style={{ flex: 1, borderColor: 'red', color: 'red' }}
                        onClick={() => handlePayment('FAILED')}
                    >
                        Decline
                    </button>
                </div>
            )}
        </div>
    );
};

export default SilanPay;
