import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById, createBooking } from '../services/api';
import Navbar from '../components/Navbar';

export default function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    department: '',
    numberOfTickets: 1,
  });

  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const eventData = await getEventById(id);
        setEvent(eventData);
        setTotalPrice(eventData.ticketPrice);
      } catch (err) {
        setError('Failed to load event');
        console.error('Error fetching event:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'numberOfTickets' ? parseInt(value) : value,
    }));

    // Update total price
    if (name === 'numberOfTickets' && event) {
      setTotalPrice(parseInt(value) * event.ticketPrice);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.userName || !formData.email || !formData.department || formData.numberOfTickets <= 0) {
      setError('Please fill all fields');
      return;
    }

    try {
      setSubmitting(true);
      const result = await createBooking({
        eventId: id,
        ...formData,
      });

      if (result.success) {
        // Redirect to OTP verification
        navigate('/otp-verification');
      } else {
        setError(result.message || 'Booking failed');
      }
    } catch (err) {
      setError('Failed to create booking');
      console.error('Error creating booking:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearForm = () => {
    setFormData({
      userName: '',
      email: '',
      department: '',
      numberOfTickets: 1,
    });
    setTotalPrice(event?.ticketPrice || 0);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading booking form...</p>
        </div>
      </>
    );
  }

  if (!event) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--error)' }}>{error || 'Event not found'}</p>
          <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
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
          <h1 style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>Complete Your Booking</h1>
          <p style={{ fontSize: '1.1rem', color: '#718096' }}>{event.name}</p>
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

        <div className="form-card animate-fade">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="userName" style={{ fontWeight: '700', color: '#1A202C' }}>
                Full Name
              </label>
              <input
                type="text"
                id="userName"
                name="userName"
                className="form-control"
                placeholder="e.g. John Doe"
                value={formData.userName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" style={{ fontWeight: '700', color: '#1A202C' }}>
                Corporate Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                placeholder="jane@company.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="department" style={{ fontWeight: '700', color: '#1A202C' }}>
                Your Department
              </label>
              <select
                id="department"
                name="department"
                className="form-control"
                value={formData.department}
                onChange={handleInputChange}
                required
              >
                <option value="">Choose department</option>
                <option value="IT">Information Technology</option>
                <option value="HR">Human Resources</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Operations">Operations</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="numberOfTickets" style={{ fontWeight: '700', color: '#1A202C' }}>
                Number of Tickets
              </label>
              <input
                type="number"
                id="numberOfTickets"
                name="numberOfTickets"
                className="form-control"
                min="1"
                max={event.availableTickets}
                value={formData.numberOfTickets}
                onChange={handleInputChange}
                required
              />
              <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: '#718096', fontWeight: '500' }}>
                Only {event.availableTickets} spots left for this event
              </p>
            </div>

            <div
              style={{
                background: 'linear-gradient(135deg, rgba(91, 95, 222, 0.05), rgba(0, 212, 255, 0.05))',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                marginBottom: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: '1px solid rgba(91, 95, 222, 0.1)',
              }}
            >
              <span style={{ fontWeight: '700', color: '#718096' }}>Estimated Total</span>
              <span
                style={{
                  fontSize: '1.5rem',
                  fontWeight: '900',
                  background: 'linear-gradient(135deg, #5B5FDE, #00D4FF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {event.ticketPrice === 0 ? 'FREE' : `₹${totalPrice}`}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearForm}
                style={{ flex: 1, border: 'none', cursor: 'pointer' }}
              >
                Clear Form
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 2, border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.6 : 1 }}
                disabled={submitting}
              >
                {submitting ? 'Processing...' : 'Confirm Reservation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
