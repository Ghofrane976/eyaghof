import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AvocatDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchDemandes, setSearchDemandes] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'avocat') {
      logout();
      navigate('/login');
      return;
    }

    const fetchDemandes = async () => {
      try {
        const res = await axios.get(
          'http://localhost:5000/demandes',
          { headers: { Authorization: `Bearer ${user.token}` } }
        );
        setDemandes(res.data);
      } catch (err) {
        console.error(err);
        logout();
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchDemandes();
  }, [user, logout, navigate]);

  const handleChangeStatut = async (id, statut) => {
    if (!window.confirm(`Voulez-vous vraiment changer le statut en "${statut}" ?`)) return;

    try {
      await axios.put(
        `http://localhost:5000/demandes/status/${id}`,
        { statut_avocat: statut },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      setDemandes(prev =>
        prev.map(d =>
          d.id === id ? { ...d, statut_avocat: statut } : d
        )
      );

      alert('Statut mis à jour');
    } catch (err) {
      console.error(err);
      alert('Erreur de mise à jour');
    }
  };

  const downloadFile = async (id, field) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/demandes/download/${id}/${field}`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
          responseType: 'blob',
        }
      );

      const disposition = res.headers['content-disposition'];
      let fileName = field;

      if (disposition && disposition.includes('filename=')) {
        fileName = disposition
          .split('filename=')[1]
          .replace(/"/g, '')
          .trim();
      }

      const url = window.URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error(err);
      alert('Impossible de télécharger le document');
    }
  };

  if (loading) return <p>Chargement...</p>;

  const filteredDemandes = demandes.filter(d =>
    d.nom_association?.toLowerCase().includes(searchDemandes.toLowerCase()) ||
    d.email?.toLowerCase().includes(searchDemandes.toLowerCase())
  );

  return (
    <div style={{ padding: '20px' }}>
      <h2>Dashboard Avocat ⚖️</h2>

      <input
        type="text"
        placeholder="Rechercher (association / email)..."
        value={searchDemandes}
        onChange={e => setSearchDemandes(e.target.value)}
        style={searchStyle}
      />

      <table style={tableStyle}>
        <thead>
          <tr>
            <th>Nom Association</th>
            <th>Email</th>
            <th>Statut</th>
            <th>Actions</th>
            <th>Documents</th>
          </tr>
        </thead>
        <tbody>
          {filteredDemandes.map(d => (
            <tr key={d.id}>
              <td>{d.nom_association}</td>
              <td>{d.email}</td>
              <td>{d.statut_avocat || 'En attente'}</td>
              <td>
                <button
                  style={btnStyleApprove}
                  onClick={() => handleChangeStatut(d.id, 'legale')}
                >
                  Légale
                </button>
                <button
                  style={btnStyleReject}
                  onClick={() => handleChangeStatut(d.id, 'illegale')}
                >
                  Illégale
                </button>
              </td>
              <td>
                {['doc_statut','doc_autorisation','doc_registre','doc_cin'].map(doc => (
                  <button
                    key={doc}
                    onClick={() => downloadFile(d.id, doc)}
                    style={btnDoc}
                  >
                    {doc}
                  </button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Styles
const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '15px'
};

const btnStyleApprove = {
  padding: '5px 10px',
  background: '#4CAF50',
  color: '#fff',
  border: 'none',
  marginRight: '5px',
  cursor: 'pointer',
  borderRadius: '4px'
};

const btnStyleReject = {
  padding: '5px 10px',
  background: '#f44336',
  color: '#fff',
  border: 'none',
  cursor: 'pointer',
  borderRadius: '4px'
};

const btnDoc = {
  padding: '3px 5px',
  marginRight: '5px',
  cursor: 'pointer',
  borderRadius: '3px'
};

const searchStyle = {
  padding: '8px',
  width: '100%',
  marginBottom: '10px',
  borderRadius: '4px',
  border: '1px solid #ccc'
};

export default AvocatDashboard;
