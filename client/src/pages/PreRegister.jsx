import { useState } from 'react';
import api from '../api';

export default function PreRegister() {
  const [form, setForm] = useState({
    visitor: {
      fullName: '',
      email: '',
      phone: '',
      company: '',
      purpose: '',
      idNumber: ''
    },
    hostEmail: '',
    scheduledAt: '',
    organization: '',
    note: ''
  });
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    await api.post('/appointments/public-request', form);
    setMessage('Your visitor request has been submitted. Wait for approval and digital pass issuance.');
  }

  return (
    <div className="auth-screen pre-register-screen">
      <div className="auth-card glass wide-card">
        <div className="hero-copy">
          <span className="eyebrow">Visitor self-service</span>
          <h1>Pre-register before arrival.</h1>
          <p>Submit visitor details and host information to speed up approval at the front desk.</p>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>Full name<input value={form.visitor.fullName} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, fullName: e.target.value } })} /></label>
          <label>Email<input type="email" value={form.visitor.email} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, email: e.target.value } })} /></label>
          <label>Phone<input value={form.visitor.phone} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, phone: e.target.value } })} /></label>
          <label>Purpose<input value={form.visitor.purpose} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, purpose: e.target.value } })} /></label>
          <label>Host email<input type="email" value={form.hostEmail} onChange={(e) => setForm({ ...form, hostEmail: e.target.value })} /></label>
          <label>Visit time<input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} /></label>
          <label>Organization<input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} /></label>
          <label>Note<textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
          {message ? <div className="success-banner">{message}</div> : null}
          <button className="primary-button" type="submit">Submit request</button>
        </form>
      </div>
    </div>
  );
}
