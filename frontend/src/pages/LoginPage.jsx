import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const LoginPage = () => {
  const { login, token, role, customer } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return (
      <div className="auth-wrapper">
        <div className="card card-elevated auth-card">
          <div className="auth-header">
            <h1>Welcome back, {customer?.name || 'User'}</h1>
            <p className="page-subtitle">
              Signed in as <strong>{role}</strong>. Jump straight to your dashboard.
            </p>
          </div>
          <div className="demo-actions">
            {role === 'agent' ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate('/agent')}
              >
                Open Agent Panel
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate('/my-parcels')}
                >
                  View My Parcels
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => navigate('/book')}
                >
                  Book a Parcel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const fillDemoCredentials = (type) => {
    setIsRegister(false);
    setError('');
    if (type === 'customer') {
      setEmail('customer@swiftparcel.in');
      setPassword('Customer123!');
    } else {
      setEmail('agent@swiftparcel.in');
      setPassword('Agent123!');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const payload = isRegister
      ? { name, email, password, phone }
      : { email, password };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      login({
        customer: data.customer,
        token: data.token,
        role: data.role || data.customer?.role,
      });

      const userRole = data.role || data.customer?.role;
      navigate(userRole === 'agent' ? '/agent' : '/my-parcels');
    } catch {
      setError('Unable to reach server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card card-elevated auth-card">
        <div className="auth-header">
          <h1>{isRegister ? 'Create Account' : 'Sign in to SwiftParcel'}</h1>
          <p className="page-subtitle">
            {isRegister
              ? 'Register as a customer to book and track regional deliveries.'
              : 'Book shipments, track live status, and manage hub operations.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`auth-tab${!isRegister ? ' active' : ''}`}
            onClick={() => {
              setIsRegister(false);
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`auth-tab${isRegister ? ' active' : ''}`}
            onClick={() => {
              setIsRegister(true);
              setError('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {isRegister && (
            <div className="form-row">
              <label className="form-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Deep Tandel"
                  required
                />
              </label>

              <label className="form-field">
                <span>Phone</span>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </label>
            </div>
          )}

          <label className="form-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </label>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isRegister
              ? 'Create Customer Account'
              : 'Sign In'}
          </button>
        </form>

        {!isRegister && (
          <div className="demo-box">
            <div className="demo-box-title">Quick Demo Accounts</div>
            <div className="demo-actions">
              <button
                type="button"
                className="btn-chip"
                onClick={() => fillDemoCredentials('customer')}
              >
                Fill Customer Demo
              </button>
              <button
                type="button"
                className="btn-chip"
                onClick={() => fillDemoCredentials('agent')}
              >
                Fill Agent Demo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
