import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import Pagination from '../../components/Pagination';

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = () =>
    api.get('/books/admin/all', { params: { page } }).then((res) => {
      setBooks(res.data.books || []);
      setPages(res.data.pages || 1);
    });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const toggleHide = async (book) => {
    await api.put(`/books/${book._id}`, { isHidden: !book.isHidden });
    toast.success(book.isHidden ? 'Book visible' : 'Book hidden');
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete book?')) return;
    await api.delete(`/books/${id}`);
    toast.success('Deleted');
    load();
  };

  return (
    <div className="panel">
      <h2>All books</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Title</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Hidden</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b._id}>
                <td>{b.title}</td>
                <td>{b.owner?.name}</td>
                <td>{b.availability}</td>
                <td>{b.isHidden ? 'Yes' : 'No'}</td>
                <td style={{ display: 'flex', gap: '0.35rem' }}>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => toggleHide(b)}>
                    {b.isHidden ? 'Unhide' : 'Hide'}
                  </button>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(b._id)}>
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
