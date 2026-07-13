import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function AdminAnnouncements() {
  const [form, setForm] = useState({ title: '', message: '', type: 'announcement' });

  const send = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/notifications/broadcast', form);
      toast.success(data.message);
      setForm({ title: '', message: '', type: 'announcement' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Send failed');
    }
  };

  return (
    <form className="panel" onSubmit={send}>
      <h2>Send notification</h2>
      <div className="field">
        <label>Type</label>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="announcement">Announcement</option>
          <option value="maintenance">Maintenance</option>
          <option value="general">General</option>
        </select>
      </div>
      <div className="field">
        <label>Title</label>
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div className="field">
        <label>Message</label>
        <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </div>
      <button className="btn btn-primary">Broadcast to all users</button>
    </form>
  );
}
