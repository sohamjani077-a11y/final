import { useEffect, useState } from 'react';
import api from '../api';

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  purpose: '',
  idNumber: ''
};

export default function Visitors() {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [visitors, setVisitors] = useState([]);
  const [message, setMessage] = useState('');

  async function loadVisitors() {
    const { data } = await api.get('/visitors');
    setVisitors(data.visitors);
  }

  useEffect(() => {
    loadVisitors();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    if (file) payload.append('photo', file);
    await api.post('/visitors', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm(initialForm);
    setFile(null);
    setMessage('Visitor registered successfully.');
    loadVisitors();
  }

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Intake</span>
          <h2>Visitor Registration</h2>
          <p>Capture visitor details and an optional photo for digital pass issuance.</p>
        </div>
      </div>

      <div className="two-column">
        <form className="panel glass form-grid" onSubmit={handleSubmit}>
          {Object.entries(form).map(([key, value]) => (
            <label key={key}>
              {key}
              <input
                value={value}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                placeholder={key}
                required={key !== 'email' ? true : false}
                type={key === 'email' ? 'email' : 'text'}
              />
            </label>
          ))}
          <label>
            Photo
            <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
          </label>
          {message ? <div className="success-banner">{message}</div> : null}
          <button className="primary-button" type="submit">Save visitor</button>
        </form>

        <div className="panel glass">
          <div className="panel-header">
            <h3>Recent visitors</h3>
          </div>
          <div className="stack-list">
            {visitors.map((visitor) => (
              <article key={visitor._id} className="list-card">
                <strong>{visitor.fullName}</strong>
                <span>{visitor.company || 'No company'}</span>
                <small>{visitor.purpose}</small>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
