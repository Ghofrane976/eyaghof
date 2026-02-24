import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { listAssociations, listBeneficiaires, createDonation, listMesDons } from '../controllers/donneurController.js';

const router = express.Router();

router.get('/associations', verifyToken, listAssociations);
router.get('/associations/:id/beneficiaires', verifyToken, listBeneficiaires);
router.post('/donations', verifyToken, createDonation);
router.get('/mine', verifyToken, listMesDons);
export default router;