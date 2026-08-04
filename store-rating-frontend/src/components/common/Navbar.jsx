import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="sidebar">
      <div style={{ padding: '2rem', borderBottom: 'var(--glass-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.5rem', margin: 0, width: '100%' }}>
          Store<span style={{ color: 'var(--primary-accent)' }}>Rater</span>
        </h2>
        
        <div style={{ marginTop: '1.5rem', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid var(--primary-accent)' }}>
           {user.profileImageUrl ? (
             <img src={user.profileImageUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
           ) : (
             <span style={{ fontSize: '1.5rem' }}>{user.name ? user.name[0].toUpperCase() : '?'}</span>
           )}
        </div>
        
        <div style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {user.name}
        </div>
        <div style={{ marginTop: '0.25rem' }}>
          <span className={`badge badge-${user.role?.name?.toLowerCase().replace('_', '-')}`}>
            {user.role?.name}
          </span>
        </div>
      </div>

      <div style={{ padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        
        {/* Admin Links */}
        {user.role?.name === ROLES.ADMIN && (
          <>
            <Link to="/admin/dashboard" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none' }}>
              Dashboard
            </Link>
            <Link to="/admin/users" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none' }}>
              Users
            </Link>
            <Link to="/admin/stores" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none' }}>
              Stores
            </Link>
          </>
        )}

        {/* Store Owner Links */}
        {user.role?.name === ROLES.STORE_OWNER && (
          <>
            <Link to="/owner/dashboard" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none' }}>
              My Store Dashboard
            </Link>
          </>
        )}

        {/* Normal User Links */}
        {user.role?.name === ROLES.USER && (
          <>
            <Link to="/user/dashboard" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none' }}>
              Stores & Ratings
            </Link>
          </>
        )}
      </div>

      <div style={{ padding: '2rem', borderTop: 'var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Link to="/profile" className="btn btn-secondary" style={{ width: '100%' }}>
          My Profile
        </Link>
        <button onClick={handleLogout} className="btn btn-danger" style={{ width: '100%' }}>
          Logout
        </button>
      </div>
    </div>
  );
};
