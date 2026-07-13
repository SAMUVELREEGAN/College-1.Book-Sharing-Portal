import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/admin/categories').then((res) => setCategories(res.data.categories || []));

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/admin/categories/${editId}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', form);
        toast.success('Category added');
      }
      setForm({ name: '', description: '' });
      setEditId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    await api.delete(`/admin/categories/${id}`);
    toast.success('Deleted');
    load();
  };

  return (
    <div className="grid grid-2">
      <form className="panel" onSubmit={save}>
        <h2>{editId ? 'Edit category' : 'Add category'}</h2>
        <div className="field">
          <label>Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <button className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
      </form>
      <div className="panel">
        <h2>Categories</h2>
        {categories.map((c) => (
          <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', padding: '0.75rem 0', borderBottom: '1px solid var(--line)' }}>
            <div>
              <strong>{c.name}</strong>
              <p className="muted" style={{ margin: 0 }}>
                {c.description}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                onClick={() => {
                  setEditId(c._id);
                  setForm({ name: c.name, description: c.description || '' });
                }}
              >
                Edit
              </button>
              <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(c._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
