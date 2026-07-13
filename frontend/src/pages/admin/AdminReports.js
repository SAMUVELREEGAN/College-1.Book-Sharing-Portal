import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [type, setType] = useState('users');

  const load = () => api.get('/admin/reports').then((res) => setReports(res.data.reports || []));

  useEffect(() => {
    load();
  }, []);

  const resolve = async (id, status) => {
    await api.patch(`/admin/reports/${id}`, { status });
    toast.success(`Marked ${status}`);
    load();
  };

  const exportData = async (format) => {
    const res = await api.get('/admin/export', { params: { type, format }, responseType: format === 'csv' ? 'blob' : 'json' });
    if (format === 'csv') {
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV downloaded');
    } else {
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('JSON exported (use for PDF tooling)');
    }
  };

  return (
    <div>
      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h2>Export reports</h2>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="users">Users</option>
            <option value="books">Books</option>
            <option value="borrows">Borrow history</option>
            <option value="exchanges">Exchange history</option>
          </select>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => exportData('csv')}>
            Export Excel/CSV
          </button>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => exportData('json')}>
            Export JSON
          </button>
        </div>
      </div>

      <div className="panel">
        <h2>User reports</h2>
        {reports.map((r) => (
          <div key={r._id} style={{ padding: '0.85rem 0', borderBottom: '1px solid var(--line)' }}>
            <strong>{r.targetType}</strong> · {r.status}
            <p className="muted">{r.reason}</p>
            <p className="muted">By {r.reporter?.name}</p>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button className="btn btn-primary btn-sm" type="button" onClick={() => resolve(r._id, 'Resolved')}>
                Resolve
              </button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => resolve(r._id, 'Dismissed')}>
                Dismiss
              </button>
            </div>
          </div>
        ))}
        {reports.length === 0 && <p className="empty">No open community reports</p>}
      </div>
    </div>
  );
}
