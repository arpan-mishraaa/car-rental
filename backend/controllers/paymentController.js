import pool from '../config/db.js';

export const processPayment = async (req, res) => {
    const { order_id, amount, status } = req.body;
    // status from frontend is 'SUCCESS' or 'FAILED'

    try {
        // Generate a transaction number
        const transaction_number = 'SPAY_' + Date.now().toString() + '_' + Math.floor(Math.random() * 1000);

        // 1. Insert into transaction_logs schema: id, order_id, status, amount, unq_payment_no, created_at
        await pool.query(
            'INSERT INTO transaction_logs (order_id, status, amount, unq_payment_no) VALUES (?, ?, ?, ?)',
            [order_id || null, status, amount, transaction_number]
        );

        if (status === 'SUCCESS' && order_id) {
            // 2. Update order is_active to 1
            await pool.query('UPDATE orders SET is_active = 1 WHERE id = ?', [order_id]);

            // 3. Mark car as unavailable
            const [orderRows] = await pool.query('SELECT car_id FROM orders WHERE id = ?', [order_id]);
            if (orderRows.length > 0) {
                await pool.query('UPDATE cars SET is_available = 0 WHERE id = ?', [orderRows[0].car_id]);
            }
        } else if (status === 'FAILED' && order_id) {
            await pool.query('UPDATE orders SET is_active = 0 WHERE id = ?', [order_id]);
        }

        res.status(200).json({
            message: status === 'SUCCESS' ? 'Payment successful' : 'Payment failed',
            transaction_number
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
