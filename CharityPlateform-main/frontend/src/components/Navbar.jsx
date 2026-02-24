import { Link, useNavigate } from 'react-router-dom';
import { useContext, useEffect, useState, useRef, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import logo from '../assets/logo.png';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const searchRef = useRef(null);
  const notifRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [showDemandesDropdown, setShowDemandesDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const fetchNotifications = useCallback(async () => {
  if (!user) return;

  try {
    let res;

    if (user.role === 'beneficiaire') {
      // Pour les bénéficiaires, on appelle le endpoint dédié
      res = await axios.get('http://localhost:5000/beneficiaire/notifications', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
    } else {
      // Pour les autres rôles (donneur, admin, etc.)
      res = await axios.get('http://localhost:5000/api/notification', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
    }

    setNotifications(res.data);
  } catch (err) {
    console.error('[Navbar] fetchNotifications error', err);
  }
}, [user]);

  useEffect(() => {
    let interval;
    fetchNotifications();
    interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => Number(n.is_read) === 0).length;

  const markAsRead = async (notificationId) => {
  if (!user) return;
  try {
    let url;
    if (user.role === 'beneficiaire') {
      url = `http://localhost:5000/beneficiaire/notifications/${notificationId}/read`;
    } else {
      url = `http://localhost:5000/api/notification/read/${notificationId}`;
    }

    await axios.put(
      url,
      {},
      { headers: { Authorization: `Bearer ${user.token}` } },
    );

    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: 1 } : n)),
    );

    await fetchNotifications();
  } catch (err) {
    console.error('Impossible de marquer la notification comme lue', err);
  }
};

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await axios.get(
          `http://localhost:5000/associations/public?search=${searchQuery}`,
        );
        setSearchResults(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchSearchResults();
  }, [searchQuery]);

  // Fermer dropdowns si clic dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
      if (!event.target.closest('.nav-dropdown')) {
        setShowDemandesDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'avocat') return '/avocat/dashboard';
    if (user.role === 'association') return '/association/dashboard';
    if (user.role === 'donneur') return '/dashboard-donneur';
    if (user.role === 'beneficiaire') return '/dashboard-beneficiaire';
    return '/';
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-logo" onClick={() => setMobileOpen(false)}>
          <img src={logo} alt="Logo" className="nav-logo-img" />
          <span className="nav-logo-text">DON’ACT</span>
        </Link>

        <div className="nav-search" ref={searchRef}>
          <span className="nav-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Rechercher une association..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setShowSearchDropdown(true)}
            className="nav-search-input"
          />
          {showSearchDropdown && searchResults.length > 0 && (
            <ul className="nav-search-dropdown">
              {searchResults.map((assoc) => (
                <li
                  key={assoc.id}
                  onClick={() => {
                    navigate(`/association/${assoc.id}`);
                    setShowSearchDropdown(false);
                    setSearchQuery('');
                    setMobileOpen(false);
                  }}
                  className="nav-search-item"
                >
                  🏢 {assoc.nom}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          className="nav-burger"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        >
          {mobileOpen ? '✕' : '☰'}
        </button>

        <div className="nav-links">
          <Link to="/" className="nav-link">Accueil</Link>
          <Link to="/about" className="nav-link">À propos</Link>
          

          {/* Dropdown Demande avec 2 boutons */}
          <div className="nav-dropdown">
            <button
              className="nav-link nav-link-cta"
              onClick={() => setShowDemandesDropdown(!showDemandesDropdown)}
            >
              Demande ▼
            </button>
            {showDemandesDropdown && (
              <div className="nav-dropdown-buttons">
                <button className="dropdown-btn" onClick={() => { navigate('/demande'); setShowDemandesDropdown(false); }}>
                  Demande Association
                </button>
                <button className="dropdown-btn" onClick={() => { navigate('/demande-aide'); setShowDemandesDropdown(false); }}>
                  Demande d'aide
                </button>
              </div>
            )}
          </div>

          {!user ? (
            <Link to="/login" className="nav-link">Connexion</Link>
          ) : (
            <>
              <button className="nav-link nav-link-btn" onClick={() => navigate(getDashboardPath())}>
                Tableau de bord
              </button>

              <div className="nav-notif" ref={notifRef}>
                <button
                  onClick={() => {
                    setShowNotifDropdown(!showNotifDropdown);
                    if (!showNotifDropdown) fetchNotifications();
                  }}
                  className="nav-notif-btn"
                >
                  🔔 {unreadCount > 0 && <span className="nav-notif-badge">{unreadCount}</span>}
                </button>
                {showNotifDropdown && (
                  <div className="nav-notif-dropdown">
                    {notifications.length === 0 && <div className="nav-notif-empty">Aucune notification</div>}
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`nav-notif-item ${Number(n.is_read) === 0 ? 'unread' : ''}`}
                        onClick={() => markAsRead(n.id)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className="nav-notif-msg">{n.message}</div>
                        <small>{new Date(n.created_at).toLocaleString()}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button onClick={handleLogout} className="nav-btn nav-btn-danger">
                Déconnexion
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="nav-mobile">
          <Link to="/" className="nav-mobile-link" onClick={() => setMobileOpen(false)}>Accueil</Link>
          <Link to="/about" className="nav-mobile-link" onClick={() => setMobileOpen(false)}>À propos</Link>
          {/* Dropdown Demande */}
<div className="nav-dropdown">
  <button
    className="nav-link-cta modern-btn"
    onClick={() => setShowDemandesDropdown(!showDemandesDropdown)}
  >
    Demande ▼
  </button>

  {showDemandesDropdown && (
    <div className="nav-dropdown-buttons modern-dropdown">
      <button
        className="dropdown-btn modern-dropdown-btn"
        onClick={() => {
          navigate('/demande');
          setShowDemandesDropdown(false);
        }}
      >
        Demande Association
      </button>
      <button
        className="dropdown-btn modern-dropdown-btn"
        onClick={() => {
          navigate('/demande-aide');
          setShowDemandesDropdown(false);
        }}
      >
        Demande d'aide
      </button>
    </div>
  )}
</div>
          {!user ? (
            <>
              <Link to="/login" className="nav-mobile-link" onClick={() => setMobileOpen(false)}>Connexion</Link>
              <Link to="/register-donneur" className="nav-mobile-btn" onClick={() => setMobileOpen(false)}>Inscription</Link>
            </>
          ) : (
            <>
              <button className="nav-mobile-link nav-mobile-link-btn" onClick={() => { navigate(getDashboardPath()); setMobileOpen(false); }}>
                Tableau de bord
              </button>
              <button className="nav-mobile-btn nav-mobile-btn-danger" onClick={handleLogout}>
                Déconnexion
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;