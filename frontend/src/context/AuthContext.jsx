import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axiosConfig';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyToken = async () => {
            const token = sessionStorage.getItem('token');
            const storedUser = sessionStorage.getItem('user');

            if (token && storedUser) {
                try {
                    const { data } = await api.get('/auth/me');
                    if (data.valid) {
                        setUser(JSON.parse(storedUser));
                    }
                } catch (error) {
                    console.error('Auth verification failed', error);
                    sessionStorage.removeItem('token');
                    sessionStorage.removeItem('user');
                    setUser(null);
                }
            }
            setLoading(false);
        };
        verifyToken();
    }, []);

    const login = async (email, password, role) => {
        const { data } = await api.post('/auth/login', { email, password, role });

        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('user', JSON.stringify(data));

        setUser(data);
        return data;
    };

    const registerUser = async (userData) => {
        const { data } = await api.post('/auth/register/user', userData);
        return data;
    };

    const registerVendor = async (vendorData) => {
        const { data } = await api.post('/auth/register/vendor', vendorData);
        return data;
    };

    const logout = () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        // If there was any localStorage lingering, clear it to force strict session-only behavior
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, registerUser, registerVendor }}>
            {children}
        </AuthContext.Provider>
    );
};
