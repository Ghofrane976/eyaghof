import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './RegisterDonneur.css';

const RegisterDonneur = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    mot_de_passe: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/auth/register', formData);
      console.log(res.data);

      // 🔹 Après création, rediriger vers login ou dashboard
      navigate('/login'); // ou '/dashboard-donneur' si tu veux connecter directement
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-container">
      <div className="register-content-wrapper">
        {/* Left Section - Info */}
        <div className="register-info-section">
          <div className="info-content">
            <div className="info-icon">🤝</div>
            <h1>Rejoignez-nous</h1>
            <p>Devenez un acteur du changement et aidez ceux qui en ont besoin</p>
            <ul className="benefits-list">
              <li>
                <span className="check-icon">✓</span>
                <span>Suivez vos donations en temps réel</span>
              </li>
              <li>
                <span className="check-icon">✓</span>
                <span>Accédez aux profils vérifiés des bénéficiaires</span>
              </li>
              <li>
                <span className="check-icon">✓</span>
                <span>Recevez des remerciements personnalisés</span>
              </li>
              <li>
                <span className="check-icon">✓</span>
                <span>Participez à une communauté solidaire</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="register-form-section">
          <div className="register-form-container">
            <div className="register-header">
              <div className="register-icon">👤</div>
              <h2>Créer un compte Donneur</h2>
              <p>Remplissez le formulaire pour commencer</p>
            </div>

            <form className="register-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="nom">
                  <span className="icon">👤</span> Nom complet
                </label>
                <input
                  type="text"
                  id="nom"
                  name="nom"
                  placeholder="Entrez votre nom complet"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  <span className="icon">📧</span> Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="votreemail@exemple.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="mot_de_passe">
                  <span className="icon">🔒</span> Mot de passe
                </label>
                <input
                  type="password"
                  id="mot_de_passe"
                  name="mot_de_passe"
                  placeholder="••••••••"
                  value={formData.mot_de_passe}
                  onChange={handleChange}
                  required
                />
                <small className="password-hint">Minimum 8 caractères</small>
              </div>

              {error && (
                <div className="error-message">
                  <span className="error-icon">⚠️</span>
                  {error}
                </div>
              )}

              <button type="submit" className="register-btn" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner"></span> Création en cours...
                  </>
                ) : (
                  <>
                    <span>🚀</span> Créer mon compte
                  </>
                )}
              </button>
            </form>

            <div className="register-footer">
              <p>Vous avez déjà un compte ?</p>
              <Link to="/login" className="login-link">Se connecter</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterDonneur;