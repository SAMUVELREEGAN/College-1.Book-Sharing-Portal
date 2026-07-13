import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminExchanges() {
  const [exchanges, setExchanges] = useState([]);

  const load = () => api.get('/exchanges/admin').then((res) => setExchanges(res.data.exchanges || []));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    await api.patch(`/exchanges/${id}`, { status: 'Cancelled', adminNote: 'Cancelled by admin' });
    toast.success('Exchange cancelled');
    load();
  };

  const dispute = async (id) => {
    await api.patch(`/exchanges/${id}`, { status: 'Disputed', adminNote: 'Marked disputed' });
    toast.success('Marked disputed');
    load();
  };

  return (
    <div className="panel">
      <h2>Exchange management</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Requested</th>
              <th>Offered</th>
              <th>Requester</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {exchanges.map((e) => (
              <tr key={e._id}>
                <td>{e.requestedBook?.title}</td>
                <td>{e.offeredBook?.title}</td>
                <td>{e.requester?.name}</td>
                <td>
                  <span className="badge">{e.status}</span>
                </td>
                <td style={{ display: 'flex', gap: '0.35rem' }}>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => cancel(e._id)}>
                    Cancel
                  </button>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => dispute(e._id)}>
                    Dispute
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
