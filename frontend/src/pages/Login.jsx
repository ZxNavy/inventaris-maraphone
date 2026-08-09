import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';

function SignalMark({ dark }) {
  const heights = [10, 16, 22, 28];
  return (
    <span className="inline-flex items-end gap-1">
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: h,
            borderRadius: 3,
            background: i < 3
              ? 'linear-gradient(180deg, #8B7CFF, #5B4FE9)'
              : dark ? 'rgba(255,255,255,0.15)' : 'var(--border)',
          }}
        />
      ))}
    </span>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      const token = res.data.token || res.data.accessToken;
      if (!token) {
        throw new Error('Token tidak ditemukan pada response login');
      }
      const role = (res.data.role || 'admin').toString().toLowerCase();
      localStorage.setItem('token', token);
      localStorage.setItem('username', username);
      localStorage.setItem('role', role);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login gagal. Periksa username dan password.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(120% 120% at 20% 0%, #1B1440 0%, #0D0A1F 60%)' }}
    >
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <SignalMark dark />
          <h1 className="font-display font-semibold text-white text-xl mt-4 tracking-tight">Maraphone</h1>
          <p className="text-sm font-mono" style={{ color: 'var(--side-ink-dim)' }}>sistem inventaris &amp; penjualan</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8"
          style={{
            background: 'var(--surface)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 30px 80px -20px rgba(0,0,0,0.5)',
          }}
        >
          <h2 className="font-display font-semibold text-lg mb-1" style={{ color: 'var(--ink)' }}>Masuk</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--ink-muted)' }}>Gunakan akun yang terdaftar untuk melanjutkan.</p>

          {error && (
            <div
              className="mb-5 text-sm rounded-lg px-3.5 py-2.5"
              style={{ color: '#C0293B', background: '#FFEDEF', border: '1px solid #FFD3D8' }}
            >
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full rounded-lg px-3.5 py-2.5 text-sm outline-none transition-shadow"
              style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}
              onFocus={(e) => (e.target.style.boxShadow = '0 0 0 3px var(--primary-tint)')}
              onBlur={(e) => (e.target.style.boxShadow = 'none')}
            />
          </div>

          <div className="mb-7">
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg px-3.5 py-2.5 text-sm outline-none transition-shadow"
              style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}
              onFocus={(e) => (e.target.style.boxShadow = '0 0 0 3px var(--primary-tint)')}
              onBlur={(e) => (e.target.style.boxShadow = 'none')}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full font-medium py-2.5 rounded-lg text-sm text-white transition-opacity"
            style={{ background: 'var(--primary)', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Memproses...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}