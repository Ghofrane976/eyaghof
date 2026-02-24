import express from 'express';
import { verifyToken } from '../middleware/auth.js';

import {
  getAllAssociations,
  getPublicAssociations,
  downloadAssociationDocument,
  getMyBeneficiaires,
  updatePourcentage,
  getMyDonneurs 
} from '../controllers/associationController.js';

const router = express.Router();

/* ================= ADMIN ================= */

router.get('/', verifyToken, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès refusé : Admin uniquement' });
  }
  next();
}, getAllAssociations);

router.get('/download/:id/:doc', verifyToken, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès refusé : Admin uniquement' });
  }
  next();
}, downloadAssociationDocument);

/* ================= PUBLIC ================= */

router.get('/public', getPublicAssociations);

/* ================= ASSOCIATION ================= */

router.get('/beneficiaires', verifyToken, (req, res, next) => {
  if (req.user.role !== 'association') {
    return res.status(403).json({ message: 'Accès refusé : Association uniquement' });
  }
  next();
}, getMyBeneficiaires);

router.put('/beneficiaire/:id/pourcentage', verifyToken, (req, res, next) => {
  if (req.user.role !== 'association') {
    return res.status(403).json({ message: 'Accès refusé : Association uniquement' });
  }
  next();
}, updatePourcentage);
// ✅ Nouvelle route pour les donneurs d'une association
router.get('/donneurs', verifyToken, (req, res, next) => {
  if (req.user.role !== 'association') {
    return res.status(403).json({ message: 'Accès refusé : Association uniquement' });
  }
  next();
}, getMyDonneurs);

export default router;