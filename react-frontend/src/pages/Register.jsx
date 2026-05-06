import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser, getCurrentUser } from '../services/api';
import Navbar from '../components/Navbar';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
  });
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username || !formData.password || !formData.email) {
      setError('Please fill all required fields');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const result = await registerUser(formData);

      if (result.success) {
        alert(result.message);
        navigate('/login');
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (err) {
      setError('Error during registration');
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
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Create Account</h1>
          <p style={{ fontSize: '1.1rem', color: '#718096', maxWidth: '500px', margin: '0 auto' }}>
            Join our community to book tickets for upcoming departmental events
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
              <label htmlFor="fullName" style={{ fontWeight: '700', color: '#1A202C' }}>
                Full Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                className="form-control"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" style={{ fontWeight: '700', color: '#1A202C' }}>
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                placeholder="john@company.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="username" style={{ fontWeight: '700', color: '#1A202C' }}>
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="form-control"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleInputChange}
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
                name="password"
                className="form-control"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleInputChange}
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
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>

            <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#718096' }}>
              Already have an account?{' '}
              <a
                href="/login"
                style={{
                  color: 'var(--primary)',
                  textDecoration: 'none',
                  fontWeight: '700',
                }}
              >
                Login
              </a>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}
