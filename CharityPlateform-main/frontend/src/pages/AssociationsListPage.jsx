import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AssociationsListPage.css';

/* ✅ Images catégories */
import educationImg from '../assets/education.png';
import santeImg from '../assets/sante.png';
import alimentationImg from '../assets/alimentation.png';
import logementImg from '../assets/logement.jpg';
import urgenceImg from '../assets/urgence.png';
import formationImg from '../assets/formation.jpg';
import autreImg from '../assets/autre.png';

const API_BASE = 'http://localhost:5000';

const CATEGORIES = [
  { value: 'education', label: 'Éducation', img: educationImg },
  { value: 'health', label: 'Santé', img: santeImg },
  { value: 'food', label: 'Alimentation', img: alimentationImg },
  { value: 'housing', label: 'Logement', img: logementImg },
  { value: 'emergency', label: 'Urgence', img: urgenceImg },
  { value: 'skills', label: 'Formation', img: formationImg },
  { value: 'other', label: 'Autre', img: autreImg },
];

const formatMoney = (n) => {
  const value = Number(n || 0);
  return value.toLocaleString('fr-FR', { maximumFractionDigits: 0 });
};

const categoryLabel = (value) => CATEGORIES.find((c) => c.value === value)?.label || value || '—';

const AssociationsListPage = () => {
  const [associations, setAssociations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const toggleCategory = (value) => {
    setSelectedCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
  };

  useEffect(() => {
    const fetchAssociations = async () => {
      try {
        setLoading(true);

        const params = {};
        if (selectedCategories.length > 0) params.categories = selectedCategories.join(',');

        // ✅ Important: backend doit renvoyer au moins:
        // id, nom, adresse, categorie, logo, description, beneficiaries_count, target_amount
        const res = await axios.get(`${API_BASE}/associations/public`, { params });
        setAssociations(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setAssociations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssociations();
  }, [selectedCategories]);

  const filteredAssociations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = Array.isArray(associations) ? [...associations] : [];

    if (!q) return list;

    return list.filter((a) => {
      const nom = (a.nom || '').toLowerCase();
      const adresse = (a.adresse || '').toLowerCase();
      const cat = String(a.categorie || '').toLowerCase();
      const desc = (a.description || '').toLowerCase();
      return nom.includes(q) || adresse.includes(q) || cat.includes(q) || desc.includes(q);
    });
  }, [associations, searchQuery]);

  return (
    <div className="associations-page">
      {/* Header */}
      <div className="associations-header">
        <div className="associations-header-text">
          <h1 className="associations-title">Associations</h1>
          <p className="associations-subtitle">
            Découvrez <strong>{loading ? '...' : filteredAssociations.length}</strong>{' '}
            association{!loading && filteredAssociations.length !== 1 ? 's' : ''} partenaire
            {!loading && filteredAssociations.length !== 1 ? 's' : ''}.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="associations-toolbar">
        {/* Search */}
        <div className="associations-search">
          <span className="associations-search-icon" aria-hidden="true">🔎</span>
          <input
            type="text"
            placeholder="Rechercher (nom, adresse, catégorie, description)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="associations-search-input"
          />
          {(searchQuery || selectedCategories.length > 0) && (
            <button
              type="button"
              className="associations-clear"
              onClick={resetFilters}
              aria-label="Réinitialiser"
              title="Réinitialiser"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filters toggle */}
        <div className="associations-filter-row">
          <button
            type="button"
            className="associations-filter-btn"
            onClick={() => setShowFilters((v) => !v)}
          >
            <span aria-hidden="true">🧰</span>
            Filtres
          </button>

          {selectedCategories.length > 0 && (
            <button
              type="button"
              className="associations-filter-reset"
              onClick={() => setSelectedCategories([])}
            >
              Réinitialiser catégories
            </button>
          )}
        </div>

        {/* Category filters */}
        {showFilters && (
          <div className="associations-filters-box">
            <h3 className="associations-filters-title">Catégories</h3>
            <div className="associations-categories">
              {CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat.value);
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => toggleCategory(cat.value)}
                    className={`associations-category ${active ? 'active' : ''}`}
                  >
                    <span className="associations-category-icon" aria-hidden="true">
                      <img src={cat.img} alt="" className="associations-category-img" />
                    </span>
                    <span className="associations-category-label">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="associations-content">
        {loading ? (
          <p className="loading-text">Chargement...</p>
        ) : filteredAssociations.length === 0 ? (
          <div className="associations-empty">
            <div className="associations-empty-emoji" aria-hidden="true">🔍</div>
            <h2>Aucune association trouvée</h2>
            <p>Essayez de modifier votre recherche / filtres.</p>
            <button className="associations-reset" onClick={resetFilters}>
              Réinitialiser
            </button>
          </div>
        ) : (
          <div className="associations-grid">
            {filteredAssociations.map((assoc) => {
              const beneficiaries = Number(assoc.beneficiaries_count || 0);
              const target = Number(assoc.target_amount || 0);

              // Pas de table dons => on affiche 0 collecté
              const raised = 0;
              const pct = target > 0 ? Math.round((raised / target) * 100) : 0;

              return (
                <div
                  key={assoc.id}
                  className="association-card"
                  onClick={() => navigate(`/association/${assoc.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate(`/association/${assoc.id}`);
                  }}
                >
                  <div className="card-header">
                    {/* ✅ Logo si existe, sinon avatar lettre */}
                    {assoc.logo ? (
                      <div className="assoc-logoWrap" aria-hidden="true">
                        <img
                          src={`${API_BASE}/upload/${assoc.logo}`}
                          alt=""
                          className="assoc-logoImg"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div className="assoc-avatar" aria-hidden="true">
                        {String(assoc.nom || 'A')[0]?.toUpperCase()}
                      </div>
                    )}

                    <div className="assoc-head-text">
                      <div className="assoc-toprow">
                        <h3 className="assoc-name">{assoc.nom}</h3>
                        <span className="assoc-chip">{categoryLabel(assoc.categorie)}</span>
                      </div>

                      {assoc.adresse && (
                        <div className="assoc-location" title={assoc.adresse}>
                          <span aria-hidden="true">📍</span>
                          <span className="assoc-location-text">{assoc.adresse}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="card-body">
                    <p className="assoc-desc">
                      {assoc.description || "Aucune description n’a été ajoutée pour le moment."}
                    </p>

                    <div className="assoc-metric-row">
                      <div className="assoc-metric">
                        <span className="assoc-metric-icon" aria-hidden="true">👥</span>
                        <span className="assoc-metric-text">{beneficiaries} bénéficiaires</span>
                      </div>

                      
                    </div>

                    
                  </div>

                  <div className="card-footer">
                    <span className="view-details">Voir détails →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssociationsListPage;