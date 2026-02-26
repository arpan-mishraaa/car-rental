import express from 'express';
import { protect, vendorOnly } from '../middleware/authMiddleware.js';
import { addCar, getCars, getVendorCars, toggleActive } from '../controllers/carController.js';

const router = express.Router();

router.route('/')
    .get(getCars)
    .post(protect, vendorOnly, addCar);

router.get('/vendor', protect, vendorOnly, getVendorCars);

router.put('/:id/toggle-active', protect, vendorOnly, toggleActive);

export default router;
