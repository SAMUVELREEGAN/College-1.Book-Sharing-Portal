import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { assetUrl } from '../api/client';
import BookCard from '../components/BookCard';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function BookDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [wished, setWished] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [myBooks, setMyBooks] = useState([]);
  const [offerId, setOfferId] = useState('');
  const [message, setMessage] = useState('');

  const load = () => {
    api.get(`/books/${id}`).then((res) => setData(res.data));
    if (user) {
      api.get(`/wishlist/check/${id}`).then((res) => setWished(res.data.wished));
      api.get('/books', { params: { mine: true, limit: 50 } }).then((res) => setMyBooks(res.data.books || []));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  if (!data) return <Layout><div className="loader" /></Layout>;
  const { book, reviews, similar } = data;
  const isOwner = user && String(book.owner?._id) === String(user.id || user._id);

  const requestBorrow = async () => {
    if (!user) return toast.error('Login required');
    try {
      await api.post('/borrows', { bookId: book._id, message });
      toast.success('Borrow request sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    }
  };

  const requestExchange = async () => {
    if (!offerId) return toast.error('Select a book to offer');
    try {
      await api.post('/exchanges', {
        requestedBookId: book._id,
        offeredBookId: offerId,
        message,
      });
      toast.success('Exchange offer sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Exchange failed');
    }
  };

  const toggleWish = async () => {
    if (!user) return toast.error('Login required');
    try {
      if (wished) {
        await api.delete(`/wishlist/${book._id}`);
        setWished(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlist', { bookId: book._id });
        setWished(true);
        toast.success('Added to wishlist');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Wishlist update failed');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { bookId: book._id, ...review });
      toast.success('Review posted');
      setReview({ rating: 5, comment: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    }
  };

  return (
    <Layout>
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="panel">
          <div className="book-cover" style={{ borderRadius: 16, marginBottom: '1rem', minHeight: 360 }}>
            {book.images?.[0] ? (
              <img src={assetUrl(book.images[0])} alt={book.title} />
            ) : (
              book.title
            )}
          </div>
          {book.images?.length > 1 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {book.images.map((img) => (
                <img
                  key={img}
                  src={assetUrl(img)}
                  alt=""
                  style={{ width: 72, height: 96, objectFit: 'cover', borderRadius: 8 }}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="badge">{book.availability}</span>
          <h1 style={{ marginTop: '0.75rem' }}>{book.title}</h1>
          <p className="muted">
            {book.author} · {book.category?.name} · {book.condition}
          </p>
          <p>{book.description || 'No description provided.'}</p>
          <p className="muted">
            ISBN: {book.isbn || '—'} · Publication: {book.publication || '—'}
          </p>
          <div className="panel" style={{ marginTop: '1rem' }}>
            <h3>Owner</h3>
            <p style={{ margin: 0 }}>
              {book.owner?.name}{' '}
              <span className={`online-dot ${book.owner?.isOnline ? '' : 'off'}`} />
            </p>
            <p className="muted" style={{ margin: '0.35rem 0' }}>
              {book.owner?.college} · {book.owner?.department}
            </p>
            {user && !isOwner && (
              <Link to={`/chat/${book.owner?._id}`} className="btn btn-ghost btn-sm">
                Message owner
              </Link>
            )}
          </div>

          {!isOwner && (
            <div className="panel" style={{ marginTop: '1rem' }}>
              <div className="field">
                <label>Message to owner</label>
                <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button className="btn btn-primary" type="button" onClick={requestBorrow}>
                  Request borrow
                </button>
                <button className="btn btn-ghost" type="button" onClick={toggleWish}>
                  {wished ? 'Remove wishlist' : 'Add wishlist'}
                </button>
              </div>
              {user && myBooks.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <div className="field">
                    <label>Offer your book for exchange</label>
                    <select value={offerId} onChange={(e) => setOfferId(e.target.value)}>
                      <option value="">Select book</option>
                      {myBooks.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button className="btn btn-ghost" type="button" onClick={requestExchange}>
                    Propose exchange
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <section style={{ marginTop: '2rem' }}>
        <h2>Reviews ({book.reviewCount || reviews.length})</h2>
        <p className="muted">Average rating: {book.averageRating || 0}/5</p>
        {user && (
          <form className="panel" onSubmit={submitReview} style={{ marginBottom: '1rem' }}>
            <div className="grid grid-2">
              <div className="field">
                <label>Rating</label>
                <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Comment</label>
                <input value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary btn-sm">Submit review</button>
          </form>
        )}
        {reviews.map((r) => (
          <div key={r._id} className="panel" style={{ marginBottom: '0.75rem' }}>
            <strong>{r.user?.name}</strong> · {r.rating}/5
            <p className="muted" style={{ margin: '0.35rem 0 0' }}>
              {r.comment}
            </p>
          </div>
        ))}
      </section>

      {similar?.length > 0 && (
        <section style={{ marginTop: '2rem' }}>
          <h2>Similar books</h2>
          <div className="book-grid">
            {similar.map((b) => (
              <BookCard
                key={b._id}
                book={b}
                actions={
                  <Link to={`/books/${b._id}`} className="btn btn-primary btn-sm">
                    View
                  </Link>
                }
              />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
