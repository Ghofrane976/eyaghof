import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import demandeImg from '../assets/ajoutdemande.jpg';
import './DemandeBeneficiaire.css'; // 🔹 Même CSS que ton 2e form

const DemandeForm = () => {
  const navigate = useNavigate();
  const [associations, setAssociations] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    cin: '',
    date_naissance: '',
    adresse: '',
    genre: '',
    situation_familiale: '',
    montant_a_collecter: '',
    description: '',
    association_id: ''
  });

  useEffect(() => {
    const fetchAssociations = async () => {
      try {
        const res = await axios.get('http://localhost:5000/associations/public');
        setAssociations(res.data);
      } catch (err) {
        console.error('Erreur fetch associations:', err);
      }
    };
    fetchAssociations();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSend = { ...formData, montant_a_collecter: parseFloat(formData.montant_a_collecter), genre: formData.genre.toLowerCase() };
      await axios.post('http://localhost:5000/demandes_beneficiaire', dataToSend);

      Swal.fire({ icon: 'success', title: 'Succès', text: 'Demande envoyée !', timer: 2500, showConfirmButton: false });
      navigate('/'); // redirection
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erreur', text: err.response?.data?.message || 'Erreur serveur' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="demande-page-container">
      <h1 className="demande-title">Faire une demande bénéficiaire</h1>

      <div className="demande-content-wrapper">

        {/* Image Section */}
        <div className="demande-image-section">
          <img src={demandeImg} alt="Demande" className="demande-image" />
          <div className="image-overlay">
            <h2>Rejoignez-nous !</h2>
            <p>Votre demande mérite d'être traitée rapidement</p>
          </div>
        </div>

        {/* Form Section */}
        <div className="demande-form-section">
          <form onSubmit={handleSubmit} className="demande-form">
            <div className="form-group">
              <label><span className="icon">👤</span> Nom</label>
              <input type="text" name="nom" placeholder="Nom" value={formData.nom} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">👤</span> Prénom</label>
              <input type="text" name="prenom" placeholder="Prénom" value={formData.prenom} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">📧</span> Email</label>
              <input type="email" name="email" placeholder="exemple@email.com" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">📞</span> Téléphone</label>
              <input type="text" name="telephone" placeholder="+216 ..." value={formData.telephone} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">🆔</span> CIN</label>
              <input type="text" name="cin" placeholder="CIN" value={formData.cin} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">🎂</span> Date de naissance</label>
              <input type="date" name="date_naissance" value={formData.date_naissance} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">📍</span> Adresse</label>
              <textarea name="adresse" placeholder="Adresse complète" value={formData.adresse} onChange={handleChange} rows="3" required />
            </div>

            <div className="form-group">
              <label><span className="icon">⚥</span> Genre</label>
              <select name="genre" value={formData.genre} onChange={handleChange} required>
                <option value="">Sélectionnez le genre</option>
                <option value="homme">Homme</option>
                <option value="femme">Femme</option>
              </select>
            </div>

            <div className="form-group">
              <label><span className="icon">🏠</span> Situation familiale</label>
              <input type="text" name="situation_familiale" placeholder="Situation familiale" value={formData.situation_familiale} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">💰</span> Montant à collecter</label>
              <input type="number" name="montant_a_collecter" placeholder="Montant en DT" value={formData.montant_a_collecter} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label><span className="icon">🏢</span> Association</label>
              <select name="association_id" value={formData.association_id} onChange={handleChange} required>
                <option value="">Sélectionnez une association</option>
                {associations.map(a => <option key={a.id} value={a.id}>{a.nom}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label><span className="icon">📝</span> Description</label>
              <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} rows="3" required />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? <span className="spinner"></span> : '✉️ Envoyer la demande'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DemandeForm;
