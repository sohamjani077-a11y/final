import { useEffect, useState } from 'react';
import api from '../api';

const initialIssue = {
  appointmentId: '',
  visitorId: '',
  validHours: 8
};

export default function Passes() {
  const [data, setData] = useState({ passes: [], appointments: [], visitors: [] });
  const [form, setForm] = useState(initialIssue);

  async function loadData() {
    const [passesRes, appointmentsRes, visitorsRes] = await Promise.all([
      api.get('/passes'),
      api.get('/appointments'),
      api.get('/visitors')
    ]);
    setData({
      passes: passesRes.data.passes,
      appointments: appointmentsRes.data.appointments,
      visitors: visitorsRes.data.visitors
    });
  }

  useEffect(() => {
    loadData();
  }, []);

  async function issuePass(event) {
    event.preventDefault();
    await api.post('/passes/issue', form);
    setForm(initialIssue);
    loadData();
  }

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Pass issuance</span>
          <h2>QR Passes</h2>
          <p>Issue digital badges, inspect QR artifacts, and download the PDF pass.</p>
        </div>
      </div>

      <div className="two-column">
        <form className="panel glass form-grid" onSubmit={issuePass}>
          <h3>Issue pass</h3>
          <label>
            Appointment
            <select value={form.appointmentId} onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}>
              <option value="">Select appointment</option>
              {data.appointments.map((appointment) => (
                <option key={appointment._id} value={appointment._id}>
                  {appointment.visitor?.fullName} · {appointment.organization}
                </option>
              ))}
            </select>
          </label>
          <label>
            Or visitor
            <select value={form.visitorId} onChange={(e) => setForm({ ...form, visitorId: e.target.value })}>
              <option value="">Select visitor</option>
              {data.visitors.map((visitor) => (
                <option key={visitor._id} value={visitor._id}>
                  {visitor.fullName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Valid hours
            <input type="number" value={form.validHours} onChange={(e) => setForm({ ...form, validHours: Number(e.target.value) })} />
          </label>
          <button className="primary-button" type="submit">Generate pass</button>
        </form>

        <div className="panel glass">
          <div className="panel-header">
            <h3>Issued passes</h3>
          </div>
          <div className="stack-list">
            {data.passes.map((pass) => (
              <article key={pass._id} className="list-card pass-card">
                <div>
                  <strong>{pass.passCode}</strong>
                  <span>{pass.visitor?.fullName}</span>
                  <small>Status: {pass.status} · Valid until {new Date(pass.validUntil).toLocaleString()}</small>
                </div>
                {pass.qrDataUrl ? <img className="qr-image" src={pass.qrDataUrl} alt="QR code" /> : null}
                {pass.pdfUrl ? (
                  <a className="secondary-button" href={pass.pdfUrl} target="_blank" rel="noreferrer">Download PDF</a>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
