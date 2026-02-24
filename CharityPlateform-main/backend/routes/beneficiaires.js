import express from 'express';
import { getNotifications, markAsRead } from '../controllers/beneficiaireController.js';
import { verifyBeneficiaireToken } from '../middleware/authBeneficiaire.js'; // ✅ corrigé

const router = express.Router();

// Obtenir toutes les notifications
router.get('/notifications', verifyBeneficiaireToken, getNotifications);

// Marquer notification comme lue
router.put('/notifications/:id/read', verifyBeneficiaireToken, markAsRead);

export default router;