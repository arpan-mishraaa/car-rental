import express from 'express';
import { protect, userOnly } from '../middleware/authMiddleware.js';
import { processPayment } from '../controllers/paymentController.js';

const router = express.Router();

router.post('/', protect, userOnly, processPayment);

export default router;
