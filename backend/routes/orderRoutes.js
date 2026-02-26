import express from 'express';
import { protect, vendorOnly, userOnly } from '../middleware/authMiddleware.js';
import { createOrder, getUserOrders, getVendorOrders, cancelOrder } from '../controllers/orderController.js';

const router = express.Router();

// User routes
router.route('/')
    .post(protect, userOnly, createOrder)
    .get(protect, userOnly, getUserOrders);

router.put('/:id/cancel', protect, userOnly, cancelOrder);

// Vendor routes
router.get('/vendor', protect, vendorOnly, getVendorOrders);

export default router;
