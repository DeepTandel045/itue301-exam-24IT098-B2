import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const AgentPanel = () => {
  const { role, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;

    const loadAgentData = async () => {
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();
        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch {
        setMessage('Failed to load agent workspace data.');
      } finally {
        setLoading(false);
      }
    };

    loadAgentData();
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleAdvanceStatus = async (parcel) => {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || 'Status update failed');
        return;
      }
      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
      setMessage(`Updated ${parcel.trackingId} → ${nextStatus}`);
    } catch {
      setMessage('Error updating parcel status.');
    }
  };

  const handleToggleHub = async (hubId) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || 'Hub toggle failed');
        return;
      }
      setHubs((prev) =>
        prev.map((h) => (h._id === data.hub._id ? data.hub : h))
      );
      setMessage(
        `${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Inactive'} (hub cache invalidated).`
      );
    } catch {
      setMessage('Error toggling hub status.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Panel — Parcel &amp; Hub Status Updates</h1>
          <p className="page-subtitle">
            Advance shipments sequentially and manage hub availability.
          </p>
        </div>
      </div>

      {message && <div className="alert-success">{message}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Loading agent tools...</span>
        </div>
      ) : (
        <div className="agent-sections">
          <section className="card">
            <h2>Parcel Status Queue</h2>
            {parcels.length === 0 ? (
              <p className="muted">No parcels available for status updates yet.</p>
            ) : (
              <div className="agent-list">
                {parcels.map((parcel) => {
                  const idx = FLOW.indexOf(parcel.status);
                  const nextStatus =
                    idx !== -1 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                  return (
                    <div key={parcel._id} className="agent-row">
                      <div className="agent-row-info">
                        <div>
                          <span className="tracking-id">{parcel.trackingId}</span>{' '}
                          <span className="muted">→ {parcel.destinationCity}</span>
                        </div>
                        <div className="agent-row-meta">
                          Status: <strong>{parcel.status}</strong> · {parcel.weightKg} kg ·{' '}
                          {parcel.serviceType} · ₹{parcel.charge}
                        </div>
                      </div>
                      {nextStatus ? (
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => handleAdvanceStatus(parcel)}
                        >
                          Move to {nextStatus}
                        </button>
                      ) : (
                        <span className="muted">Final state</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card">
            <h2>Hub Operational Controls</h2>
            <div className="agent-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="agent-row">
                  <div className="agent-row-info">
                    <div>
                      <strong>{hub.name}</strong>{' '}
                      <span className="muted">
                        ({hub.city} — {hub.pincode})
                      </span>
                    </div>
                    <div>
                      <span
                        className={`hub-badge ${
                          hub.isOperational ? 'operational' : 'inactive'
                        }`}
                      >
                        {hub.isOperational ? 'Operational' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    Toggle Status
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AgentPanel;
