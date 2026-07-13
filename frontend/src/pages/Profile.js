import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { assetUrl } from '../api/client';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState(null);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [avatar, setAvatar] = useState(null);

  useEffect(() => {
    api.get('/users/profile').then((res) => setForm(res.data.user));
  }, []);

  if (!form) return <Layout><div className="loader" /></Layout>;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    ['name', 'phone', 'college', 'department', 'semester', 'address', 'about'].forEach((k) =>
      fd.append(k, form[k] || '')
    );
    if (avatar) fd.append('avatar', avatar);
    try {
      await api.put('/users/profile', fd);
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', passwords);
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    }
  };

  return (
    <Layout>
      <h1>Profile</h1>
      <div className="grid grid-2">
        <form className="panel" onSubmit={saveProfile}>
          {form.avatar && (
            <img
              src={assetUrl(form.avatar)}
              alt=""
              style={{ width: 88, height: 88, borderRadius: '50%', objectFit: 'cover', marginBottom: '1rem' }}
            />
          )}
          <div className="field">
            <label>Profile picture</label>
            <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files?.[0] || null)} />
          </div>
          <div className="field">
            <label>Name</label>
            <input value={form.name || ''} onChange={set('name')} required />
          </div>
          <div className="field">
            <label>College</label>
            <input value={form.college || ''} onChange={set('college')} />
          </div>
          <div className="field">
            <label>Department</label>
            <input value={form.department || ''} onChange={set('department')} />
          </div>
          <div className="field">
            <label>Semester</label>
            <input value={form.semester || ''} onChange={set('semester')} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone || ''} onChange={set('phone')} />
          </div>
          <div className="field">
            <label>Address</label>
            <textarea rows={2} value={form.address || ''} onChange={set('address')} />
          </div>
          <div className="field">
            <label>About me</label>
            <textarea rows={3} value={form.about || ''} onChange={set('about')} />
          </div>
          <button className="btn btn-primary">Save profile</button>
        </form>

        <form className="panel" onSubmit={changePassword}>
          <h2>Change password</h2>
          <div className="field">
            <label>Current password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
          </div>
          <div className="field">
            <label>New password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>
          <button className="btn btn-ghost">Update password</button>
        </form>
      </div>
    </Layout>
  );
}
