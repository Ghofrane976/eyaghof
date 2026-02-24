import { useMemo, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import './DemandeAssociation.css';

/* ✅ Images catégories */
import educationImg from '../assets/education.png';
import santeImg from '../assets/sante.png';
import alimentationImg from '../assets/alimentation.png';
import logementImg from '../assets/logement.jpg';
import urgenceImg from '../assets/urgence.png';
import formationImg from '../assets/formation.jpg';
import autreImg from '../assets/autre.png';

const CATEGORIES = [
  { value: 'education', label: 'Éducation', img: educationImg },
  { value: 'health', label: 'Santé', img: santeImg },
  { value: 'food', label: 'Alimentation', img: alimentationImg },
  { value: 'housing', label: 'Logement', img: logementImg },
  { value: 'emergency', label: 'Urgence', img: urgenceImg },
  { value: 'skills', label: 'Formation', img: formationImg },
  { value: 'other', label: 'Autre', img: autreImg },
];

const DemandeAssociation = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    nom_association: '',
    email: '',
    telephone: '',
    adresse: '',
    responsable: '',
    categorie: '',
    description: '', // ✅ NEW
    logo: null,
    doc_statut: null,
    doc_autorisation: null,
    doc_registre: null,
    doc_cin: null,
  });

  const selectedCategory = useMemo(
    () => CATEGORIES.find((c) => c.value === form.categorie) || null,
    [form.categorie]
  );

  const logoPreviewUrl = useMemo(() => {
    if (!form.logo) return '';
    return URL.createObjectURL(form.logo);
  }, [form.logo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFile = (e) => {
    const { name, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files?.[0] || null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append('nom_association', form.nom_association);
      fd.append('email', form.email);
      fd.append('telephone', form.telephone);
      fd.append('adresse', form.adresse);
      fd.append('responsable', form.responsable);
      fd.append('categorie', form.categorie);

      // ✅ description
      fd.append('description', form.description);

      if (form.logo) fd.append('logo', form.logo);

      fd.append('doc_statut', form.doc_statut);
      fd.append('doc_autorisation', form.doc_autorisation);
      fd.append('doc_registre', form.doc_registre);
      fd.append('doc_cin', form.doc_cin);

      await axios.post('http://localhost:5000/demandes', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Swal.fire({
        icon: 'success',
        title: 'Succès',
        text: 'Demande envoyée !',
        timer: 2500,
        showConfirmButton: false,
      });

      navigate('/');
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: err.response?.data?.message || 'Erreur serveur',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="da-page">
      <div className="da-shell">
        <header className="da-header">
          <h1 className="da-title">Demande d’inscription Association</h1>
          <p className="da-subtitle">
            Remplissez le formulaire, sélectionnez une catégorie, ajoutez une description et un logo (optionnel).
          </p>
        </header>

        <div className="da-card">
          <form onSubmit={handleSubmit} className="da-form">
            <div className="da-grid">
              <div className="da-field">
                <label>Nom de l’association</label>
                <input
                  required
                  name="nom_association"
                  value={form.nom_association}
                  onChange={handleChange}
                  placeholder="Nom de l'association"
                />
              </div>

              <div className="da-field">
                <label>Email</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="exemple@email.com"
                />
              </div>

              <div className="da-field">
                <label>Téléphone</label>
                <input
                  required
                  name="telephone"
                  value={form.telephone}
                  onChange={handleChange}
                  placeholder="+216 ..."
                />
              </div>

              <div className="da-field">
                <label>Responsable</label>
                <input
                  required
                  name="responsable"
                  value={form.responsable}
                  onChange={handleChange}
                  placeholder="Nom du responsable"
                />
              </div>

              <div className="da-field da-wide">
                <label>Adresse</label>
                <textarea
                  required
                  name="adresse"
                  value={form.adresse}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Adresse complète"
                />
              </div>

              {/* ✅ Catégorie */}
              <div className="da-field da-wide">
                <label>Catégorie</label>
                <div className="da-category-row">
                  <select required name="categorie" value={form.categorie} onChange={handleChange}>
                    <option value="">Sélectionnez une catégorie</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <div className="da-category-preview" aria-hidden="true">
                    {selectedCategory ? (
                      <img src={selectedCategory.img} alt="" className="da-category-img" />
                    ) : (
                      <span className="da-category-placeholder">—</span>
                    )}
                  </div>
                </div>

                <small className="da-help">
                  Cette catégorie sera affichée dans la liste publique des associations.
                </small>
              </div>

              {/* ✅ Description */}
              <div className="da-field da-wide">
                <label>Description (public)</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Décrivez votre association, vos missions, les actions principales..."
                  required
                />
                <small className="da-help">
                  Cette description sera visible pour les donneurs sur la page publique.
                </small>
              </div>

              {/* ✅ Logo */}
              <div className="da-field da-wide">
                <label>Logo / Photo (optionnel)</label>
                <div className="da-logo-row">
                  <input type="file" name="logo" accept="image/*" onChange={handleFile} />

                  <div className="da-logo-preview" aria-hidden="true">
                    {form.logo ? (
                      <img src={logoPreviewUrl} alt="" className="da-logo-img" />
                    ) : (
                      <span className="da-logo-placeholder">Aucun logo</span>
                    )}
                  </div>
                </div>

                <small className="da-help">Formats recommandés: PNG/JPG.</small>
              </div>
            </div>

            <div className="da-docs">
              <h2 className="da-docs-title">Documents requis</h2>

              <div className="da-doc-grid">
                <div className="da-file">
                  <label>Document Statut</label>
                  <input required type="file" name="doc_statut" onChange={handleFile} />
                </div>

                <div className="da-file">
                  <label>Document Autorisation</label>
                  <input required type="file" name="doc_autorisation" onChange={handleFile} />
                </div>

                <div className="da-file">
                  <label>Document Registre</label>
                  <input required type="file" name="doc_registre" onChange={handleFile} />
                </div>

                <div className="da-file">
                  <label>Document CIN</label>
                  <input required type="file" name="doc_cin" onChange={handleFile} />
                </div>
              </div>
            </div>

            <button className="da-submit" type="submit" disabled={loading}>
              {loading ? 'Envoi...' : 'Envoyer demande'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DemandeAssociation;