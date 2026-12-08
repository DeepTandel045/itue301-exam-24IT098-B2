import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (data.hubs.length > 0) {
            setOriginHubId(data.hubs[0]._id);
          }
        }
      } catch {
        setError('Failed to load regional hubs.');
      } finally {
        setHubsLoading(false);
      }
    };

    fetchHubs();
  }, []);

  // Derived directly during render (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const validWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const isWeightOutOfRange =
    weightKg !== '' && (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30);
  const estimatedCharge =
    validWeight >= 0.1 && validWeight <= 30
      ? Math.round((50 + 20 * validWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);

    if (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not book parcel.');
        return;
      }

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Network error while booking parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Select an operational origin hub and get an instant shipping quote.
          </p>
        </div>
        <Link to="/my-parcels" className="btn-outline">
          View My Parcels
        </Link>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {bookedParcel && (
        <div className="alert-success">
          Parcel booked! Tracking ID: <strong>{bookedParcel.trackingId}</strong> — Final
          Charge: <strong>₹{bookedParcel.charge}</strong>.{' '}
          <Link to="/my-parcels" style={{ color: '#15803d', fontWeight: 700 }}>
            Track in My Parcels →
          </Link>
        </div>
      )}

      <div className="book-grid">
        <div className="card card-elevated">
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="form-field">
              <span>Origin Hub</span>
              {hubsLoading ? (
                <p className="muted" style={{ margin: 0 }}>
                  Loading available hubs...
                </p>
              ) : (
                <select
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  required
                >
                  <option value="">-- Select Origin Hub --</option>
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode})
                      {hub.isOperational ? '' : ' [Inactive]'}
                    </option>
                  ))}
                </select>
              )}
            </label>

            <label className="form-field">
              <span>Destination City</span>
              <input
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai, Pune, Delhi"
                required
              />
            </label>

            <div className="form-row">
              <label className="form-field">
                <span>Weight (kg) (0.1 – 30 kg)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
                {isWeightOutOfRange && (
                  <small style={{ color: '#b91c1c', fontWeight: 500 }}>
                    Weight must be between 0.1 kg and 30 kg.
                  </small>
                )}
              </label>

              <label className="form-field">
                <span>Service Type</span>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard (1.0×)</option>
                  <option value="express">Express (1.5×)</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || isWeightOutOfRange}
            >
              {submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <h2 className="summary-title">Fare Estimate</h2>

          <div className="estimate-box">
            <span className="estimate-label">Estimated charge: ₹{estimatedCharge}</span>
            <span className="estimate-amount">₹{estimatedCharge}</span>
          </div>

          <ul className="summary-list">
            <li>
              <span>Base Handling Fee</span>
              <strong>₹50</strong>
            </li>
            <li>
              <span>Weight Charge (₹20 × {validWeight || 0} kg)</span>
              <strong>₹{Math.round(20 * validWeight)}</strong>
            </li>
            <li>
              <span>Service Multiplier</span>
              <strong>{serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}</strong>
            </li>
            <li>
              <span>Selected Hub</span>
              <strong>
                {selectedHub
                  ? `${selectedHub.city} (${selectedHub.isOperational ? 'Operational' : 'Inactive'})`
                  : 'None'}
              </strong>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
};

export default BookParcelPage;
