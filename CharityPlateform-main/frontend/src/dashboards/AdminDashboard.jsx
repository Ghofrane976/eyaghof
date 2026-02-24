import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // 🔹 Styles
  const tableStyle = { width: '100%', borderCollapse: 'collapse', marginBottom: '30px' };
  const thStyle = { border: '1px solid #ccc', padding: '8px' };
  const tdStyle = { border: '1px solid #ccc', padding: '8px' };
  const tdStyleCenter = { border: '1px solid #ccc', padding: '8px', textAlign: 'center' };
  const badgeStyle = (value, positive = 'acceptee', negative = 'refusee') => ({
    padding: '3px 8px',
    borderRadius: '5px',
    fontWeight: 'bold',
    color: value === positive ? '#155724' : value === negative ? '#721c24' : 'black',
    backgroundColor: value === positive ? '#d4edda' : value === negative ? '#f8d7da' : '#e2e3e5'
  });
  const btnStyle = { padding: '10px 20px', marginRight: '10px', cursor: 'pointer' };
  const btnSmall = { padding: '5px 10px', marginRight: '5px', cursor: 'pointer' };
  const btnBlock = blocked => ({
    padding: '5px 10px',
    cursor: 'pointer',
    borderRadius: '5px',
    border: 'none',
    color: blocked ? '#721c24' : '#155724',
    backgroundColor: blocked ? '#f8d7da' : '#d4edda'
  });
  const theadStyle = { backgroundColor: '#f2f2f2' };

  // États
  const [demandes, setDemandes] = useState([]);
  const [associations, setAssociations] = useState([]);
  const [beneficiaires, setBeneficiaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDemandes, setShowDemandes] = useState(true);
  const [showAssociations, setShowAssociations] = useState(false);
  const [showBeneficiaires, setShowBeneficiaires] = useState(false);
  const [donneurs, setDonneurs] = useState([]);
  const [showDonneurs, setShowDonneurs] = useState(false);
  const [showCreateAvocat, setShowCreateAvocat] = useState(false);
  const [avocatNom, setAvocatNom] = useState('');
  const [avocatEmail, setAvocatEmail] = useState('');
  const [avocatMessage, setAvocatMessage] = useState('');
  

  // 🔹 États pour recherche
  const [searchAssociations, setSearchAssociations] = useState('');
  const [searchBeneficiaires, setSearchBeneficiaires] = useState('');
  const [searchDemandes, setSearchDemandes] = useState('');
  const [searchDonneurs, setSearchDonneurs] = useState('');


  // 🔹 Récupérer données
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      logout();
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [demandesRes, associationsRes, beneficiairesRes, donneursRes] = await Promise.all([
  axios.get('http://localhost:5000/demandes', {
    headers: { Authorization: `Bearer ${user.token}` }
  }),
  axios.get('http://localhost:5000/admin/associations', {
    headers: { Authorization: `Bearer ${user.token}` }
  }),
  axios.get('http://localhost:5000/admin/beneficiaires', {
    headers: { Authorization: `Bearer ${user.token}` }
  }),
  axios.get('http://localhost:5000/admin/donneurs', {
    headers: { Authorization: `Bearer ${user.token}` }
  })
]);
        setDemandes(demandesRes.data);
        setAssociations(associationsRes.data);
        setBeneficiaires(beneficiairesRes.data);
        setDonneurs(donneursRes.data);
      } catch (err) {
        console.error(err);
        logout();
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, logout, navigate]);

  // 🔹 Fonctions actions
  const handleChangeStatutDemande = async (id, statut) => {
    if (!window.confirm(`Changer le statut de cette demande en "${statut}" ?`)) return;
    try {
      await axios.put(
        `http://localhost:5000/demandes/status/${id}`,
        { statut_admin: statut },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setDemandes(prev => prev.map(d => d.id === id ? { ...d, statut_admin: statut } : d));
      alert(`Statut mis à jour : ${statut}`);
    } catch {
      alert('Impossible de modifier le statut');
    }
  };

  
  const handleDeleteBeneficiaire = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce bénéficiaire ?')) return;

    try {
      await axios.delete(
        `http://localhost:5000/beneficiaires/${id}`,
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setBeneficiaires(prev => prev.filter(b => b.id !== id));
      alert('Bénéficiaire supprimé avec succès');
    } catch (err) {
      console.error(err);
      alert('Impossible de supprimer le bénéficiaire');
    }
  };
  
  const downloadFile = async (id, field) => {
  try {
    const res = await axios.get(`http://localhost:5000/demandes/download/${id}/${field}`, {
      headers: { Authorization: `Bearer ${user.token}` },
      responseType: 'blob', // Important pour recevoir le fichier correctement
    });

    // Récupération du nom du fichier depuis le header Content-Disposition
    const disposition = res.headers['content-disposition'];
    let fileName = field; // fallback
    if (disposition && disposition.includes('filename=')) {
      fileName = disposition
        .split('filename=')[1]
        .replace(/"/g, '')
        .trim();
    }

    // Création d'un lien temporaire pour déclencher le téléchargement
    const url = window.URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Libération de l'objet blob
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error(err);
    alert('Impossible de télécharger le document');
  }
};

  const toggleBlockAssociation = async (id, currentStatus) => {
    const action = currentStatus ? 'débloquer' : 'bloquer';
    if (!window.confirm(`Voulez-vous vraiment ${action} cette association ?`)) return;
    try {
      await axios.put(
        `http://localhost:5000/admin/block/${id}`,
        { blocked: !currentStatus },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setAssociations(prev => prev.map(a => a.id === id ? { ...a, blocked: !currentStatus } : a));
      alert(`Association ${action}ée avec succès`);
    } catch (err) {
      console.error(err);
      alert('Impossible de modifier le blocage');
    }
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f7f7f7' }}>
      
      {/* ===== PARTIE GAUCHE - MENU SIMPLE ===== */}
<div style={{
        width: '220px',
        backgroundColor: '#87CEFA',
        color: '#fff',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>

  <div
    onClick={() => {
      setShowDemandes(true);
      setShowAssociations(false);
      setShowBeneficiaires(false);
      setShowDonneurs(false);
    }}
    style={{
      cursor: 'pointer',
      fontWeight: showDemandes ? 'bold' : 'normal',
      color: showDemandes ? '#FFD700' : '#333'
    }}
  >
    Demandes
  </div>

  <div
    onClick={() => {
      setShowDemandes(false);
      setShowAssociations(true);
      setShowBeneficiaires(false);
      setShowDonneurs(false);
    }}
    style={{
      cursor: 'pointer',
      fontWeight: showAssociations ? 'bold' : 'normal',
      color: showAssociations ? '#FFD700' : '#333'
    }}
  >
    Associations
  </div>

  <div
    onClick={() => {
      setShowDemandes(false);
      setShowAssociations(false);
      setShowBeneficiaires(true);
      setShowDonneurs(false);
    }}
    style={{
      cursor: 'pointer',
      fontWeight: showBeneficiaires ? 'bold' : 'normal',
      color: showBeneficiaires ? '#FFD700' : '#333'
    }}
  >
    Bénéficiaires
  </div>

  <div
    onClick={() => {
      setShowDemandes(false);
      setShowAssociations(false);
      setShowBeneficiaires(false);
      setShowDonneurs(true);
    }}
    style={{
      cursor: 'pointer',
      fontWeight: showDonneurs ? 'bold' : 'normal',
      color: showDonneurs ? '#FFD700' : '#333'
    }}
  >
    Donneurs
  </div>
  <div
  onClick={() => {
    setShowCreateAvocat(prev => !prev); // toggle affichage formulaire
    setShowDemandes(false);
    setShowAssociations(false);
    setShowBeneficiaires(false);
    setShowDonneurs(false);
  }}
  style={{
    cursor: 'pointer',
    fontWeight: showCreateAvocat ? 'bold' : 'normal',
    color: showCreateAvocat ? '#FFD700' : '#333'
  }}
>
  Créer Avocat
</div>

</div>

      {/* ===== PARTIE DROITE - CONTENU ===== */}
      <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        
        <h2>Dashboard Admin</h2>

        {/* ================= DEMANDES ================= */}
        {showDemandes && (
          <div>
            <input
              placeholder="Rechercher par nom association ou email..."
              value={searchDemandes}
              onChange={e => setSearchDemandes(e.target.value)}
              style={{ marginBottom: '10px', padding: '8px', width: '320px' }}
            />

            <table style={tableStyle}>
              <thead>
                <tr style={theadStyle}>
                  <th style={thStyle}>Association</th>
                  <th style={thStyle}>Email</th>
                  <th style={thStyle}>Statut Admin</th>
                  <th style={thStyle}>Statut Avocat</th>
                  <th style={thStyle}>Actions</th>
                  <th style={thStyle}>Docs</th>
                </tr>
              </thead>
              <tbody>
                {demandes
                  .filter(d =>
                    d.nom_association.toLowerCase().includes(searchDemandes.toLowerCase()) ||
                    d.email.toLowerCase().includes(searchDemandes.toLowerCase())
                  )
                  .map(d => (
                    <tr key={d.id}>
                      <td style={tdStyle}>{d.nom_association}</td>
                      <td style={tdStyle}>{d.email}</td>
                      <td style={tdStyleCenter}>
                        <span style={badgeStyle(d.statut_admin)}>{d.statut_admin || 'pending'}</span>
                      </td>
                      <td style={tdStyleCenter}>{d.statut_avocat || 'pending'}</td>
                      <td style={tdStyleCenter}>
                        <button style={btnSmall} onClick={() => handleChangeStatutDemande(d.id, 'acceptee')}>Accepter</button>
                        <button style={btnSmall} onClick={() => handleChangeStatutDemande(d.id, 'refusee')}>Refuser</button>
                      </td>
                      <td style={tdStyleCenter}>
                        {['doc_statut','doc_autorisation','doc_registre','doc_cin'].map(doc => (
                          <button key={doc} style={btnSmall} onClick={() => downloadFile(d.id, doc)}>{doc}</button>
                        ))}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ================= ASSOCIATIONS ================= */}
        {showAssociations && (
          <div style={{ marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="Rechercher par nom, email ou téléphone..."
              value={searchAssociations}
              onChange={e => setSearchAssociations(e.target.value)}
              style={{ marginBottom: '10px', padding: '8px', width: '300px' }}
            />
            <table style={tableStyle}>
              <thead>
  <tr style={theadStyle}>
    <th style={thStyle}>Nom</th>
    <th style={thStyle}>Email</th>
    <th style={thStyle}>Téléphone</th>
    <th style={thStyle}>Adresse</th>
    <th style={thStyle}>Responsable</th>
    <th style={thStyle}>Description</th>
    <th style={thStyle}>Date création</th>
    <th style={thStyle}>Statut</th>
    <th style={thStyle}>Actions</th>
  </tr>
</thead>
              <tbody>
  {associations
    .filter(a =>
      a.nom.toLowerCase().includes(searchAssociations.toLowerCase()) ||
      a.email.toLowerCase().includes(searchAssociations.toLowerCase()) ||
      (a.telephone && a.telephone.includes(searchAssociations))
    )
    .map(a => (
      <tr key={a.id}>
        <td style={tdStyle}>{a.nom}</td>
        <td style={tdStyle}>{a.email}</td>
        <td style={tdStyle}>{a.telephone || '-'}</td>
        <td style={tdStyle}>{a.adresse || '-'}</td>
        <td style={tdStyle}>{a.responsable || '-'}</td>
        <td style={tdStyle}>{a.description || '-'}</td>
        <td style={tdStyle}>
          {a.created_at
            ? new Date(a.created_at).toLocaleDateString()
            : '-'}
        </td>
        <td style={tdStyleCenter}>
          <span style={badgeStyle(a.blocked ? 'bloquée' : 'active', 'active', 'bloquée')}>
            {a.blocked ? 'Bloquée' : 'Active'}
          </span>
        </td>
        <td style={tdStyleCenter}>
          <button
            style={btnBlock(a.blocked)}
            onClick={() => toggleBlockAssociation(a.id, a.blocked)}
          >
            {a.blocked ? 'Débloquer' : 'Bloquer'}
          </button>
        </td>
      </tr>
    ))}
</tbody>
            </table>
          </div>
        )}

        {/* ================= BÉNÉFICIAIRES ================= */}
{showBeneficiaires && (
  <div style={{ marginBottom: '20px' }}>
    <input
      type="text"
      placeholder="Rechercher bénéficiaire par nom, prénom ou CIN..."
      value={searchBeneficiaires}
      onChange={e => setSearchBeneficiaires(e.target.value)}
      style={{ marginBottom: '10px', padding: '8px', width: '300px' }}
    />
    <table style={tableStyle}>
      <thead>
        <tr style={theadStyle}>
          <th style={thStyle}>Nom</th>
          <th style={thStyle}>Prénom</th>
          <th style={thStyle}>CIN</th>
          <th style={thStyle}>Date Naissance</th>
          <th style={thStyle}>Genre</th>
          <th style={thStyle}>Téléphone</th>
          <th style={thStyle}>Adresse</th>
          <th style={thStyle}>Situation familiale</th>
          <th style={thStyle}>Description</th>
          <th style={thStyle}>Association</th>
          <th style={thStyle}>Montant à Collecter</th>
          <th style={thStyle}>Montant Restant</th>
          <th style={thStyle}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {beneficiaires
          .filter(b =>
            b.nom.toLowerCase().includes(searchBeneficiaires.toLowerCase()) ||
            b.prenom.toLowerCase().includes(searchBeneficiaires.toLowerCase()) ||
            (b.cin && b.cin.includes(searchBeneficiaires))
          )
          .map(b => (
            <tr key={b.id}>
              <td style={tdStyle}>{b.nom || '-'}</td>
              <td style={tdStyle}>{b.prenom || '-'}</td>
              <td style={tdStyle}>{b.cin || '-'}</td>
              <td style={tdStyle}>{b.date_naissance ? new Date(b.date_naissance).toLocaleDateString() : '-'}</td>
              <td style={tdStyle}>{b.genre || '-'}</td>
              <td style={tdStyle}>{b.telephone || '-'}</td>
              <td style={tdStyle}>{b.adresse || '-'}</td>
              <td style={tdStyle}>{b.situation_familiale || '-'}</td>
              <td style={tdStyle}>{b.description || '-'}</td>
              <td style={tdStyle}>{b.association_nom || '-'}</td>
              <td style={tdStyle}>{b.montant_a_collecter ? `${b.montant_a_collecter} DT` : '-'}</td>
              <td style={tdStyle}>{b.montant_restant ? `${b.montant_restant} DT` : '-'}</td>
              <td style={tdStyleCenter}>
                <button style={btnSmall} onClick={() => handleDeleteBeneficiaire(b.id)}>Delete</button>
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
)}
{/* ================= DONNEURS ================= */}
{showDonneurs && (
  <div style={{ marginBottom: '20px' }}>
    <input
      type="text"
      placeholder="Rechercher donneur par nom ou email..."
      value={searchDonneurs}
      onChange={e => setSearchDonneurs(e.target.value)}
      style={{ marginBottom: '10px', padding: '8px', width: '300px' }}
    />

    <table style={tableStyle}>
      <thead>
        <tr style={theadStyle}>
          <th style={thStyle}>Nom</th>
          <th style={thStyle}>Email</th>
          <th style={thStyle}>Date création</th>
        </tr>
      </thead>
      <tbody>
        {donneurs
          .filter(d =>
            d.nom.toLowerCase().includes(searchDonneurs.toLowerCase()) ||
            d.email.toLowerCase().includes(searchDonneurs.toLowerCase())
          )
          .map(d => (
            <tr key={d.id}>
              <td style={tdStyle}>{d.nom}</td>
              <td style={tdStyle}>{d.email}</td>
              <td style={tdStyle}>
                {d.date_creation
                  ? new Date(d.date_creation).toLocaleDateString()
                  : '-'}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
)}
{/* ================= FORMULAIRE CREATION AVOCAT ================= */}
{showCreateAvocat && (
  <div style={{ marginBottom: '20px', maxWidth: '400px' }}>
    <h3>Créer un compte Avocat</h3>
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await axios.post('http://localhost:5000/admin/create-avocat', {
            nom: avocatNom,
            email: avocatEmail
          }, {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          setAvocatMessage('Avocat créé avec succès !');
          setAvocatNom('');
          setAvocatEmail('');
        } catch (err) {
          console.error(err);
          setAvocatMessage('Erreur lors de la création de l’avocat');
        }
      }}
    >
      <div style={{ marginBottom: '10px' }}>
        <label>Nom :</label>
        <input
          type="text"
          value={avocatNom}
          onChange={e => setAvocatNom(e.target.value)}
          required
          style={{ width: '100%', padding: '8px', marginTop: '5px' }}
        />
      </div>
      <div style={{ marginBottom: '10px' }}>
        <label>Email :</label>
        <input
          type="email"
          value={avocatEmail}
          onChange={e => setAvocatEmail(e.target.value)}
          required
          style={{ width: '100%', padding: '8px', marginTop: '5px' }}
        />
      </div>
      <button type="submit" style={{ ...btnStyle }}>Créer Avocat</button>
    </form>
    {avocatMessage && <p style={{ marginTop: '10px' }}>{avocatMessage}</p>}
  </div>
)}
      </div>
    </div>
  );
};


export default AdminDashboard;