import db from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

/* ===========================
   🔹 Login Bénéficiaire
=========================== */
export const loginBeneficiaire = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email et mot de passe requis" });

    const [rows] = await db.query('SELECT * FROM beneficiaires WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(404).json({ message: "Utilisateur non trouvé" });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Mot de passe incorrect" });

    const token = jwt.sign(
      { id: user.id, role: 'beneficiaire', email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({
      message: "Connexion réussie",
      token,
      role: 'beneficiaire',
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone
      }
    });

  } catch (err) {
    console.error('Erreur login bénéficiaire', err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

/* ===========================
   🔹 Profile Bénéficiaire
=========================== */
export const getBeneficiaireProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nom, prenom, email, telephone, adresse, description FROM beneficiaires WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "Utilisateur introuvable" });

    res.json(rows[0]);

  } catch (err) {
    console.error('Erreur /profile', err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
// Liste notifications
export const getNotifications = async (req, res) => {
  const beneficiaire_id = req.user.id;
  try {
    const [rows] = await db.execute(
      'SELECT * FROM notification_beneficiaire WHERE beneficiaire_id = ? ORDER BY created_at DESC',
      [beneficiaire_id]
    );
    res.json(rows);
  } catch (err) {
    console.error('[getNotifications] erreur:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Marquer comme lue
export const markAsRead = async (req, res) => {
  const beneficiaire_id = req.user.id;
  const notifId = req.params.id;
  try {
    await db.execute(
      'UPDATE notification_beneficiaire SET is_read = 1 WHERE id = ? AND beneficiaire_id = ?',
      [notifId, beneficiaire_id]
    );
    res.json({ message: 'Notification marquée comme lue' });
  } catch (err) {
    console.error('[markAsRead] erreur:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
