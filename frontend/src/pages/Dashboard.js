import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/users/dashboard'),
      api.get('/notifications', { params: { limit: 5 } }),
    ]).then(([s, n]) => {
      setStats(s.data.stats);
      setNotifications(n.data.notifications || []);
    });
  }, []);

  if (!stats) return <Layout><div className="loader" /></Layout>;

  const cards = [
    { label: 'Books shared', value: stats.totalShared },
    { label: 'Books borrowed', value: stats.borrowed },
    { label: 'Books requested', value: stats.requested },
    { label: 'Pending requests', value: stats.pending },
  ];

  return (
    <Layout>
      <div className="section-head">
        <div>
          <h1>Your dashboard</h1>
          <p className="muted" style={{ margin: 0 }}>
            Snapshot of sharing activity
          </p>
        </div>
        <Link to="/books/new" className="btn btn-primary">
          Add book
        </Link>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '1.5rem' }}>
        {cards.map((c) => (
          <div className="stat" key={c.label}>
            <div className="label">{c.label}</div>
            <div className="value">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="section-head" style={{ marginBottom: '0.75rem' }}>
          <h2 style={{ margin: 0 }}>Recent notifications</h2>
          <Link to="/notifications" className="btn btn-ghost btn-sm">
            View all
          </Link>
        </div>
        {notifications.length === 0 ? (
          <p className="empty">No notifications yet</p>
        ) : (
          notifications.map((n) => (
            <div key={n._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--line)' }}>
              <strong>{n.title}</strong>
              <p className="muted" style={{ margin: '0.25rem 0 0' }}>
                {n.message}
              </p>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}
