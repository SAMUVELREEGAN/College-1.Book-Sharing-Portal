import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';

const empty = {
  title: '',
  author: '',
  publication: '',
  isbn: '',
  description: '',
  condition: 'Good',
  category: '',
  availability: 'Available',
  college: '',
};

export default function BookForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/categories').then((res) => setCategories(res.data.categories || []));
    if (isEdit) {
      api.get(`/books/${id}`).then((res) => {
        const b = res.data.book;
        setForm({
          title: b.title || '',
          author: b.author || '',
          publication: b.publication || '',
          isbn: b.isbn || '',
          description: b.description || '',
          condition: b.condition || 'Good',
          category: b.category?._id || b.category || '',
          availability: b.availability || 'Available',
          college: b.college || '',
        });
      });
    }
  }, [id, isEdit]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return toast.error('Select a category');
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    images.forEach((img) => fd.append('images', img));
    try {
      if (isEdit) {
        await api.put(`/books/${id}`, fd);
        toast.success('Book updated');
      } else {
        await api.post('/books', fd);
        toast.success('Book added');
      }
      navigate('/my-books');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <form className="panel" onSubmit={onSubmit} style={{ maxWidth: 720 }}>
        <h1>{isEdit ? 'Edit book' : 'Add book'}</h1>
        <div className="grid grid-2">
          <div className="field">
            <label>Title</label>
            <input required value={form.title} onChange={set('title')} />
          </div>
          <div className="field">
            <label>Author</label>
            <input required value={form.author} onChange={set('author')} />
          </div>
          <div className="field">
            <label>Publication</label>
            <input value={form.publication} onChange={set('publication')} />
          </div>
          <div className="field">
            <label>ISBN</label>
            <input value={form.isbn} onChange={set('isbn')} />
          </div>
          <div className="field">
            <label>Category</label>
            <select required value={form.category} onChange={set('category')}>
              <option value="">Select</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Condition</label>
            <select value={form.condition} onChange={set('condition')}>
              {['New', 'Like New', 'Good', 'Fair', 'Poor'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Availability</label>
            <select value={form.availability} onChange={set('availability')}>
              {['Available', 'Borrowed', 'Exchanging', 'Unavailable'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>College</label>
            <input value={form.college} onChange={set('college')} />
          </div>
        </div>
        <div className="field">
          <label>Description</label>
          <textarea rows={4} value={form.description} onChange={set('description')} />
        </div>
        <div className="field">
          <label>Images</label>
          <input type="file" accept="image/*" multiple onChange={(e) => setImages([...e.target.files])} />
        </div>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving…' : 'Save book'}
        </button>
      </form>
    </Layout>
  );
}
