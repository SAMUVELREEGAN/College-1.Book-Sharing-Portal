import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import BookCard from '../components/BookCard';
import Layout from '../components/Layout';

export default function Wishlist() {
  const [items, setItems] = useState([]);

  const load = () => api.get('/wishlist').then((res) => setItems(res.data.items || []));

  useEffect(() => {
    load();
  }, []);

  const remove = async (bookId) => {
    await api.delete(`/wishlist/${bookId}`);
    toast.success('Removed');
    load();
  };

  return (
    <Layout>
      <h1>Wishlist</h1>
      {items.length === 0 ? (
        <p className="empty">Your wishlist is empty</p>
      ) : (
        <div className="book-grid">
          {items.map((item) =>
            item.book ? (
              <BookCard
                key={item._id}
                book={item.book}
                actions={
                  <>
                    <Link to={`/books/${item.book._id}`} className="btn btn-primary btn-sm">
                      View
                    </Link>
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => remove(item.book._id)}>
                      Remove
                    </button>
                  </>
                }
              />
            ) : null
          )}
        </div>
      )}
    </Layout>
  );
}
