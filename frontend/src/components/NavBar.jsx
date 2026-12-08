import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    `nav-link${location.pathname === path ? ' active' : ''}`;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link">
          <span className="brand-badge">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <div className="navbar-links">
          {!token && (
            <Link to="/" className={linkClass('/')}>
              Sign In
            </Link>
          )}
          {token && (
            <>
              {role !== 'agent' && (
                <>
                  <Link to="/book" className={linkClass('/book')}>
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className={linkClass('/my-parcels')}>
                    My Parcels
                  </Link>
                </>
              )}
              {role === 'agent' && (
                <Link to="/agent" className={linkClass('/agent')}>
                  Agent Panel
                </Link>
              )}
              <span className="nav-divider" aria-hidden="true" />
              <span className="nav-user">
                <span>{customer?.name}</span>
                <span className="role-chip">{role}</span>
              </span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
