import { useEffect, useState } from 'react';
import { getEvents } from '../services/api';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const eventsData = await getEvents();
        setEvents(eventsData);
      } catch (err) {
        setError('Failed to load events');
        console.error('Error fetching events:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <>
      <Navbar />
      <div className="container">
        <section className="hero animate-fade">
          <span
            className="badge badge-primary"
            style={{
              background: 'linear-gradient(135deg, rgba(91, 95, 222, 0.1), rgba(0, 212, 255, 0.1))',
              color: 'var(--primary)',
              border: '1px solid rgba(91, 95, 222, 0.2)',
              fontWeight: '700',
            }}
          >
            ✨ Department Portal
          </span>
          <h1>Discover Upcoming Events</h1>
          <p style={{ fontSize: '1.1rem', maxWidth: '700px' }}>
            Connect with colleagues through professional seminars, team workshops, and social gatherings. Secure your spot for upcoming departmental events.
          </p>
        </section>

        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>Loading events...</p>
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--error)' }}>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#718096' }}>
            <p>No events available at the moment.</p>
          </div>
        )}

        {!loading && !error && (
          <div className="event-grid">
            {events.map((event) => (
              <div
                key={event.id}
                className={`card animate-fade ${event.availableTickets === 0 ? 'sold-out' : ''}`}
              >
                <div className="card-header"></div>
                <div className="card-body">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <span
                      className="badge badge-primary"
                      style={{
                        background: 'linear-gradient(135deg, rgba(91, 95, 222, 0.1), rgba(0, 212, 255, 0.05))',
                        color: 'var(--primary)',
                        border: '1px solid rgba(91, 95, 222, 0.15)',
                      }}
                    >
                      {event.department}
                    </span>
                    {event.ticketPrice === 0 && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          color: 'var(--success)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        FREE
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => navigate(`/event/${event.id}`)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '0',
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left',
                    }}
                  >
                    <h2 className="card-title" style={{ cursor: 'pointer', color: 'var(--primary)' }}>
                      {event.name}
                    </h2>
                  </button>

                  <div className="card-meta">
                    <div className="meta-item">
                      <span className="meta-label">📍 Venue</span>
                      <span className="meta-value">{event.venue}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">📅 Date</span>
                      <span className="meta-value">{event.date}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">⏰ Time</span>
                      <span className="meta-value">{event.time}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">🎟️ Spots</span>
                      <span className="meta-value">
                        {event.availableTickets}/{event.totalTickets}
                      </span>
                    </div>
                  </div>

                  <iframe
                    src={`https://www.google.com/maps?q=${encodeURIComponent(event.venue)}&output=embed`}
                    width="100%"
                    height="200"
                    style={{ border: '0', borderRadius: '10px', marginTop: '12px' }}
                    loading="lazy"
                  ></iframe>
                </div>

                <div className="card-footer">
                  <div className="price-tag">
                    <span
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      Price
                    </span>
                    <div
                      style={{
                        fontSize: '1.5rem',
                        fontWeight: '900',
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      {event.ticketPrice === 0 ? 'FREE' : `₹${event.ticketPrice}`}
                    </div>
                  </div>

                  {event.availableTickets > 0 ? (
                    <button
                      onClick={() => navigate(`/booking/${event.id}`)}
                      className="btn btn-primary"
                      style={{
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        justifyContent: 'center',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Book Now
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </button>
                  ) : (
                    <button className="btn btn-secondary" disabled style={{ opacity: '0.6', cursor: 'not-allowed' }}>
                      Sold Out
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
