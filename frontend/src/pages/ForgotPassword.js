import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  const requestToken = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.token) setResetToken(data.token);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset-password', { token: token || resetToken, password });
      toast.success('Password reset — you can login now');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <Layout>
      <div className="panel auth-card">
        <h1>Forgot password</h1>
        <form onSubmit={requestToken}>
          <div className="field">
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }}>
            Get reset token
          </button>
        </form>
        {resetToken && (
          <p className="muted" style={{ wordBreak: 'break-all' }}>
            Dev token: {resetToken}
          </p>
        )}
        <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '1.5rem 0' }} />
        <form onSubmit={reset}>
          <div className="field">
            <label>Reset token</label>
            <input value={token || resetToken} onChange={(e) => setToken(e.target.value)} required />
          </div>
          <div className="field">
            <label>New password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-ghost" style={{ width: '100%' }}>
            Reset password
          </button>
        </form>
        <p className="muted" style={{ marginTop: '1rem' }}>
          <Link to="/login">Back to login</Link>
        </p>
      </div>
    </Layout>
  );
}
