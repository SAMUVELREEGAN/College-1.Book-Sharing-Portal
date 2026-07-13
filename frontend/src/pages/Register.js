import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    department: '',
    semester: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <form className="panel auth-card" onSubmit={onSubmit} style={{ width: 'min(560px, 100%)' }}>
        <h1>Join BookShare</h1>
        <p className="muted">Create your student account</p>
        <div className="grid grid-2">
          <div className="field">
            <label>Full name</label>
            <input required value={form.name} onChange={set('name')} />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" required value={form.email} onChange={set('email')} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" required value={form.password} onChange={set('password')} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone} onChange={set('phone')} />
          </div>
          <div className="field">
            <label>College</label>
            <input value={form.college} onChange={set('college')} />
          </div>
          <div className="field">
            <label>Department</label>
            <input value={form.department} onChange={set('department')} />
          </div>
          <div className="field">
            <label>Semester</label>
            <input value={form.semester} onChange={set('semester')} />
          </div>
        </div>
        <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Creating…' : 'Register'}
        </button>
        <p className="muted" style={{ marginTop: '1rem' }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </Layout>
  );
}
