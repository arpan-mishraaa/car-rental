import bcrypt from 'bcrypt';
import pool from '../config/db.js';
import { generateToken } from '../utils/jwt.js';

// User Registration
export const registerUser = async (req, res) => {
    const { name, email, phone, dl_number, dob, password } = req.body;

    try {
        const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await pool.query(
            'INSERT INTO users (name, email, phone_no, dl_no, dob, password) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, phone, dl_number, dob, hashedPassword]
        );

        res.status(201).json({
            id: result.insertId,
            name,
            email,
            role: 'user',
            token: generateToken(result.insertId, 'user')
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Vendor Registration
export const registerVendor = async (req, res) => {
    const { name, email, phone, office_address, password } = req.body;

    try {
        const [existing] = await pool.query('SELECT * FROM vendors WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ message: 'Vendor already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await pool.query(
            'INSERT INTO vendors (name, email, phone_no, office_address, password) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, office_address, hashedPassword]
        );

        res.status(201).json({
            id: result.insertId,
            name,
            email,
            role: 'vendor',
            token: generateToken(result.insertId, 'vendor')
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Login (Common for User and Vendor based on role passed or checked)
export const login = async (req, res) => {
    const { email, password, role } = req.body; // role: 'user' or 'vendor'

    try {
        let user;
        let table = role === 'vendor' ? 'vendors' : 'users';

        const [rows] = await pool.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
        if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

        user = rows[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: role,
            token: generateToken(user.id, role)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Verify User Token
export const verifyMe = async (req, res) => {
    // protect middleware maps req.user
    if (req.user) {
        res.json({ ...req.user, valid: true });
    } else {
        res.status(401).json({ message: 'Not authorized' });
    }
};
