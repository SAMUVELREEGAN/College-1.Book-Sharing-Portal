import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Activity() {
  const { user } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [exchanges, setExchanges] = useState([]);

  const load = () => {
    api.get('/borrows/mine').then((res) => setBorrows(res.data.requests || []));
    api.get('/exchanges/mine').then((res) => setExchanges(res.data.exchanges || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateBorrow = async (id, status) => {
    try {
      await api.patch(`/borrows/${id}`, { status });
      toast.success(`Marked ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const updateExchange = async (id, status) => {
    try {
      await api.patch(`/exchanges/${id}`, { status });
      toast.success(`Exchange ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const uid = String(user?.id || user?._id);

  return (
    <Layout>
      <h1>My activity</h1>
      <p className="muted">Borrow history, exchanges, and request statuses</p>

      <section className="panel" style={{ marginBottom: '1.25rem' }}>
        <h2>Borrow requests</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Book</th>
                <th>From / To</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((r) => {
                const isOwner = String(r.owner?._id) === uid;
                return (
                  <tr key={r._id}>
                    <td>{r.book?.title}</td>
                    <td>
                      {r.requester?.name} → {r.owner?.name}
                    </td>
                    <td>
                      <span className="badge">{r.status}</span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      {isOwner && r.status === 'Pending' && (
                        <>
                          <button className="btn btn-primary btn-sm" type="button" onClick={() => updateBorrow(r._id, 'Approved')}>
                            Approve
                          </button>
                          <button className="btn btn-danger btn-sm" type="button" onClick={() => updateBorrow(r._id, 'Rejected')}>
                            Reject
                          </button>
                        </>
                      )}
                      {isOwner && r.status === 'Approved' && (
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => updateBorrow(r._id, 'Returned')}>
                          Mark returned
                        </button>
                      )}
                      {!isOwner && ['Pending', 'Approved'].includes(r.status) && (
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => updateBorrow(r._id, 'Cancelled')}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {borrows.length === 0 && <p className="empty">No borrow activity</p>}
        </div>
      </section>

      <section className="panel">
        <h2>Exchange requests</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Wanted</th>
                <th>Offered</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exchanges.map((e) => {
                const isOwner = String(e.owner?._id) === uid;
                return (
                  <tr key={e._id}>
                    <td>{e.requestedBook?.title}</td>
                    <td>{e.offeredBook?.title}</td>
                    <td>
                      <span className="badge">{e.status}</span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      {isOwner && e.status === 'Pending' && (
                        <>
                          <button className="btn btn-primary btn-sm" type="button" onClick={() => updateExchange(e._id, 'Accepted')}>
                            Accept
                          </button>
                          <button className="btn btn-danger btn-sm" type="button" onClick={() => updateExchange(e._id, 'Rejected')}>
                            Reject
                          </button>
                        </>
                      )}
                      {!isOwner && e.status === 'Pending' && (
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => updateExchange(e._id, 'Cancelled')}>
                          Cancel
                        </button>
                      )}
                      {e.status === 'Accepted' && (
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => updateExchange(e._id, 'Completed')}>
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {exchanges.length === 0 && <p className="empty">No exchange activity</p>}
        </div>
      </section>
    </Layout>
  );
}
