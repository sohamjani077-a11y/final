import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { email: 'admin@acme.com', password: 'Password123!' },
  { email: 'security@acme.com', password: 'Password123!' },
  { email: 'employee@acme.com', password: 'Password123!' }
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card glass">
        <div className="hero-copy">
          <span className="eyebrow">Visitor Pass Management</span>
          <h1>Secure entry, zero paper registers.</h1>
          <p>
            Register visitors, issue QR passes, approve appointments, and log check-ins from one dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="admin@acme.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Password123!"
              required
            />
          </label>
          {error ? <div className="error-banner">{error}</div> : null}
          <button className="primary-button" disabled={busy} type="submit">
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="quick-actions">
          <h3>Demo accounts</h3>
          <div className="chip-row">
            {demoAccounts.map((account) => (
              <button
                type="button"
                key={account.email}
                className="chip"
                onClick={() => setForm(account)}
              >
                {account.email}
              </button>
            ))}
          </div>
        </div>

        <div className="auth-footer">
          <Link to="/pre-register">Visitor pre-registration</Link>
          <span>Need to create the first admin? Use the seed data or call the protected register route.</span>
        </div>
      </div>
    </div>
  );
}
