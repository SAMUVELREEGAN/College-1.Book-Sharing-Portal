import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);

  const load = () => api.get('/reviews/admin').then((res) => setReviews(res.data.reviews || []));

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    await api.delete(`/reviews/${id}`);
    toast.success('Review deleted');
    load();
  };

  return (
    <div className="panel">
      <h2>Review moderation</h2>
      {reviews.map((r) => (
        <div key={r._id} style={{ padding: '0.85rem 0', borderBottom: '1px solid var(--line)' }}>
          <strong>{r.book?.title}</strong> · {r.user?.name} · {r.rating}/5
          <p className="muted">{r.comment}</p>
          <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(r._id)}>
            Delete
          </button>
        </div>
      ))}
      {reviews.length === 0 && <p className="empty">No reviews</p>}
    </div>
  );
}
