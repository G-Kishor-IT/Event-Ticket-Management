import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById } from '../services/api';
import Navbar from '../components/Navbar';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const eventData = await getEventById(id);
        setEvent(eventData);
      } catch (err) {
        setError('Failed to load event details');
        console.error('Error fetching event:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading event details...</p>
        </div>
      </>
    );
  }

  if (error || !event) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--error)' }}>{error || 'Event not found'}</p>
          <button
            onClick={() => navigate('/')}
            className="btn btn-primary"
            style={{ marginTop: '1rem' }}
          >
            Back to Events
          </button>
        </div>
      </>
    );
  }

  const handleBookNow = () => {
    if (event.availableTickets > 0) {
      navigate(`/booking/${event.id}`);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: '900px' }}>
        <div className="hero animate-fade" style={{ textAlign: 'left', marginBottom: '3rem' }}>
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
            style={{
              marginBottom: '2rem',
              padding: '0.6rem 1.2rem',
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: 'transparent',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back to Events
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <span
              className="badge badge-primary"
              style={{
                background: 'linear-gradient(135deg, rgba(91, 95, 222, 0.1), rgba(0, 212, 255, 0.05))',
                color: '#5B5FDE',
                border: '1px solid rgba(91, 95, 222, 0.15)',
              }}
            >
              {event.department}
            </span>
            {event.availableTickets === 0 && (
              <span
                className="badge"
                style={{
                  background: '#FFE8E8',
                  color: '#C00000',
                  border: '1px solid #FFB3B3',
                  fontWeight: '700',
                }}
              >
                SOLD OUT
              </span>
            )}
          </div>

          <h1 style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>{event.name}</h1>
          <p style={{ fontSize: '1.1rem', maxWidth: '100%', color: '#718096' }}>
            {event.description}
          </p>
        </div>

        <div className="animate-fade" style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '3rem' }}>
          <div style={{ padding: '0' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.35rem', color: '#1A202C', fontWeight: '800' }}>
              Event Information
            </h3>
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                padding: '2.5rem',
                borderRadius: '1rem',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Location */}
                <div>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#718096', fontWeight: '700', letterSpacing: '0.05em' }}>
                    📍 Location & Venue
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#1A202C', fontWeight: '700', marginTop: '0.5rem', fontSize: '1rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <span>{event.venue}</span>
                  </div>
                </div>

                {/* Date & Time */}
                <div>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#718096', fontWeight: '700', letterSpacing: '0.05em' }}>
                    📅 Date & Time
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#1A202C', fontWeight: '700', marginTop: '0.5rem', fontSize: '1rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>{event.date} at {event.time}</span>
                  </div>
                </div>

                {/* Availability */}
                <div>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#718096', fontWeight: '700', letterSpacing: '0.05em' }}>
                    🎟️ Availability
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#1A202C', fontWeight: '700', marginTop: '0.5rem', fontSize: '1rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <span>{event.availableTickets} spots remaining out of {event.totalTickets} total</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Maps */}
            <h3 style={{ margin: '3rem 0 1.5rem', fontSize: '1.35rem', color: '#1A202C', fontWeight: '800' }}>
              📍 Event Location
            </h3>
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                padding: '1.5rem',
                borderRadius: '1rem',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
            >
              <iframe
                src={`https://www.google.com/maps?q=${encodeURIComponent(event.venue)}&output=embed`}
                width="100%"
                height="300"
                style={{ border: '0', borderRadius: '10px' }}
                allowFullScreen=""
                loading="lazy"
              ></iframe>
              <div
                style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.1), rgba(52, 168, 83, 0.1))',
                  borderRadius: '0.75rem',
                  border: '1px solid rgba(66, 133, 244, 0.2)',
                }}
              >
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    textDecoration: 'none',
                    color: '#4285F4',
                    fontWeight: '600',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span>Open full map on Google Maps →</span>
                </a>
              </div>
            </div>
          </div>

          {/* Booking Card */}
          <div>
            <div
              className="card"
              style={{
                position: 'sticky',
                top: '120px',
                borderRadius: '1rem',
                backgroundColor: 'white',
                padding: '2rem',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#718096', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Price per Ticket
                  </span>
                  <div
                    style={{
                      fontSize: '2.2rem',
                      fontWeight: '900',
                      background: 'linear-gradient(135deg, #5B5FDE, #00D4FF)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      marginTop: '0.5rem',
                    }}
                  >
                    {event.ticketPrice === 0 ? 'FREE' : `₹${event.ticketPrice}`}
                  </div>
                </div>

                <div
                  style={{
                    padding: '1.5rem',
                    background: 'linear-gradient(135deg, rgba(91, 95, 222, 0.1), rgba(0, 212, 255, 0.05))',
                    borderRadius: '0.75rem',
                    border: '1px solid rgba(91, 95, 222, 0.1)',
                  }}
                >
                  <div style={{ fontSize: '0.85rem', color: '#718096', fontWeight: '700' }}>
                    Available Spots
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1A202C', marginTop: '0.5rem' }}>
                    {event.availableTickets} / {event.totalTickets}
                  </div>
                </div>

                <button
                  onClick={handleBookNow}
                  disabled={event.availableTickets === 0}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '1rem',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: event.availableTickets > 0 ? 'pointer' : 'not-allowed',
                    opacity: event.availableTickets > 0 ? 1 : 0.6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.75rem',
                    border: 'none',
                    borderRadius: '0.75rem',
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    color: 'white',
                    marginTop: '1rem',
                  }}
                >
                  {event.availableTickets > 0 ? (
                    <>
                      Book Now
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </>
                  ) : (
                    'Sold Out'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
