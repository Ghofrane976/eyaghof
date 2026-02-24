import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './DashboardDonneur.css';

const DashboardDonneur = () => {
  const { user } = useContext(AuthContext);
  const [view, setView] = useState('dons'); // 'dons' | 'associations' | 'beneficiaires'
  const [associations, setAssociations] = useState([]);
  const [selectedAssoc, setSelectedAssoc] = useState(null);
  const [beneficiaires, setBeneficiaires] = useState([]);
  const [mesDons, setMesDons] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
  if (!user) return;

  const fetchDons = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/mine', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      console.log('Mes Dons reçus:', res.data); // <--- ajoute ça
      setMesDons(res.data);
    } catch (err) {
      console.error('Erreur fetch dons', err);
    } finally {
      setLoading(false);
    }
  };

  fetchDons();
}, [user]);

  // Charger toutes les associations
  const fetchAssociations = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/associations', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setAssociations(res.data);
    } catch (err) {
      console.error('Erreur fetch associations', err);
    }
  };

  // Charger les bénéficiaires d’une association
  const fetchBeneficiaires = async (assocId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/associations/${assocId}/beneficiaires`,
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setBeneficiaires(res.data);
    } catch (err) {
      console.error('Erreur fetch bénéficiaires', err);
    }
  };

  const handleAddDonClick = () => {
    setView('associations');
    setSelectedAssoc(null);
    setBeneficiaires([]);
    fetchAssociations();
  };

  const handleAssocClick = (assoc) => {
    setSelectedAssoc(assoc);
    setView('beneficiaires');
    fetchBeneficiaires(assoc.id);
  };

  if (loading) return <p className="loading">Chargement...</p>;
  if (!user) return <p className="loading">Chargement...</p>;

  return (
    <div className="dashboard-container">
      {/* ===== PARTIE GAUCHE - MENU ===== */}
      <div className="sidebar">
        <div
          className={`sidebar-item ${view === 'dons' ? 'active' : ''}`}
          onClick={() => setView('dons')}
        >
          Mes Dons
        </div>
        <div
          className={`sidebar-item ${view === 'associations' || view === 'beneficiaires' ? 'active' : ''}`}
          onClick={handleAddDonClick}
        >
          Ajouter Don
        </div>
        
      </div>

      {/* ===== PARTIE DROITE - CONTENU ===== */}
      <div className="main-content">
        <h2 className="dashboard-title">Dashboard Donneur - {user.nom || user.email}</h2>

        {/* ===== MES DONS ===== */}
        {view === 'dons' && (
          <>
            <h3>Historique de mes dons</h3>
            {mesDons.length === 0 ? (
              <p>Aucun don effectué pour le moment.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Bénéficiaire</th>
                    <th>Montant donné</th>
                    <th>Numéro banque</th>
                    <th>Montant restant</th>
                  </tr>
                </thead>
                <tbody>
                  {mesDons.map(d => (
                    <tr key={d.id}>
                      <td>{d.beneficiaire_nom} {d.beneficiaire_prenom}</td>
                      <td>{d.montant} DT</td>
                      <td style={{ minWidth: '150px', color: 'black' }}>{d.numero_bancaire || '-'}</td>
                      <td>{d.montant_restant || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* ===== ASSOCIATIONS - CARDS ===== */}
{view === 'associations' && (
  <>
    <h3>Choisir une association</h3>

    {associations.length === 0 ? (
      <p>Aucune association trouvée.</p>
    ) : (
      <div className="cards-container">
        {associations.map(assoc => (
          <div
            key={assoc.id}
            className="assoc-card"
            onClick={() => handleAssocClick(assoc)}
          >
            <h4>{assoc.nom}</h4>

            <p><strong>ID :</strong> {assoc.id}</p>
            <p><strong>Email :</strong> {assoc.email}</p>
            <p><strong>Téléphone :</strong> {assoc.telephone}</p>
            <p><strong>Adresse :</strong> {assoc.adresse}</p>
            <p><strong>Responsable :</strong> {assoc.responsable}</p>
            <p><strong>Catégorie :</strong> {assoc.categorie}</p>
            <p><strong>Description :</strong> {assoc.description}</p>
            <p><strong>Logo :</strong> {assoc.logo}</p>
            <p><strong>Blocked :</strong> {assoc.blocked ? 'Oui' : 'Non'}</p>

            <p>
              <strong>Créé le :</strong>{' '}
              {assoc.created_at
                ? new Date(assoc.created_at).toLocaleString()
                : '-'}
            </p>

            <p>
              <strong>Mis à jour :</strong>{' '}
              {assoc.updated_at
                ? new Date(assoc.updated_at).toLocaleString()
                : '-'}
            </p>
          </div>
        ))}
      </div>
    )}
  </>
)}


{/* ===== BENEFICIAIRES - CARDS ===== */}
{view === 'beneficiaires' && selectedAssoc && (
  <>
    <h3>Bénéficiaires de {selectedAssoc.nom}</h3>

    {beneficiaires.filter(b => b.montant_restant > 0).length === 0 ? (
      <p>Aucun bénéficiaire avec un montant restant.</p>
    ) : (
      <div className="cards-container">
        {beneficiaires
          .filter(b => b.montant_restant > 0) // 🔹 On ne garde que ceux avec montant restant > 0
          .map(b => {
            // Déterminer la couleur du pourcentage
            let pourcentageColor = '';
            if (b.pourcentage >= 0 && b.pourcentage <= 35) pourcentageColor = 'green';
            else if (b.pourcentage >= 36 && b.pourcentage <= 60) pourcentageColor = 'orange';
            else if (b.pourcentage >= 61 && b.pourcentage <= 100) pourcentageColor = 'red';
            else pourcentageColor = 'gray'; // sécurité

            return (
              <div key={b.id} className="benef-card">
                <div className="header-band" style={{ padding: '5px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 className="benef-name">{b.nom} {b.prenom}</h4>
                  <span
                    className="percentage-badge"
                    style={{
                      backgroundColor: pourcentageColor,
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontWeight: 'bold'
                    }}
                  >
                    {b.pourcentage}%
                  </span>
                </div>

                {/* Infos bénéficiaire */}
                <p><strong>ID :</strong> {b.id}</p>
                <p><strong>Email :</strong> {b.email}</p>
                <p><strong>Téléphone :</strong> {b.telephone}</p>
                <p><strong>Adresse :</strong> {b.adresse}</p>
                <p><strong>CIN :</strong> {b.cin}</p>
                <p><strong>Date de naissance :</strong> {b.date_naissance ? new Date(b.date_naissance).toLocaleDateString() : '-'}</p>
                <p><strong>Genre :</strong> {b.genre}</p>
                <p><strong>Situation familiale :</strong> {b.situation_familiale}</p>
                <p><strong>Description :</strong> {b.description}</p>
                <p><strong>Montant à collecter :</strong> {b.montant_a_collecter} DT</p>
                <p><strong>Montant restant :</strong> {b.montant_restant} DT</p>
                

                {/* Bouton Faire un don */}
                <button 
  className="btn-modern-don" 
  onClick={() => navigate(`/create-don/${b.id}`)}
>
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="18" 
    height="18" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className="icon-coeur"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
  </svg>
  Faire un don
</button>
              </div>
            );
          })}
      </div>
    )}
  </>
)}    </div>
    </div>
  );
};

export default DashboardDonneur;
