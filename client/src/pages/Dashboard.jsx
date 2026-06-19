import { useEffect, useState } from 'react';
import api from '../api';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    async function load() {
      const { data } = await api.get('/reports/summary');
      setSummary(data);
    }
    load();
  }, []);

  const cards = [
    { label: 'Users', value: summary?.summary.users ?? '—' },
    { label: 'Visitors', value: summary?.summary.visitors ?? '—' },
    { label: 'Appointments', value: summary?.summary.appointments ?? '—' },
    { label: 'Passes', value: summary?.summary.passes ?? '—' }
  ];

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Operations overview</span>
          <h2>Dashboard</h2>
          <p>Live snapshot of visitor traffic, approvals, and recent gate activity.</p>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <article key={card.label} className="stat-card glass">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>

      <div className="panel glass">
        <div className="panel-header">
          <h3>Recent scan log</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>Visitor</th>
                <th>Operator</th>
                <th>Location</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {(summary?.recentLogs || []).map((log) => (
                <tr key={log._id}>
                  <td>{log.action}</td>
                  <td>{log.visitor?.fullName || '-'}</td>
                  <td>{log.operator?.name || '-'}</td>
                  <td>{log.location}</td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
