import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import BookCard from '../components/BookCard';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';

export default function Browse() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    author: '',
    college: '',
    availability: '',
    sort: '',
  });

  useEffect(() => {
    api.get('/admin/categories').then((res) => setCategories(res.data.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12, ...filters };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    api
      .get('/books', { params })
      .then((res) => {
        setBooks(res.data.books || []);
        setPages(res.data.pages || 1);
      })
      .finally(() => setLoading(false));
  }, [filters, page]);

  const set = (key) => (e) => {
    setPage(1);
    setFilters({ ...filters, [key]: e.target.value });
  };

  return (
    <Layout>
      <div className="section-head">
        <div>
          <h1>Browse books</h1>
          <p className="muted" style={{ margin: 0 }}>
            Search and filter campus listings
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setFilters({ ...filters, sort: '' })}>
            Latest
          </button>
          <button
            className="btn btn-ghost btn-sm"
            type="button"
            onClick={() => {
              setPage(1);
              setFilters({ ...filters, sort: 'requested' });
            }}
          >
            Most requested
          </button>
        </div>
      </div>

      <div className="filters panel">
        <input placeholder="Search title, author…" value={filters.q} onChange={set('q')} />
        <select value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input placeholder="Author" value={filters.author} onChange={set('author')} />
        <input placeholder="College" value={filters.college} onChange={set('college')} />
        <select value={filters.availability} onChange={set('availability')}>
          <option value="">Any availability</option>
          <option>Available</option>
          <option>Borrowed</option>
          <option>Exchanging</option>
          <option>Unavailable</option>
        </select>
      </div>

      {loading ? (
        <div className="loader" />
      ) : books.length === 0 ? (
        <p className="empty">No books match your filters</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              actions={
                <>
                  <Link to={`/books/${book._id}`} className="btn btn-ghost btn-sm">
                    Details
                  </Link>
                  <Link to={`/books/${book._id}`} className="btn btn-primary btn-sm">
                    Request
                  </Link>
                </>
              }
            />
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={setPage} />
    </Layout>
  );
}
