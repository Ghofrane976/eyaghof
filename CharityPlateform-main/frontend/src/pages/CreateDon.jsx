import { useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './CreateDon.css'; // Assure-toi d'avoir ton CSS

const CreateDon = () => {
  const { user } = useContext(AuthContext);
  const { id } = useParams(); // ID du bénéficiaire
  const navigate = useNavigate();

  const [montant, setMontant] = useState('');
  const [numeroBancaire, setNumeroBancaire] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!montant || !numeroBancaire) {
      alert('Merci de remplir tous les champs');
      return;
    }

    if (montant <= 0) {
      alert('Le montant doit être supérieur à 0');
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        'http://localhost:5000/api/donations',
        {
          beneficiaire_id: id,
          montant,
          numero_bancaire: numeroBancaire,
        },
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );

      alert('Don créé avec succès !');
      navigate('/dashboard-donneur'); // Retour au dashboard
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la création du don');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-don-container">
      <h3>Faire un don</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Montant (DT) :</label>
          <input
            type="number"
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
            required
            min="1"
          />
        </div>

        <div className="form-group">
          <label>Numéro bancaire :</label>
          <input
            type="text"
            value={numeroBancaire}
            onChange={(e) => setNumeroBancaire(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Envoi...' : 'Valider le don'}
        </button>
      </form>
    </div>
  );
};

export default CreateDon;