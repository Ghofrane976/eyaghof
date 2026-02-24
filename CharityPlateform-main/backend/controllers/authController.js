import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

/* ===========================
   🔹 Register Donneur
=========================== */
export const registerDonneur = async (req, res) => {
  try {
    const { nom, email, mot_de_passe } = req.body;
    if (!nom || !email || !mot_de_passe)
      return res.status(400).json({ message: 'Tous les champs sont requis' });

    const [rows] = await db.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (rows.length > 0)
      return res.status(400).json({ message: 'Email déjà utilisé' });

    const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

    await db.query(
      'INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES (?, ?, ?, ?)',
      [nom, email, hashedPassword, 'donneur']
    );

    res.status(201).json({ message: 'Compte donneur créé avec succès' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/* ===========================
   🔹 Login Utilisateur
=========================== */
export const loginUser = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;
    if (!email || !mot_de_passe)
      return res.status(400).json({ message: 'Tous les champs sont requis' });

    const [rows] = await db.query('SELECT * FROM utilisateurs WHERE email = ?', [email]);
    if (rows.length === 0)
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' });

    const user = rows[0];

    const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!isMatch)
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: { id: user.id, nom: user.nom, email: user.email, role: user.role }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
export const setPassword = async (req, res) => {
  try {
    const { token, mot_de_passe } = req.body;

    const [users] = await db.execute(
      `SELECT id FROM utilisateurs WHERE reset_token = ? AND reset_token_expiration > NOW()`,
      [token]
    );

    if (users.length === 0) return res.status(400).json({ message: "Token invalide ou expiré" });

    const hashed = await bcrypt.hash(mot_de_passe, 12);

    await db.execute(
      `UPDATE utilisateurs
       SET mot_de_passe = ?, reset_token = NULL, reset_token_expiration = NULL
       WHERE id = ?`,
      [hashed, users[0].id]
    );

    res.json({ message: "Mot de passe défini avec succès" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};