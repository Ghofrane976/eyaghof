import express from 'express';
import { registerDonneur, loginUser, setPassword } from '../controllers/authController.js';

const router = express.Router();

// 🔹 Routes publiques
router.post('/register', registerDonneur);
router.post('/login', loginUser);
router.post('/set-password', setPassword);
export default router;
