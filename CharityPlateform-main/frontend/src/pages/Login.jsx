import { useState, useContext, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import loginImage from '../assets/login.jpg';
import './Login.css';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [mot_de_passe, setMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // 🔥 On garde un thème par défaut
  const defaultTheme = 'role-theme-donneur';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let res;

      // 🔹 Essai bénéficiaire
      const beneficiaireRes = await axios
        .post('http://localhost:5000/beneficiaire/login', {
          email,
          password: mot_de_passe,
        })
        .catch(() => null);

      if (beneficiaireRes) {
        const { token, role, user } = beneficiaireRes.data;
        login({ ...user, role, token });
        navigate('/dashboard-beneficiaire');
        return;
      }

      // 🔹 Essai autres rôles
      res = await axios.post('http://localhost:5000/admin/login', {
        email,
        mot_de_passe,
      });

      const { token, role, association } = res.data;

      if (role === 'association' && association) {
        login({ ...association, role, token });
        navigate('/association/dashboard');
      } else if (role === 'donneur') {
        login({ email, role, token });
        navigate('/dashboard-donneur');
      } else if (role === 'admin') {
        login({ email, role, token });
        navigate('/admin/dashboard');
      } else if (role === 'avocat') {
        login({ email, role, token });
        navigate('/avocat/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`login-page ${defaultTheme}`}>
      <div className="login-container">
        {/* Left */}
        <div className="login-visual">
          <img src={loginImage} alt="Login" className="login-visual-img" />
          <div className="login-visual-overlay">
            <div className="login-brand">
              <div className="login-brand-mark">🔒</div>
              <div>
                <h1 className="login-brand-title">Bienvenue</h1>
                <p className="login-brand-subtitle">
                  Connectez-vous pour accéder à votre espace
                </p>
              </div>
            </div>

            <div className="login-role-pill">
              <span className="login-role-dot" aria-hidden="true"></span>
              <span className="login-role-pill-text">Connexion</span>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="login-panel">
          <div className="login-card">
            <div className="login-head">
              <h2 className="login-title">Connexion</h2>
              <p className="login-desc">
                Entrez vos identifiants pour continuer
              </p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="votreemail@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Mot de passe</label>
                <div className="password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={mot_de_passe}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-eye"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="alert">
                  <div className="alert-title">Connexion impossible</div>
                  <div className="alert-text">{error}</div>
                </div>
              )}

              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>

              <div className="below">
                <span>Pas encore de compte ?</span>{' '}
                <Link to="/demande" className="below-link">
                  Créer une demande
                </Link>
              </div>

              <div className="help">
                Besoin d’aide ?{' '}
                <Link to="/about" className="help-link">
                  À propos
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;