import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                DriveLux
            </Link>
            <div className="nav-links">
                {!user ? (
                    <>
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/register" className="btn btn-primary">Sign Up</Link>
                    </>
                ) : (
                    <>
                        {user.role === 'user' ? (
                            <>
                                <Link to="/dashboard/user" className="nav-link">Dashboard</Link>
                                <Link to="/bookings/user" className="nav-link">My Bookings</Link>
                            </>
                        ) : (
                            <Link to="/dashboard/vendor" className="nav-link">Vendor Dashboard</Link>
                        )}
                        <span style={{ color: 'var(--text-muted)' }}>Hello, {user.name}</span>
                        <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 1rem' }}>
                            Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
