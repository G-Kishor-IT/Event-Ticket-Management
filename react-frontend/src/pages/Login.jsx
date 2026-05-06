import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../services/api';
import Navbar from '../components/Navbar';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await getCurrentUser();
        if (user.authenticated) {
          navigate('/');
        }
      } catch (err) {
        console.error('Error checking auth:', err);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError('Please enter username and password');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      // Use traditional form submission for Spring Security login
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const response = await fetch('/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      // Spring Security redirects to /?error=true on failure
      // Success redirect is typically to /
      if (response.ok || response.redirected) {
        // Redirect was successful
        navigate('/');
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Error logging in');
      console.error('Error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="hero animate-fade">
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Login to EventSphere</h1>
          <p style={{ fontSize: '1.1rem', color: '#718096', maxWidth: '500px', margin: '0 auto' }}>
            Access your bookings and manage your tickets
          </p>
        </div>

        {error && (
          <div
            className="alert alert-danger animate-fade"
            style={{
              maxWidth: '500px',
              margin: '0 auto 2rem',
              padding: '1rem 1.25rem',
              background: '#FFE8E8',
              border: '1px solid #FFB3B3',
              color: '#C00000',
              borderRadius: '0.75rem',
              fontWeight: '600',
            }}
          >
            {error}
          </div>
        )}

        <div className="form-card animate-fade" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username" style={{ fontWeight: '700', color: '#1A202C' }}>
                Username
              </label>
              <input
                type="text"
                id="username"
                className="form-control"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" style={{ fontWeight: '700', color: '#1A202C' }}>
                Password
              </label>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '1rem',
                fontWeight: '700',
                border: 'none',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.6 : 1,
              }}
              disabled={submitting}
            >
              {submitting ? 'Logging in...' : 'Login'}
            </button>

            <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#718096' }}>
              Don't have an account?{' '}
              <a
                href="/register"
                style={{
                  color: 'var(--primary)',
                  textDecoration: 'none',
                  fontWeight: '700',
                }}
              >
                Sign Up
              </a>
            </p>
          </form>

          <div
            style={{
              marginTop: '2rem',
              paddingTop: '2rem',
              borderTop: '1px solid #E2E8F0',
              textAlign: 'center',
              fontSize: '0.85rem',
              color: '#718096',
            }}
          >
            <p style={{ margin: '0 0 0.5rem' }}>
              <strong>Demo Credentials:</strong>
            </p>
            <p style={{ margin: '0' }}>Username: admin | Password: admin123</p>
          </div>
        </div>
      </div>
    </>
  );
}
