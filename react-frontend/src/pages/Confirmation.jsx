import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Confirmation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { booking, event } = location.state || {};

  if (!booking || !event) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>No booking confirmation found.</p>
          <button
            onClick={() => navigate('/')}
            className="btn btn-primary"
            style={{ marginTop: '1rem', border: 'none', cursor: 'pointer' }}
          >
            Back to Events
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="animate-fade" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
          <h1 style={{ fontSize: '2.8rem', marginBottom: '1rem', color: 'var(--success)' }}>
            Booking Confirmed!
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#718096', maxWidth: '600px', margin: '0 auto' }}>
            Your ticket booking has been successfully confirmed. Check your email for your booking details.
          </p>
        </div>

        <div
          className="form-card animate-fade"
          style={{
            maxWidth: '600px',
            margin: '0 auto',
            backgroundColor: 'white',
            borderRadius: '1rem',
            border: '1px solid #E2E8F0',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', color: '#1A202C', fontWeight: '800' }}>
              Booking Summary
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '2rem',
                marginBottom: '2rem',
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: '#718096',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  Event Name
                </p>
                <p style={{ fontSize: '1rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                  {event.name}
                </p>
              </div>

              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: '#718096',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  Booking ID
                </p>
                <p
                  style={{
                    fontSize: '1rem',
                    color: '#1A202C',
                    fontWeight: '700',
                    margin: '0',
                    fontFamily: 'monospace',
                  }}
                >
                  #{booking.id}
                </p>
              </div>

              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: '#718096',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  Attendee Name
                </p>
                <p style={{ fontSize: '1rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                  {booking.userName}
                </p>
              </div>

              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: '#718096',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  Number of Tickets
                </p>
                <p style={{ fontSize: '1rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                  {booking.numberOfTickets}
                </p>
              </div>

              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: '#718096',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  Email Address
                </p>
                <p style={{ fontSize: '1rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                  {booking.email}
                </p>
              </div>

              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: '#718096',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  Total Amount
                </p>
                <p
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: '900',
                    background: 'linear-gradient(135deg, #5B5FDE, #00D4FF)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    margin: '0',
                  }}
                >
                  {booking.totalAmount === 0 ? 'FREE' : `₹${booking.totalAmount}`}
                </p>
              </div>
            </div>

            <div
              style={{
                padding: '1.5rem',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(52, 211, 153, 0.05))',
                borderRadius: '0.75rem',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                marginBottom: '2rem',
              }}
            >
              <p
                style={{
                  margin: '0',
                  color: '#047857',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                }}
              >
                ✓ A confirmation email has been sent to <strong>{booking.email}</strong>. Check your inbox and spam folder.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={() => navigate('/my-tickets')}
                className="btn btn-primary"
                style={{
                  flex: 1,
                  padding: '1rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '700',
                }}
              >
                View My Tickets
              </button>
              <button
                onClick={() => navigate('/')}
                className="btn btn-secondary"
                style={{
                  flex: 1,
                  padding: '1rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '700',
                }}
              >
                Browse More Events
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
