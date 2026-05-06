import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyTickets } from '../services/api';
import Navbar from '../components/Navbar';

export default function MyTickets() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const data = await getMyTickets();
        if (data.success) {
          setBookings(data.bookings);
        } else {
          setError(data.message || 'Failed to load tickets');
        }
      } catch (err) {
        setError('Error loading tickets');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading your tickets...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--error)' }}>{error}</p>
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
        <div className="hero animate-fade">
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🎫 My Tickets</h1>
          <p style={{ fontSize: '1.1rem', color: '#718096' }}>
            View and manage your event bookings
          </p>
        </div>

        {bookings.length === 0 ? (
          <div
            className="no-tickets animate-fade"
            style={{
              textAlign: 'center',
              padding: '3rem 2rem',
              background: '#F5F7FB',
              borderRadius: '1rem',
              border: '2px dashed #E2E8F0',
              color: '#718096',
            }}
          >
            <svg
              width="60"
              height="60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ marginBottom: '1rem', color: '#CBD5E0' }}
            >
              <rect x="3" y="5" width="18" height="14" rx="2"></rect>
              <path d="M7 5h10"></path>
            </svg>
            <p style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              No bookings yet
            </p>
            <p style={{ fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Start booking tickets for upcoming events
            </p>
            <button
              onClick={() => navigate('/')}
              className="btn btn-primary"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              Browse Events
            </button>
          </div>
        ) : (
          <>
            <div
              className="section-header"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                margin: '2.5rem 0 1.5rem',
                paddingBottom: '1rem',
                borderBottom: '2px solid #E2E8F0',
              }}
            >
              <h2
                style={{
                  fontSize: '1.5rem',
                  color: '#1A202C',
                  fontWeight: '800',
                  margin: '0',
                }}
              >
                Your Bookings
              </h2>
              <div
                style={{
                  background: 'linear-gradient(135deg, #5B5FDE, #00D4FF)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '0.9rem',
                }}
              >
                {bookings.length}
              </div>
            </div>

            <div
              className="tickets-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem',
              }}
            >
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="ticket-card"
                  style={{
                    background: 'white',
                    borderRadius: '1rem',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  {/* Ticket Header */}
                  <div
                    style={{
                      padding: '1.5rem',
                      background: 'linear-gradient(135deg, #5B5FDE, #4A4FCC)',
                      color: 'white',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <h3 style={{ margin: '0', fontSize: '1.1rem', fontWeight: '800', flex: 1 }}>
                      {booking.eventName}
                    </h3>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '0.5rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        whiteSpace: 'nowrap',
                        background: 'rgba(255, 255, 255, 0.2)',
                        color: '#E0F2FE',
                        border: '1px solid rgba(255, 255, 255, 0.4)',
                      }}
                    >
                      {booking.otpVerified ? 'Confirmed' : 'Pending'}
                    </span>
                  </div>

                  {/* Ticket Body */}
                  <div style={{ padding: '1.5rem' }}>
                    <div
                      style={{
                        marginBottom: '1.25rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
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
                            margin: '0 0 0.5rem',
                          }}
                        >
                          Booking ID
                        </p>
                        <p
                          style={{
                            fontSize: '0.95rem',
                            color: '#1A202C',
                            fontWeight: '700',
                            margin: '0',
                            fontFamily: 'monospace',
                          }}
                        >
                          #{booking.id}
                        </p>
                      </div>
                    </div>

                    {/* Booking Details */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <p
                        style={{
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          color: '#718096',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          margin: '0 0 0.25rem',
                        }}
                      >
                        Attendee
                      </p>
                      <p style={{ fontSize: '0.95rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                        {booking.userName}
                      </p>
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                      <p
                        style={{
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          color: '#718096',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          margin: '0 0 0.25rem',
                        }}
                      >
                        Department
                      </p>
                      <p style={{ fontSize: '0.95rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                        {booking.department}
                      </p>
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                      <p
                        style={{
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          color: '#718096',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          margin: '0 0 0.25rem',
                        }}
                      >
                        Number of Tickets
                      </p>
                      <p style={{ fontSize: '0.95rem', color: '#1A202C', fontWeight: '700', margin: '0' }}>
                        {booking.numberOfTickets} {booking.numberOfTickets === 1 ? 'Ticket' : 'Tickets'}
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
                          margin: '0 0 0.25rem',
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
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
