import { useEffect, useState } from 'react';
import api from '../api';

export default function Reports() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function load() {
      const { data: report } = await api.get('/reports/summary');
      setData(report);
    }
    load();
  }, []);

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Analytics</span>
          <h2>Reports</h2>
          <p>Searchable operating snapshot with CSV export for audit review.</p>
        </div>
        <a className="primary-button" href="/api/reports/export.csv">Export CSV</a>
      </div>

      <div className="stats-grid">
        {data ? Object.entries(data.summary).map(([label, value]) => (
          <article key={label} className="stat-card glass">
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        )) : null}
      </div>

      <div className="panel glass">
        <div className="panel-header">
          <h3>Recent logs</h3>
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
              {(data?.recentLogs || []).map((log) => (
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
