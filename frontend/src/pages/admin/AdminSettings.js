import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminSettings() {
  const [form, setForm] = useState(null);

  useEffect(() => {
    api.get('/admin/settings').then((res) => setForm(res.data.settings));
  }, []);

  if (!form) return <div className="loader" />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    ['siteName', 'contactEmail', 'contactPhone', 'terms', 'privacy'].forEach((k) => fd.append(k, form[k] || ''));
    try {
      const { data } = await api.put('/admin/settings', fd);
      setForm(data.settings);
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  return (
    <form className="panel" onSubmit={save}>
      <h2>Site settings</h2>
      <div className="field">
        <label>Site name</label>
        <input value={form.siteName || ''} onChange={set('siteName')} />
      </div>
      <div className="field">
        <label>Contact email</label>
        <input value={form.contactEmail || ''} onChange={set('contactEmail')} />
      </div>
      <div className="field">
        <label>Contact phone</label>
        <input value={form.contactPhone || ''} onChange={set('contactPhone')} />
      </div>
      <div className="field">
        <label>Terms & conditions</label>
        <textarea rows={4} value={form.terms || ''} onChange={set('terms')} />
      </div>
      <div className="field">
        <label>Privacy policy</label>
        <textarea rows={4} value={form.privacy || ''} onChange={set('privacy')} />
      </div>
      <button className="btn btn-primary">Save settings</button>
    </form>
  );
}
