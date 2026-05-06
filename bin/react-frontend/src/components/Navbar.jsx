import { useEffect, useState } from 'react';
import { getCurrentUser, logoutUser } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await getCurrentUser();
        if (response.authenticated) {
          setIsAuthenticated(true);
          setUser({ username: response.username });
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setIsAuthenticated(false);
      setUser(null);
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo" style={{ textDecoration: 'none', color: 'inherit' }}>
        <div style={{
          width: '40px',
          height: '40px',
          background: 'linear-gradient(135deg, #5B5FDE, #00D4FF)',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          boxShadow: '0 6px 20px rgba(91, 95, 222, 0.3)',
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        </div>
        EventSphere
      </Link>

      <div className="nav-links">
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>Browse Events</Link>

        {!loading && (
          <>
            {isAuthenticated ? (
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginLeft: '1rem', borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
                <Link to="/my-tickets" style={{ textDecoration: 'none', color: 'var(--primary)', fontWeight: '700' }}>
                  🎫 My Tickets
                </Link>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text)' }}>
                  Hi, {user?.username}
                </span>
                <button
                  onClick={handleLogout}
                  style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.95rem' }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginLeft: '1rem', borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
                <Link to="/login" style={{ textDecoration: 'none', color: 'inherit' }}>Login</Link>
                <Link to="/register" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', textDecoration: 'none', color: 'inherit' }}>Sign Up</Link>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
