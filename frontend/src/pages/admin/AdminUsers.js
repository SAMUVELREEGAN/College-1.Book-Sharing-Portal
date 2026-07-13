import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import Pagination from '../../components/Pagination';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = () =>
    api.get('/users', { params: { q, page } }).then((res) => {
      setUsers(res.data.users || []);
      setPages(res.data.pages || 1);
    });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const search = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const toggleSuspend = async (user) => {
    await api.put(`/users/${user._id}`, { isSuspended: !user.isSuspended });
    toast.success(user.isSuspended ? 'User restored' : 'User suspended');
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete user?')) return;
    await api.delete(`/users/${id}`);
    toast.success('User deleted');
    load();
  };

  return (
    <div className="panel">
      <form onSubmit={search} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1 }} />
        <button className="btn btn-primary btn-sm">Search</button>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>College</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.college}</td>
                <td>
                  <span className={`badge ${u.isSuspended ? 'danger' : 'success'}`}>
                    {u.isSuspended ? 'Suspended' : 'Active'}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: '0.35rem' }}>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => toggleSuspend(u)}>
                    {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                  </button>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(u._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
