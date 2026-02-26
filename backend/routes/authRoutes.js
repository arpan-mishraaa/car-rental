import express from 'express';
import { registerUser, registerVendor, login, verifyMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register/user', registerUser);
router.post('/register/vendor', registerVendor);
router.post('/login', login);
router.get('/me', protect, verifyMe);

export default router;
