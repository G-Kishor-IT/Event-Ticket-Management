import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyOtp, resendOtp, getOtpVerificationData } from '../services/api';
import Navbar from '../components/Navbar';

export default function OTPVerification() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [event, setEvent] = useState(null);
  const [validitySeconds, setValiditySeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getOtpVerificationData();
        if (data.success) {
          setBooking(data.booking);
          setEvent(data.event);
          setValiditySeconds(data.validitySeconds);
          setTimeLeft(data.validitySeconds);
        } else {
          setError(data.message || 'Failed to load OTP data');
          setTimeout(() => navigate('/'), 2000);
        }
      } catch (err) {
        setError('Error loading OTP verification page');
        console.error('Error:', err);
        setTimeout(() => navigate('/'), 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otp || otp.length === 0) {
      setError('Please enter the OTP');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const result = await verifyOtp(otp);

      if (result.success) {
        // OTP verified successfully
        navigate('/confirmation', { state: { booking: result.booking, event: result.event } });
      } else {
        setError(result.message || 'OTP verification failed');
      }
    } catch (err) {
      setError('Error verifying OTP');
      console.error('Error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setResending(true);
      setError(null);
      const result = await resendOtp();

      if (result.success) {
        setOtp('');
        setTimeLeft(result.validitySeconds);
        setError(null);
        alert(result.message);
      } else {
        setError(result.message || 'Failed to resend OTP');
      }
    } catch (err) {
      setError('Error resending OTP');
      console.error('Error:', err);
    } finally {
      setResending(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading OTP verification...</p>
        </div>
      </>
    );
  }

  if (!booking || !event) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--error)' }}>{error || 'OTP data not found'}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="hero animate-fade">
          <h1 style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>Verify Your Email</h1>
          <p style={{ fontSize: '1.1rem', color: '#718096' }}>
            We've sent a 6-digit OTP to <strong>{booking.email}</strong>
          </p>
        </div>

        {error && (
          <div
            className="alert alert-danger animate-fade"
            style={{
              maxWidth: '600px',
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
              <label htmlFor="otp" style={{ fontWeight: '700', color: '#1A202C', fontSize: '1.1rem' }}>
                Enter 6-Digit OTP
              </label>
              <input
                type="text"
                id="otp"
                className="form-control"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength="6"
                style={{
                  fontSize: '2rem',
                  fontWeight: '700',
                  letterSpacing: '1rem',
                  textAlign: 'center',
                  padding: '1.5rem',
                }}
                required
              />
            </div>

            {/* Timer */}
            <div
              style={{
                textAlign: 'center',
                padding: '1rem',
                marginBottom: '2rem',
                background: timeLeft < 60 ? 'rgba(255, 0, 0, 0.05)' : 'rgba(16, 185, 129, 0.05)',
                borderRadius: '0.75rem',
                border: `1px solid ${timeLeft < 60 ? 'rgba(255, 0, 0, 0.1)' : 'rgba(16, 185, 129, 0.1)'}`,
              }}
            >
              <p style={{ fontSize: '0.85rem', color: '#718096', margin: '0 0 0.5rem' }}>
                OTP expires in
              </p>
              <p
                style={{
                  fontSize: '2rem',
                  fontWeight: '900',
                  color: timeLeft < 60 ? 'var(--error)' : 'var(--success)',
                  margin: '0',
                }}
              >
                {formatTime(timeLeft)}
              </p>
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
              {submitting ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#718096' }}>
              <p style={{ margin: '0 0 1rem' }}>Didn't receive the OTP?</p>
              <button
                type="button"
                onClick={handleResendOtp}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  cursor: resending ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  textDecoration: 'underline',
                  opacity: resending ? 0.6 : 1,
                }}
                disabled={resending}
              >
                {resending ? 'Resending...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
