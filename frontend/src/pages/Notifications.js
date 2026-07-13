import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = () =>
    api.get('/notifications').then((res) => {
      setNotifications(res.data.notifications || []);
      setUnread(res.data.unread || 0);
    });

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api.patch('/notifications/all/read');
    load();
  };

  const markOne = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  return (
    <Layout>
      <div className="section-head">
        <div>
          <h1>Notifications</h1>
          <p className="muted" style={{ margin: 0 }}>
            {unread} unread
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" type="button" onClick={markAll}>
          Mark all read
        </button>
      </div>
      <div className="panel">
        {notifications.length === 0 ? (
          <p className="empty">You are all caught up</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              style={{
                padding: '0.9rem 0',
                borderBottom: '1px solid var(--line)',
                opacity: n.isRead ? 0.7 : 1,
              }}
            >
              <strong>{n.title}</strong>
              <p className="muted" style={{ margin: '0.35rem 0' }}>
                {n.message}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {!n.isRead && (
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => markOne(n._id)}>
                    Mark read
                  </button>
                )}
                {n.link && (
                  <Link to={n.link} className="btn btn-primary btn-sm">
                    Open
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}
