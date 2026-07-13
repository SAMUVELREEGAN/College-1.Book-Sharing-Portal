import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/client';
import BookCard from '../components/BookCard';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    api.get('/books', { params: { limit: 4 } }).then((res) => setLatest(res.data.books || []));
  }, []);

  return (
    <Layout>
      <section className="hero">
        <div className="hero-copy">
          <div className="brand" style={{ fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', marginBottom: '0.75rem' }}>
            <span className="brand-mark" style={{ width: 48, height: 48, borderRadius: 16 }} />
            BookShare
          </div>
          <h1>Pass textbooks forward. Keep campus learning open.</h1>
          <p>
            Share, borrow, and exchange course books with students in your college — faster than waiting on
            restocks, kinder on your wallet.
          </p>
          <div className="hero-actions">
            <Link to="/browse" className="btn btn-primary">
              Browse books
            </Link>
            <Link to={user ? '/my-books' : '/register'} className="btn btn-ghost">
              {user ? 'Share a book' : 'Create free account'}
            </Link>
          </div>
        </div>
        <div className="hero-visual" role="img" aria-label="Library shelves filled with books" />
      </section>

      <section style={{ marginTop: '1rem' }}>
        <div className="section-head">
          <div>
            <h2>Latest arrivals</h2>
            <p className="muted" style={{ margin: 0 }}>
              Fresh listings from students nearby
            </p>
          </div>
          <Link to="/browse" className="btn btn-ghost btn-sm">
            View all
          </Link>
        </div>
        <div className="book-grid">
          {latest.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              actions={
                <Link to={`/books/${book._id}`} className="btn btn-primary btn-sm">
                  View details
                </Link>
              }
            />
          ))}
        </div>
      </section>
    </Layout>
  );
}
