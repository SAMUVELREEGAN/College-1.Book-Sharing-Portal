import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';

export default function BookCard({ book, actions }) {
  const cover = book.images?.[0];
  return (
    <article className="book-card">
      <Link to={`/books/${book._id}`} className="book-cover">
        {cover ? <img src={assetUrl(cover)} alt={book.title} /> : book.title.slice(0, 18)}
      </Link>
      <div className="book-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span className="badge">{book.availability}</span>
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            {book.condition}
          </span>
        </div>
        <h3 style={{ fontSize: '1.1rem' }}>
          <Link to={`/books/${book._id}`}>{book.title}</Link>
        </h3>
        <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
          {book.author}
        </p>
        <p className="muted" style={{ margin: 0, fontSize: '0.85rem' }}>
          Owner: {book.owner?.name || '—'} · {book.college || book.owner?.college || ''}
        </p>
        {actions && <div className="book-actions">{actions}</div>}
      </div>
    </article>
  );
}
