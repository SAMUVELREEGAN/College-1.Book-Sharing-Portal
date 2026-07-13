import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import BookCard from '../components/BookCard';
import Layout from '../components/Layout';

export default function MyBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/books', { params: { mine: true, limit: 50 } })
      .then((res) => setBooks(res.data.books || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Book deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Layout>
      <div className="section-head">
        <div>
          <h1>My books</h1>
          <p className="muted" style={{ margin: 0 }}>
            Manage listings you have shared
          </p>
        </div>
        <Link to="/books/new" className="btn btn-primary">
          Add book
        </Link>
      </div>
      {loading ? (
        <div className="loader" />
      ) : books.length === 0 ? (
        <p className="empty">You have not shared any books yet</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              actions={
                <>
                  <Link to={`/books/${book._id}/edit`} className="btn btn-ghost btn-sm">
                    Edit
                  </Link>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(book._id)}>
                    Delete
                  </button>
                </>
              }
            />
          ))}
        </div>
      )}
    </Layout>
  );
}
