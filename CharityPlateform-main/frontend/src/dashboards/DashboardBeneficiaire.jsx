import { useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './DashboardBeneficiaire.css';

const DashboardBeneficiaire = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'beneficiaire') {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="b-dashboard">
      {/* Header */}
      <header className="b-header">
        <div className="b-header-left">
          <div className="b-avatar" aria-hidden="true">
            {String(user.nom || 'B')[0]?.toUpperCase()}
          </div>

          <div className="b-header-text">
            <h1 className="b-title">Bienvenue, {user.nom} {user.prenom} !</h1>
            <p className="b-subtitle">Voici votre espace personnel de bénéficiaire</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="b-main">
        <section className="b-card">
          <h2 className="b-card-title">Vos informations</h2>

          <div className="b-info-grid">
            <div className="b-info-item">
              <span className="b-info-label">Email</span>
              <span className="b-info-value">{user.email || '—'}</span>
            </div>

            <div className="b-info-item">
              <span className="b-info-label">Téléphone</span>
              <span className="b-info-value">{user.telephone || '—'}</span>
            </div>

            <div className="b-info-item">
              <span className="b-info-label">ID</span>
              <span className="b-info-value">{user.id ?? '—'}</span>
            </div>
          </div>
        </section>

        <section className="b-card b-card-soft">
          <h2 className="b-card-title">Prochaines étapes</h2>
          <ul className="b-list">
            <li>Vérifiez vos informations personnelles.</li>
            <li>Envoyez une demande d’aide si nécessaire.</li>
            <li>Consultez les associations partenaires.</li>
          </ul>

          <div className="b-cta-row">
            <button className="b-link-btn" onClick={() => navigate('/associations')}>
              Voir les associations →
            </button>
            <button className="b-link-btn" onClick={() => navigate('/about')}>
              En savoir plus →
            </button>
          </div>
        </section>

        {/* Placeholder futur */}
        <section className="b-card">
          <h2 className="b-card-title">Statut de vos demandes</h2>
          <p className="b-muted">
            (À venir) Ici vous verrez l’historique et l’état de vos demandes d’aide.
          </p>
        </section>
      </main>
    </div>
  );
};

export default DashboardBeneficiaire;