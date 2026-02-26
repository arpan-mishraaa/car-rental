import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
    const location = useLocation();
    const defaultRole = location.state?.defaultRole || 'user';

    const [role, setRole] = useState(defaultRole);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        dl_number: '',
        dob: '',
        office_address: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { registerUser, registerVendor } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        setRole(defaultRole);
    }, [defaultRole]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validations
        if (formData.password.length < 6) {
            return setError('Password must be at least 6 characters');
        }

        setLoading(true);
        try {
            if (role === 'user') {
                await registerUser({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    dl_number: formData.dl_number,
                    dob: formData.dob,
                    password: formData.password
                });
            } else {
                await registerVendor({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    office_address: formData.office_address,
                    password: formData.password
                });
            }
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '500px', margin: '3rem auto' }} className="card">
            <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Create an Account</h2>

            <p style={{ textAlign: 'center', color: 'var(--primary-dark)', fontWeight: 600, marginBottom: '2rem' }}>
                {role === 'user' ? "You are here to rent a car" : "You are here to list your car for rent"}
            </p>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    className={`btn ${role === 'user' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                    onClick={() => { setRole('user'); setError(''); }}
                    type="button"
                >
                    Register as User
                </button>
                <button
                    className={`btn ${role === 'vendor' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                    onClick={() => { setRole('vendor'); setError(''); }}
                    type="button"
                >
                    Register as Vendor
                </button>
            </div>

            {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" name="name" className="form-input" required value={formData.name} onChange={handleChange} />
                </div>

                <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" name="email" className="form-input" required value={formData.email} onChange={handleChange} />
                </div>

                <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" name="phone" className="form-input" required pattern="[0-9]{10,15}" title="Enter a valid phone number" value={formData.phone} onChange={handleChange} />
                </div>

                {role === 'user' && (
                    <>
                        <div className="form-group">
                            <label className="form-label">Driving License Number</label>
                            <input type="text" name="dl_number" className="form-input" required value={formData.dl_number} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Date of Birth</label>
                            <input type="date" name="dob" className="form-input" required value={formData.dob} onChange={handleChange} />
                        </div>
                    </>
                )}

                {role === 'vendor' && (
                    <div className="form-group">
                        <label className="form-label">Office Address</label>
                        <textarea name="office_address" className="form-input" rows="3" required value={formData.office_address} onChange={handleChange}></textarea>
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label">Password</label>
                    <input type="password" name="password" className="form-input" required minLength="6" value={formData.password} onChange={handleChange} />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                    {loading ? 'Registering...' : 'Sign Up'}
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--primary-dark)', fontWeight: 600 }}>Log in</Link>
            </p>
        </div>
    );
};

export default Register;
