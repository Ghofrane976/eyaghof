import './AboutUs.css';
import logo from '../assets/logo.png';

const AboutUs = () => {
  return (
    <div className="about-page-container">
      {/* Hero Section */}
      <div className="about-hero">
        <div className="about-hero-inner">
          <img src={logo} alt="Logo DonAct - L'espoir en action" className="about-logo" />
          <h1 className="about-hero-title">Notre Histoire : Quand l'Espoir Rencontre l'Action</h1>
          <p className="about-hero-subtitle">Derrière chaque clic, une vie transformée. Derrière chaque don, un avenir reconstruit.</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="about-content">
        {/* Notre Plateforme */}
        <section className="about-section">
          <div className="section-icon" aria-hidden="true">💫</div>
          <h2 className="section-title">Notre Raison d'Être</h2>
          <p className="section-text">
            Tout a commencé par une rencontre bouleversante : Yasmine, 9 ans, partageant un seul repas par jour avec sa mère dans un quartier défavorisé de Tunis. Ce jour-là, nous avons compris que la générosité existe partout — mais manque souvent de ponts pour atteindre ceux qui en ont besoin.
            <br /><br />
            DonAct est né de cette conviction : <strong>chaque personne mérite d'être vue, entendue et soutenue</strong>. Nous ne sommes pas une simple plateforme — nous sommes un écosystème vivant où les cœurs généreux rencontrent les mains tendues, avec transparence absolue et respect inconditionnel.
          </p>
        </section>

        {/* Notre Mission */}
        <section className="about-section mission-section">
          <div className="section-icon" aria-hidden="true">❤️</div>
          <h2 className="section-title">Nos Valeurs au Quotidien</h2>

          <div className="mission-grid">
            <div className="mission-card">
              <div className="mission-number">01</div>
              <h3>Transparence Radicale</h3>
              <p>Chaque dinar donné est tracé en temps réel. Vous voyez exactement comment votre geste transforme une vie — du don à l'impact concret.</p>
            </div>

            <div className="mission-card">
              <div className="mission-number">02</div>
              <h3>Dignité Avant Tout</h3>
              <p>Nous traitons chaque bénéficiaire non comme un "cas", mais comme une personne avec une histoire, des rêves et le droit à la dignité.</p>
            </div>

            <div className="mission-card">
              <div className="mission-number">03</div>
              <h3>Impact Mesurable</h3>
              <p>1 repas = 1 sourire retrouvé. 1 kit scolaire = 1 avenir possible. Nous mesurons l'impact humain, pas seulement les chiffres.</p>
            </div>

            <div className="mission-card">
              <div className="mission-number">04</div>
              <h3>Communauté Solidaire</h3>
              <p>Donateurs, associations et bénéficiaires forment un cercle vertueux où chacun donne, reçoit et grandit ensemble.</p>
            </div>
          </div>
        </section>

        {/* Nos Associations */}
        <section className="about-section associations-section">
          <div className="section-icon" aria-hidden="true">✨</div>
          <h2 className="section-title">Nos Héros du Quotidien</h2>
          <p className="section-text">
            Rencontrez les associations qui transforment l'espoir en action concrète chaque jour. Chacune a été sélectionnée non seulement pour son sérieux administratif, mais surtout pour <strong>la flamme dans les yeux de ses bénévoles</strong> — cette étincelle qui dit : "Je crois en chaque personne que j'aide".
            <br /><br />
            Parmi eux : <em>Les Mains Qui Portent</em>, qui a offert un toit à 87 familles sans-abri l'année dernière ; <em>École de l'Espoir</em>, qui a permis à 214 enfants de retourner à l'école ; et <em>Sourires Partagés</em>, qui distribue chaque jour 300 repas chauds avec un sourire authentique.
          </p>

          <div className="stats-container">
            <div className="stat-item">
              <div className="stat-number">127</div>
              <div className="stat-label">Associations engagées</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">8 450+</div>
              <div className="stat-label">Vies transformées</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">24 300+</div>
              <div className="stat-label">Repas partagés cette année</div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="about-section contact-section">
          <div className="section-icon" aria-hidden="true">🤝</div>
          <h2 className="section-title">Rejoignez Notre Mouvement</h2>
          <p className="section-text">
            Que vous souhaitiez donner, partager votre histoire, devenir bénévole ou simplement poser une question — <strong>nous sommes là pour vous écouter avec le cœur ouvert</strong>. Chaque message reçu est lu personnellement par notre équipe fondatrice.
          </p>

          <div className="contact-grid">
            <div className="contact-card">
              <div className="contact-icon" aria-hidden="true">💌</div>
              <h3>Écrivez-nous</h3>
              <a href="mailto:donactcontact@gmail.com" className="contact-link">
                donactcontact@gmail.com
              </a>
            </div>

            <div className="contact-card">
              <div className="contact-icon" aria-hidden="true">📱</div>
              <h3>Appelez-nous</h3>
              <a href="tel:+21692345678" className="contact-link">
                +216 92 345 678
              </a>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '6px' }}>Lun-Ven : 9h-18h (équipe humaine, pas de robot !)</p>
            </div>

            <div className="contact-card">
              <div className="contact-icon" aria-hidden="true">📍</div>
              <h3>Notre Maison</h3>
              <p className="contact-info">
                123 Avenue de l'Espoir<br />
                Tunis 1000, Tunisie<br />
                <span style={{ fontStyle: 'italic', color: '#0288d1' }}>Venez prendre un café avec nous !</span>
              </p>
            </div>
          </div>

          {/* Social Media */}
          <div className="social-section">
            <h3 className="social-title">Suivez nos Histoires d'Espoir</h3>
            <div className="social-links">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn facebook"
              >
                <span className="social-icon" aria-hidden="true">📘</span>
                <span>Vies transformées en direct</span>
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn instagram"
              >
                <span className="social-icon" aria-hidden="true">📸</span>
                <span>Sourires du jour</span>
              </a>

              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn twitter"
              >
                <span className="social-icon" aria-hidden="true">🐦</span>
                <span>Urgences solidaires</span>
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn linkedin"
              >
                <span className="social-icon" aria-hidden="true">🌟</span>
                <span>Impact professionnel</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;