import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const publicInitial = {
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
};

export default function Appointments() {
  const { user } = useAuth();
  const [form, setForm] = useState(publicInitial);
  const [appointments, setAppointments] = useState([]);
  const [notice, setNotice] = useState('');

  async function loadAppointments() {
    const { data } = await api.get('/appointments');
    setAppointments(data.appointments);
  }

  useEffect(() => {
    if (user) {
      setForm((current) => ({ ...current, hostEmail: current.hostEmail || user.email, organization: current.organization || user.organization }));
    }
    loadAppointments();
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();
    await api.post('/appointments/public-request', form);
    setForm(publicInitial);
    setNotice('Appointment request submitted.');
    loadAppointments();
  }

  async function updateStatus(id, status) {
    await api.patch(`/appointments/${id}/status`, { status });
    loadAppointments();
  }

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Scheduling</span>
          <h2>Appointments</h2>
          <p>Invite visitors, review pending requests, and approve arrivals for pass issuance.</p>
        </div>
      </div>

      <div className="two-column">
        <form className="panel glass form-grid" onSubmit={handleSubmit}>
          <h3>Public request / host invite</h3>
          <label>Visitor name<input value={form.visitor.fullName} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, fullName: e.target.value } })} /></label>
          <label>Visitor email<input type="email" value={form.visitor.email} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, email: e.target.value } })} /></label>
          <label>Phone<input value={form.visitor.phone} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, phone: e.target.value } })} /></label>
          <label>Purpose<input value={form.visitor.purpose} onChange={(e) => setForm({ ...form, visitor: { ...form.visitor, purpose: e.target.value } })} /></label>
          <label>Host email<input type="email" value={form.hostEmail} onChange={(e) => setForm({ ...form, hostEmail: e.target.value })} /></label>
          <label>Scheduled at<input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} /></label>
          <label>Organization<input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} /></label>
          <label>Note<textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
          {notice ? <div className="success-banner">{notice}</div> : null}
          <button className="primary-button" type="submit">Submit request</button>
        </form>

        <div className="panel glass">
          <div className="panel-header">
            <h3>Appointment queue</h3>
          </div>
          <div className="stack-list">
            {appointments.map((appointment) => (
              <article key={appointment._id} className="list-card">
                <strong>{appointment.visitor?.fullName}</strong>
                <span>{appointment.organization}</span>
                <small>{new Date(appointment.scheduledAt).toLocaleString()} · {appointment.status}</small>
                <div className="button-row">
                  <button className="secondary-button" type="button" onClick={() => updateStatus(appointment._id, 'approved')}>Approve</button>
                  <button className="secondary-button" type="button" onClick={() => updateStatus(appointment._id, 'rejected')}>Reject</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
