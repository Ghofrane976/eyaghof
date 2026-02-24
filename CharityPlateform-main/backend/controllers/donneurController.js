import db from '../config/db.js';

// 🔹 Liste toutes les associations (donneur uniquement)
export const listAssociations = async (req, res) => {
  if (req.user.role !== 'donneur')
    return res.status(403).json({ message: 'Accès refusé' });

  try {
    const [associations] = await db.execute(
      `SELECT * FROM associations WHERE blocked = 0`
    );

    res.json(associations);
  } catch (err) {
    console.error('[listAssociations] erreur', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
// 🔹 Voir tous les bénéficiaires d’une association (donneur uniquement)
export const listBeneficiaires = async (req, res) => {
  if (req.user.role !== 'donneur')
    return res.status(403).json({ message: 'Accès refusé' });

  const assocId = req.params.id;

  try {
    const [beneficiaires] = await db.execute(
      `SELECT * FROM beneficiaires WHERE association_id = ?`,
      [assocId]
    );

    res.json(beneficiaires);
  } catch (err) {
    console.error('[listBeneficiaires] erreur', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const createDonation = async (req, res) => {
  const { beneficiaire_id, montant, numero_bancaire } = req.body;
  const donneur_id = req.user.id;

  if (!beneficiaire_id || !montant || !numero_bancaire) {
    return res.status(400).json({ message: 'Tous les champs sont requis' });
  }

  try {
    // Vérifier le bénéficiaire et son montant restant
    const [benef] = await db.execute(
      `SELECT nom, prenom, montant_restant FROM beneficiaires WHERE id = ?`,
      [beneficiaire_id]
    );

    if (benef.length === 0)
      return res.status(404).json({ message: 'Bénéficiaire introuvable' });

    if (benef[0].montant_restant <= 0)
      return res.status(400).json({ message: 'Montant déjà collecté' });

    // Calculer le montant effectif à donner
    const montantDonEffectif = Math.min(montant, benef[0].montant_restant);

    // Insérer le don
    await db.execute(
      `INSERT INTO donations (donneur_id, beneficiaire_id, montant, numero_bancaire)
       VALUES (?, ?, ?, ?)`,
      [donneur_id, beneficiaire_id, montantDonEffectif, numero_bancaire]
    );

    // Mettre à jour le montant restant
    const nouveauMontantRestant = benef[0].montant_restant - montantDonEffectif;
    await db.execute(
      `UPDATE beneficiaires SET montant_restant = ? WHERE id = ?`,
      [nouveauMontantRestant, beneficiaire_id]
    );

    // 🔹 Créer notification pour le bénéficiaire
    const notifMessage = `Vous avez reçu un don de ${montantDonEffectif} € ! Montant restant à collecter : ${nouveauMontantRestant} €`;
    await db.execute(
      `INSERT INTO notification_beneficiaire
       (beneficiaire_id, type, message, is_read, created_at)
       VALUES (?, ?, ?, 0, NOW())`,
      [beneficiaire_id, 'nouveau_don', notifMessage]
    );

    res.status(201).json({
      message: 'Don créé avec succès et notification envoyée au bénéficiaire',
      montant_restant: nouveauMontantRestant
    });

  } catch (err) {
    console.error('[createDonation] erreur:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
export const listMesDons = async (req, res) => {
  const donneur_id = req.user.id; // l'utilisateur connecté est le donneur
  try {
    const [rows] = await db.execute(
      `SELECT 
         d.*, 
         b.nom AS beneficiaire_nom, 
         b.prenom AS beneficiaire_prenom, 
         b.montant_restant
       FROM donations d
       JOIN beneficiaires b ON d.beneficiaire_id = b.id
       WHERE d.donneur_id = ?
       ORDER BY d.created_at DESC`,
      [donneur_id]
    );

    res.json(rows);
  } catch (err) {
    console.error('[listMesDons] erreur:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};