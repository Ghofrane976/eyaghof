import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';

// Routes
import adminRoutes from './routes/admin.js';
import demandesRoutes from './routes/demandes.js';
import associationsRoutes from './routes/associations.js';
import dashboardRoutes from './routes/dashboard.js'; // ← Important
import publicRoutes from './routes/public.js';
import notificationRoutes from './routes/notification.js';
import authRoutes from './routes/auth.js';
import demandesBeneficiaireRoutes from './routes/demandes_beneficiaire.js';
import beneficiaireAuthRoutes from './routes/beneficiaireAuth.js'; // ← Nouveau
import donneurRoutes from './routes/donneur.js';
import userRoutes from './routes/userRoutes.js';
import beneficiaireRoutes from './routes/beneficiaires.js'; // ← nouvelles routes notifications, etc.



dotenv.config();
const app = express();

// Parser JSON & form-data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));

// Dossier uploads
app.use('/upload', express.static(path.join(path.resolve(), 'upload')));


// Routes API
app.use('/admin', adminRoutes);
app.use('/demandes', demandesRoutes);
app.use('/associations', associationsRoutes);
app.use('/association', dashboardRoutes); // ← CETTE LIGNE EST IMPORTANTE
app.use('/public', publicRoutes);
app.use('/api/notification', notificationRoutes);
app.use('/auth', authRoutes);
app.use('/demandes_beneficiaire', demandesBeneficiaireRoutes);
app.use('/beneficiaire', beneficiaireAuthRoutes); // ← Nouveau endpoint pour login bénéficiaire
app.use('/api', donneurRoutes);
app.use('/api/users', userRoutes);
app.use('/beneficiaire', beneficiaireRoutes); // ← nouvelles routes (notifications, etc.)


// Test serveur
app.get('/', (req, res) => {
  res.send('✅ Backend association sécurisé OK');
});

// Lancer serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`));