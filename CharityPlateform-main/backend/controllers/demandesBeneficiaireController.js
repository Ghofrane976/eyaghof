import db from '../config/db.js';
import bcrypt from 'bcrypt';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD
  }
});

export const createDemande = async (req, res) => {
  try {
    const {
      nom, prenom, email, telephone, description, association_id,
      cin, date_naissance, adresse, genre, situation_familiale, montant_a_collecter
    } = req.body;

    // Vérifier que l'association existe et n'est pas bloquée
    const [assoc] = await db.query(
      'SELECT * FROM associations WHERE id = ? AND blocked = 0',
      [association_id]
    );
    if (assoc.length === 0) 
      return res.status(404).json({ message: 'Association non trouvée ou bloquée' });

    // Vérifier si le bénéficiaire existe déjà
    const [existing] = await db.query(
      'SELECT * FROM demandes_beneficiaire WHERE cin = ? OR email = ?',
      [cin, email]
    );
    if (existing.length > 0)
      return res.status(400).json({ message: 'Vous avez déjà envoyé une demande' });

    // Créer la demande bénéficiaire
    const [result] = await db.query(
      `INSERT INTO demandes_beneficiaire
      (nom, prenom, email, telephone, description, association_id, cin, date_naissance, adresse, genre, situation_familiale, montant_a_collecter, montant_restant, statut, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW(), NOW())`,
      [nom, prenom, email, telephone, description, association_id, cin, date_naissance, adresse, genre, situation_familiale, montant_a_collecter, montant_a_collecter]
    );

    const demandeId = result.insertId;

    // 🔹 Créer notification pour l'association
    const notifMessage = `Nouvelle demande de bénéficiaire : ${nom} ${prenom}`;
    await db.execute(
      `INSERT INTO notification
      (demande_beneficiaire_id, association_id, type, message, is_read, created_at, reference_type)
      VALUES (?, ?, ?, ?, 0, NOW(), ?)`,
      [demandeId, association_id, 'nouvelle_demande', notifMessage, 'beneficiaire']
    );

    res.status(201).json({
      message: 'Demande envoyée avec succès et notification créée',
      demandeId
    });

  } catch (err) {
    console.error('Erreur createDemande:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
// 🔹 Récupérer toutes les demandes
export const getAllDemandes = async (req, res) => {
  try {
    let query = `
      SELECT d.*, a.nom AS association_nom
      FROM demandes_beneficiaire d
      LEFT JOIN associations a ON d.association_id = a.id
    `;
    const params = [];

    if (req.user.role === 'association') {
      query += ` WHERE d.association_id = ? `;
      params.push(req.user.id);
    }

    query += ` ORDER BY d.created_at DESC`;
    const [rows] = await db.query(query, params);
    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 🔹 Récupérer une demande par ID
export const getDemandeById = async (req, res) => {
  try {
    const demandeId = req.params.id;
    const [rows] = await db.query(
      `SELECT d.*, a.nom AS association_nom
       FROM demandes_beneficiaire d
       LEFT JOIN associations a ON d.association_id = a.id
       WHERE d.id = ?`,
      [demandeId]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Demande introuvable' });

    if (req.user.role === 'association' && rows[0].association_id !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé : demande pour une autre association" });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 🔹 Changer le statut d'une demande
export const updateStatutDemande = async (req, res) => {
  try {
    const demandeId = req.params.id;
    const { statut } = req.body;

    if (req.user.role !== 'association') return res.status(403).json({ message: 'Accès refusé : seulement pour les associations' });
    if (!['accepted', 'rejected'].includes(statut)) return res.status(400).json({ message: "Le statut doit être 'accepted' ou 'rejected'" });

    const [rows] = await db.query(
      'SELECT * FROM demandes_beneficiaire WHERE id = ? AND association_id = ?',
      [demandeId, req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Demande introuvable ou non autorisée' });

    const demande = rows[0];

    // Mettre à jour le statut
    await db.query(
      'UPDATE demandes_beneficiaire SET statut = ?, updated_at = NOW() WHERE id = ?',
      [statut, demandeId]
    );

    // Créer compte bénéficiaire et envoyer mail si accepté
    if (statut === 'accepted') {
      const [exist] = await db.query('SELECT * FROM beneficiaires WHERE email = ?', [demande.email]);
      if (exist.length === 0) {
        const generatedPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(generatedPassword, 10);

        await db.query(
          `INSERT INTO beneficiaires
          (nom, prenom, email, password, telephone, description, cin, date_naissance, adresse, genre, situation_familiale, montant_a_collecter, montant_restant, association_id, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [demande.nom, demande.prenom, demande.email, hashedPassword, demande.telephone, demande.description, demande.cin, demande.date_naissance, demande.adresse, demande.genre, demande.situation_familiale, demande.montant_a_collecter, demande.montant_a_collecter, demande.association_id]
        );

        await transporter.sendMail({
          from: process.env.EMAIL,
          to: demande.email,
          subject: "Demande acceptée ✅",
          text: `Bonjour ${demande.prenom} ${demande.nom},\n\nVotre demande a été acceptée.\nEmail: ${demande.email}\nMot de passe: ${generatedPassword}`
        });
      }
    }

    res.json({ message: `Statut de la demande mis à jour : ${statut} et compte bénéficiaire créé si accepté` });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
