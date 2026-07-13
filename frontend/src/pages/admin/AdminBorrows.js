import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminBorrows() {
  const [requests, setRequests] = useState([]);

  const load = () => api.get('/borrows/admin').then((res) => setRequests(res.data.requests || []));

  useEffect(() => {
    load();
  }, []);

  const note = async (id) => {
    const adminNote = window.prompt('Admin note / resolution');
    if (adminNote == null) return;
    await api.patch(`/borrows/${id}`, { status: 'Approved', adminNote });
    toast.success('Updated');
    load();
  };

  return (
    <div className="panel">
      <h2>Borrow request management</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Book</th>
              <th>Requester</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r._id}>
                <td>{r.book?.title}</td>
                <td>{r.requester?.name}</td>
                <td>{r.owner?.name}</td>
                <td>
                  <span className="badge">{r.status}</span>
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => note(r._id)}>
                    Resolve note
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
