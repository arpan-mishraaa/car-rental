import pool from '../config/db.js';

// Create a new order (Booking)
export const createOrder = async (req, res) => {
    const { car_id, pickup_time, dropoff_time, total_price } = req.body;
    const user_id = req.user.id;

    if (!car_id || !pickup_time || !dropoff_time) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        // Check if car is available
        const [carRow] = await pool.query('SELECT is_available, vendor_id FROM cars WHERE id = ?', [car_id]);
        if (carRow.length === 0) return res.status(404).json({ message: 'Car not found' });
        if (!carRow[0].is_available) return res.status(400).json({ message: 'Car is currently unavailable' });

        // Check for conflicting bookings
        const [conflicts] = await pool.query(`
            SELECT * FROM orders 
            WHERE car_id = ? 
            AND is_active = 1
            AND (
                (start_datetime <= ? AND end_datetime >= ?) OR
                (start_datetime <= ? AND end_datetime >= ?) OR
                (start_datetime >= ? AND end_datetime <= ?)
            )
        `, [
            car_id,
            pickup_time, pickup_time,
            dropoff_time, dropoff_time,
            pickup_time, dropoff_time
        ]);

        if (conflicts.length > 0) {
            return res.status(400).json({ message: 'Car is already booked for the selected dates' });
        }

        // Create Order with is_active = 0 initially (PENDING)
        const [result] = await pool.query(
            'INSERT INTO orders (user_id, car_id, start_datetime, end_datetime, is_active) VALUES (?, ?, ?, ?, ?)',
            [user_id, car_id, pickup_time, dropoff_time, 0]
        );

        res.status(201).json({
            id: result.insertId,
            user_id,
            car_id,
            pickup_time,
            dropoff_time,
            is_active: 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get User's Orders
export const getUserOrders = async (req, res) => {
    const user_id = req.user.id;
    try {
        const [orders] = await pool.query(`
            SELECT o.*, c.model_name, v.name as vendor_name,
                   COALESCE(tl.amount, 0) as total_price,
                   CASE 
                     WHEN tl.status = 'SUCCESS' THEN 'CONFIRMED'
                     WHEN tl.status = 'FAILED' THEN 'CANCELLED'
                     WHEN tl.status = 'REFUNDED' THEN 'REFUNDED'
                     WHEN tl.status = 'PARTIAL_REFUND' THEN 'PARTIAL REFUND'
                     ELSE 'PENDING'
                   END as status,
                   o.start_datetime as pickup_time,
                   o.end_datetime as dropoff_time
            FROM orders o
            JOIN cars c ON o.car_id = c.id
            JOIN vendors v ON c.vendor_id = v.id
            LEFT JOIN transaction_logs tl ON tl.order_id = o.id
            WHERE o.user_id = ?
            ORDER BY o.created_at DESC
        `, [user_id]);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Vendor's Order History (Booking for their cars)
export const getVendorOrders = async (req, res) => {
    const vendor_id = req.user.id;
    try {
        const [orders] = await pool.query(`
            SELECT o.*, c.model_name, u.name as user_name, u.phone_no as user_phone, u.dl_no as dl_number,
                   COALESCE(tl.amount, 0) as total_price,
                   CASE 
                     WHEN tl.status = 'SUCCESS' THEN 'CONFIRMED'
                     WHEN tl.status = 'FAILED' THEN 'CANCELLED'
                     WHEN tl.status = 'REFUNDED' THEN 'REFUNDED'
                     WHEN tl.status = 'PARTIAL_REFUND' THEN 'PARTIAL REFUND'
                     ELSE 'PENDING'
                   END as status,
                   o.start_datetime as pickup_time,
                   o.end_datetime as dropoff_time
            FROM orders o
            JOIN cars c ON o.car_id = c.id
            JOIN users u ON o.user_id = u.id
            LEFT JOIN transaction_logs tl ON tl.order_id = o.id
            WHERE c.vendor_id = ?
            ORDER BY o.created_at DESC
        `, [vendor_id]);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Cancel Order (User only)
export const cancelOrder = async (req, res) => {
    const order_id = req.params.id;
    const user_id = req.user.id;

    try {
        const [orderRows] = await pool.query('SELECT o.*, tl.amount FROM orders o LEFT JOIN transaction_logs tl ON tl.order_id = o.id WHERE o.id = ? AND o.user_id = ?', [order_id, user_id]);

        if (orderRows.length === 0) return res.status(404).json({ message: 'Order not found' });

        const order = orderRows[0];
        if (order.is_active === 0) {
            return res.status(400).json({ message: 'Order is already cancelled or pending' });
        }

        const startDateTime = new Date(order.start_datetime);
        const now = new Date();

        // Disable order
        await pool.query('UPDATE orders SET is_active = 0 WHERE id = ?', [order_id]);
        // Release car
        await pool.query('UPDATE cars SET is_available = 1 WHERE id = ?', [order.car_id]);

        // Calculate refund
        // If current date (without time) is < start datetime (without time) => 100% refund
        const startDay = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate());
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        let refundPercentage = 100;
        let newStatus = 'REFUNDED';

        if (today >= startDay) {
            refundPercentage = 90; // 10% deduction
            newStatus = 'PARTIAL_REFUND';
        }

        const refundAmount = (parseFloat(order.amount || 0) * (refundPercentage / 100)).toFixed(2);

        // Log the refund transaction
        const transaction_number = 'RFND_' + Date.now().toString() + '_' + Math.floor(Math.random() * 1000);
        await pool.query(
            'INSERT INTO transaction_logs (order_id, status, amount, unq_payment_no) VALUES (?, ?, ?, ?)',
            [order_id, newStatus, refundAmount, transaction_number]
        );

        // Update original transaction status if needed, but adding a new log is better for history.
        // We will update the latest transaction status for GET queries:
        await pool.query('UPDATE transaction_logs SET status = ? WHERE order_id = ? AND status = "SUCCESS"', [newStatus, order_id]);

        res.json({ message: `Order cancelled. You will receive a ${refundPercentage}% refund of ₹${refundAmount}.` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
