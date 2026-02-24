import { useEffect, useState, useContext, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const DashboardAssociation = () => {
  const { user } = useContext(AuthContext);
  const [demandes, setDemandes] = useState([]);
  const [beneficiaires, setBeneficiaires] = useState([]); // ✅ nouveau state
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState('demandes'); // 'demandes' ou 'beneficiaires'
  const [editingId, setEditingId] = useState(null);
  const [pourcentage, setPourcentage] = useState('');
  const [donneurs, setDonneurs] = useState([]);

  // 🔹 Récupérer toutes les demandes pour l'association connectée
  const fetchDemandes = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/demandes_beneficiaire', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setDemandes(res.data);
    } catch (err) {
      console.error('Erreur fetchDemandes:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // 🔹 Récupérer les bénéficiaires de l'association connectée
  const fetchBeneficiaires = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/associations/beneficiaires', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setBeneficiaires(res.data);
    } catch (err) {
      console.error('Erreur fetchBeneficiaires:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);
  const updatePourcentage = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/associations/beneficiaire/${id}/pourcentage`,
        { pourcentage },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setBeneficiaires(prev =>
        prev.map(b => b.id === id ? { ...b, pourcentage: Number(pourcentage) } : b)
      );
      setEditingId(null);
      setPourcentage('');
      alert('Pourcentage mis à jour !');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Erreur serveur');
    }
  };
  const fetchDonneurs = useCallback(async () => {
  try {
    const res = await axios.get('http://localhost:5000/associations/donneurs', {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    setDonneurs(res.data);
  } catch (err) {
    console.error('Erreur fetchDonneurs:', err);
  } finally {
    setLoading(false);
  }
}, [user]);
  

  useEffect(() => {
  if (!user) return;
  if (activeSection === 'demandes') fetchDemandes();
  if (activeSection === 'beneficiaires') fetchBeneficiaires();
  if (activeSection === 'donneurs') fetchDonneurs();
}, [user, activeSection, fetchDemandes, fetchBeneficiaires, fetchDonneurs]);
  if (loading) return <p>Chargement...</p>;

  const filteredDemandes = demandes.filter(d =>
    d.nom.toLowerCase().includes(search.toLowerCase()) ||
    d.prenom.toLowerCase().includes(search.toLowerCase()) ||
    d.cin?.toLowerCase().includes(search.toLowerCase()) ||
    d.email?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredBeneficiaires = beneficiaires.filter(b =>
    b.nom.toLowerCase().includes(search.toLowerCase()) ||
    b.prenom.toLowerCase().includes(search.toLowerCase()) ||
    b.cin?.toLowerCase().includes(search.toLowerCase()) ||
    b.email?.toLowerCase().includes(search.toLowerCase())
  );
  
  const updateStatut = async (id, nouveauStatut) => {
    const confirmation = window.confirm(`Voulez-vous vraiment ${nouveauStatut === 'accepted' ? 'accepter' : 'refuser'} cette demande ?`);
    if (!confirmation) return;

    try {
      await axios.put(`http://localhost:5000/demandes_beneficiaire/${id}/statut`, 
        { statut: nouveauStatut },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setDemandes(prev => prev.map(d => d.id === id ? { ...d, statut: nouveauStatut } : d));
    } catch (err) {
      console.error('Erreur updateStatut:', err);
      alert(err.response?.data?.message || 'Erreur serveur');
    }
  };
  

  const badgeColor = (statut) => {
    if (statut === 'accepted') return 'green';
    if (statut === 'rejected') return 'red';
    return 'orange';
  };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
      
      {/* Sidebar gauche */}
      <div style={{
        width: '220px',
        backgroundColor: '#87CEFA',
        color: '#fff',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        <h3>Dashboard</h3>
        <button 
          onClick={() => setActiveSection('demandes')} 
          style={sidebarButtonStyle(activeSection === 'demandes')}
        >
          Demandes
        </button>
        <button 
          onClick={() => setActiveSection('beneficiaires')} 
          style={sidebarButtonStyle(activeSection === 'beneficiaires')}
        >
          Bénéficiaires
        </button>
        <button 
  onClick={() => setActiveSection('donneurs')} 
  style={sidebarButtonStyle(activeSection === 'donneurs')}
>
  Donneurs
</button>
      </div>

      {/* Contenu principal */}
      <div style={{ flex: 1, padding: '30px', overflowX: 'auto' }}>
        <input
          type="text"
          placeholder="Rechercher..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginBottom: '10px', padding: '8px', width: '300px' }}
        />

        {/* DEMANDES */}
        {activeSection === 'demandes' && (
          <Table data={filteredDemandes} updateStatut={updateStatut} badgeColor={badgeColor} showActions={true} />
        )}

        {/* BENEFICIAIRES */}
        {activeSection === 'beneficiaires' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f2f2f2' }}>
              <tr>
                <th style={thStyle}>Nom</th>
                <th style={thStyle}>Prénom</th>
                <th style={thStyle}>Montant à collecter</th>
                <th style={thStyle}>Montant restant</th>
                <th style={thStyle}>Pourcentage</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBeneficiaires.map(b => (
                <tr key={b.id}>
                  <td style={tdStyle}>{b.nom}</td>
                  <td style={tdStyle}>{b.prenom}</td>
                  <td style={tdStyle}>{b.montant_a_collecter} DT</td>
                  <td style={tdStyle}>{b.montant_restant} DT</td>
                  <td style={tdStyle}>{b.pourcentage || 0}%</td>
                  <td style={tdStyle}>
                    {editingId === b.id ? (
                      <>
                        <input
                          type="number"
                          value={pourcentage}
                          onChange={e => setPourcentage(e.target.value)}
                          min="0" max="100"
                          style={{ width: '60px', marginRight: '5px' }}
                        />
                        <button onClick={() => updatePourcentage(b.id)}>Valider</button>
                        <button onClick={() => setEditingId(null)}>Annuler</button>
                      </>
                    ) : (
                      <button onClick={() => { setEditingId(b.id); setPourcentage(b.pourcentage || 0); }}>
                        Mettre à jour %
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {/* DONNEURS */}
{activeSection === 'donneurs' && (
  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
    <thead style={{ backgroundColor: '#f2f2f2' }}>
      <tr>
        <th style={thStyle}>Nom du donneur</th>
        <th style={thStyle}>Email</th>
        <th style={thStyle}>Bénéficiaire</th>
        <th style={thStyle}>Montant</th>
        <th style={thStyle}>Date du don</th>
      </tr>
    </thead>
    <tbody>
      {donneurs.length ? (
        donneurs.map(d => (
          <tr key={`${d.donneur_id}-${d.beneficiaire_nom}-${d.date_don}`}>
            <td style={tdStyle}>{d.donneur_nom}</td>
            <td style={tdStyle}>{d.donneur_email}</td>
            <td style={tdStyle}>{d.beneficiaire_nom} {d.beneficiaire_prenom}</td>
            <td style={tdStyle}>{d.montant} DT</td>
            <td style={tdStyle}>{new Date(d.date_don).toLocaleDateString()}</td>
          </tr>
        ))
      ) : (
        <tr>
          <td style={tdStyle} colSpan={5}>Aucun donneur trouvé</td>
        </tr>
      )}
    </tbody>
  </table>
)}
      </div>
    </div>
  );
};

// 🔹 Composant Table réutilisable
const Table = ({ data, updateStatut, badgeColor, showActions }) => {
  if (!data.length) return <p>Aucune donnée à afficher.</p>;

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead style={{ backgroundColor: '#f2f2f2' }}>
        <tr>
          <th style={thStyle}>Nom</th>
          <th style={thStyle}>Prénom</th>
          <th style={thStyle}>Email</th>
          <th style={thStyle}>Téléphone</th>
          <th style={thStyle}>CIN</th>
          <th style={thStyle}>Date Naissance</th>
          <th style={thStyle}>Adresse</th>
          <th style={thStyle}>Genre</th>
          <th style={thStyle}>Situation</th>
          <th style={thStyle}>Description</th>
          <th style={thStyle}>Montant à collecter</th>
          
          {showActions && <th style={thStyle}>Statut</th>}
          {showActions && <th style={thStyle}>Actions</th>}
        </tr>
      </thead>
      <tbody>
        {data.map(d => (
          <tr key={d.id}>
            <td style={tdStyle}>{d.nom}</td>
            <td style={tdStyle}>{d.prenom}</td>
            <td style={tdStyle}>{d.email}</td>
            <td style={tdStyle}>{d.telephone}</td>
            <td style={tdStyle}>{d.cin}</td>
            <td style={tdStyle}>{d.date_naissance ? new Date(d.date_naissance).toLocaleDateString() : '-'}</td>
            <td style={tdStyle}>{d.adresse}</td>
            <td style={tdStyle}>{d.genre}</td>
            <td style={tdStyle}>{d.situation_familiale}</td>
            <td style={tdStyle}>{d.description}</td>
            <td style={tdStyle}>{d.montant_a_collecter} DT</td>
            
            {showActions && (
              <td style={tdStyle}>
                <span style={{
                  backgroundColor: badgeColor(d.statut),
                  color: '#fff',
                  padding: '4px 8px',
                  borderRadius: '8px'
                }}>
                  {d.statut}
                </span>
              </td>
            )}
            {showActions && (
              <td style={tdStyle}>
                <button onClick={() => updateStatut(d.id, 'accepted')} disabled={d.statut === 'accepted'} style={{ marginRight: '5px' }}>Accepter</button>
                <button onClick={() => updateStatut(d.id, 'rejected')} disabled={d.statut === 'rejected'} style={{ backgroundColor: '#f44336', color: '#fff' }}>Refuser</button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const thStyle = { border: '1px solid #ccc', padding: '8px' };
const tdStyle = { border: '1px solid #ccc', padding: '8px' };
const sidebarButtonStyle = (active) => ({
  backgroundColor: active ? '#207ddf' : '#1E2A38',
  color: '#fff',
  padding: '10px',
  border: 'none',
  textAlign: 'left',
  cursor: 'pointer',
  borderRadius: '5px'
});

export default DashboardAssociation;