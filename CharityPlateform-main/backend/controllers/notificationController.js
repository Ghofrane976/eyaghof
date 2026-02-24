import db from '../config/db.js';

// 🔹 Récupérer toutes les notifications visibles pour l'utilisateur
export const getNotifications = async (req, res) => {
  try {
    let query = `
      SELECT 
        n.id, 
        n.demande_id,
        n.association_id,
        n.type, 
        n.message, 
        n.is_read, 
        n.created_at,
        b.nom AS beneficiaire_nom,
        b.prenom AS beneficiaire_prenom,
        b.montant_a_collecter,
        a.nom AS nom_association
      FROM notification n
      LEFT JOIN demandes_beneficiaire b ON n.demande_id = b.id
      LEFT JOIN associations a ON n.association_id = a.id
    `;

    // 🔹 Filtrage selon rôle
    if (req.user.role === 'avocat') {
      query += ` WHERE n.type IN ('demande_ajoute_avocat', 'statut_avocat', 'beneficiaire_modifie', 'beneficiaire_ajoute_avocat') `;
    } else if (req.user.role === 'association') {
      query += ` WHERE n.association_id = ? `;
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Accès refusé" });
    }

    query += ` ORDER BY n.created_at DESC`;

    const [rows] = req.user.role === 'association'
      ? await db.execute(query, [req.user.id])
      : await db.execute(query);

    res.json(rows);

  } catch (err) {
    console.error('[getNotifications] erreur', err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// 🔹 Marquer notification comme lue
export const markAsRead = async (req, res) => {
  try {
    if (!['admin', 'avocat', 'association'].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const id = req.params.id;
    await db.execute("UPDATE notification SET is_read = 1 WHERE id = ?", [id]);
    res.json({ message: "Notification marquée comme lue" });

  } catch (err) {
    console.error('[markAsRead] erreur', err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
