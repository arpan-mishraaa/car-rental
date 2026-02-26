import pool from '../config/db.js';

// Add a new car (Vendor only)
export const addCar = async (req, res) => {
    const { model_name, location_city, price_per_hour } = req.body;
    const vendor_id = req.user.id; // from auth middleware

    try {
        const [result] = await pool.query(
            'INSERT INTO cars (vendor_id, model_name, location_city, price_per_hour, is_available, is_active) VALUES (?, ?, ?, ?, ?, ?)',
            [vendor_id, model_name, location_city, price_per_hour, 1, 1]
        );

        res.status(201).json({ id: result.insertId, vendor_id, model_name, location_city, price_per_hour, is_available: 1, is_active: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all cars (Public or User)
export const getCars = async (req, res) => {
    try {
        const [cars] = await pool.query(`
            SELECT c.*, v.name as vendor_name, v.office_address as vendor_address
            FROM cars c
            JOIN vendors v ON c.vendor_id = v.id
            WHERE c.is_available = 1 AND c.is_active = 1
        `);
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get vendor's cars (Vendor only)
export const getVendorCars = async (req, res) => {
    const vendor_id = req.user.id;
    try {
        const [cars] = await pool.query('SELECT * FROM cars WHERE vendor_id = ? ORDER BY created_at DESC', [vendor_id]);
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Toggle car active status (Vendor only)
export const toggleActive = async (req, res) => {
    const vendor_id = req.user.id;
    const car_id = req.params.id;
    const { is_active } = req.body;

    try {
        const [carRow] = await pool.query('SELECT vendor_id FROM cars WHERE id = ?', [car_id]);

        if (carRow.length === 0) return res.status(404).json({ message: 'Car not found' });
        if (String(carRow[0].vendor_id) !== String(vendor_id)) return res.status(403).json({ message: 'Not authorized' });

        await pool.query('UPDATE cars SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, car_id]);

        res.json({ message: 'Car status updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
