import { Router } from 'express';
import { signup, login, getWallet, adminSignup, sendOtp } from '../controllers/auth';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/send-otp', sendOtp);
router.post('/signup', signup);
router.post('/login', login);
router.post('/admin-signup', adminSignup);
router.get('/wallet', authenticate, getWallet);

export default router;
