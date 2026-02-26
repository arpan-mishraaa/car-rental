import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
    return (
        <div style={{ textAlign: 'center', marginTop: '4rem' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '3.5rem', color: 'var(--text-main)', marginBottom: '1rem' }}>
                    Rent Your Dream Car Today
                </h1>
                <p style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto', color: 'var(--text-muted)' }}>
                    Experience the thrill of driving premium cars at affordable rates. Whether you are travelling for business or leisure, DriveLux has the perfect vehicle for you.
                </p>
            </div>

            <div style={{ padding: '2rem 0' }}>
                <div className="car-driving">
                    🚙
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '2rem' }}>
                <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}>
                    Rent a Car
                </Link>
                <Link to="/register" state={{ defaultRole: 'vendor' }} className="btn btn-outline" style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}>
                    List Your Car
                </Link>
            </div>

            <div style={{ marginTop: '5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                <div className="card" style={{ textAlign: 'left' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--primary-dark)' }}>Wide Selection</h3>
                    <p>Choose from an extensive fleet of premium and economy vehicles for every occasion.</p>
                </div>
                <div className="card" style={{ textAlign: 'left' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--primary-dark)' }}>Best Support</h3>
                    <p>Get reliable 24/7 customer support whenever you need help on the road.</p>
                </div>
                <div className="card" style={{ textAlign: 'left' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--primary-dark)' }}>Secure Payments</h3>
                    <p>Pay with ease and confidence using our secure SilanPay integrated checkout system.</p>
                </div>
            </div>
        </div>
    );
};

export default Landing;
