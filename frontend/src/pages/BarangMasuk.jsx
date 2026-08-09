import { useEffect, useState } from 'react';
import api from '../services/api.js';

const inputClass = 'w-full rounded-lg px-3.5 py-2.5 text-sm outline-none';
const inputStyle = { border: '1px solid var(--border)', background: 'var(--surface)' };
const labelClass = 'block text-xs font-semibold uppercase tracking-wide mb-1.5';
const labelStyle = { color: 'var(--ink-muted)' };

export default function BarangMasuk() {
  const [barangList, setBarangList] = useState([]);
  const [idBarang, setIdBarang] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
  const [riwayat, setRiwayat] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchBarang();
    fetchRiwayat();
  }, []);

  function formatDate(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  async function fetchBarang() {
    try {
      const res = await api.get('/barang');
      setBarangList(res.data.data || res.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Gagal memuat daftar barang.' });
    }
  }

  async function fetchRiwayat() {
    try {
      const res = await api.get('/transaksi/masuk');
      setRiwayat(res.data.data || res.data);
    } catch (err) {
      console.error('Gagal memuat riwayat masuk', err);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!idBarang || !jumlah || Number(jumlah) <= 0) {
      setMessage({ type: 'error', text: 'Pilih barang dan isi jumlah yang valid.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/transaksi/masuk', {
        id_barang: idBarang,
        jumlah: Number(jumlah),
      });
      setMessage({ type: 'success', text: 'Barang masuk berhasil dicatat, stok diperbarui.' });
      setIdBarang('');
      setJumlah('');
      fetchBarang();
      fetchRiwayat();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal mencatat barang masuk.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus riwayat barang masuk ini?')) return;

    setDeletingId(id);
    try {
      await api.delete(`/transaksi/masuk/${id}`);
      setMessage({ type: 'success', text: 'Riwayat barang masuk berhasil dihapus.' });
      fetchBarang();
      fetchRiwayat();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menghapus riwayat barang masuk.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  const selected = barangList.find((b) => String(b.id_barang) === String(idBarang));

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-mono uppercase tracking-wide" style={{ color: 'var(--ink-faint)' }}>Transaksi</p>
        <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Barang Masuk</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6 items-start">
        <div className="p-6" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          {message && (
            <div
              className="mb-4 text-sm rounded-lg px-3.5 py-2.5"
              style={
                message.type === 'success'
                  ? { color: '#0E8F6F', background: '#DEFBF3', border: '1px solid #B8F3E1' }
                  : { color: '#C0293B', background: '#FFEDEF', border: '1px solid #FFD3D8' }
              }
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass} style={labelStyle}>
                Barang
              </label>
              <select
                value={idBarang}
                onChange={(e) => setIdBarang(e.target.value)}
                required
                className={inputClass}
                style={inputStyle}
              >
                <option value="">-- Pilih barang --</option>
                {barangList.map((b) => (
                  <option key={b.id_barang} value={b.id_barang}>
                    {b.nama_barang} (stok: {b.stok})
                  </option>
                ))}
              </select>
              {selected && (
                <p className="text-xs mt-1.5 font-mono" style={{ color: 'var(--ink-muted)' }}>
                  Stok saat ini: {selected.stok}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>
                Jumlah Masuk
              </label>
              <input
                type="number"
                min="1"
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                required
                className={inputClass}
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full text-white font-medium py-2.5 rounded-lg text-sm transition-opacity"
              style={{ background: 'var(--signal-high)', opacity: submitting ? 0.6 : 1 }}
            >
              {submitting ? 'Menyimpan...' : 'Catat Barang Masuk'}
            </button>
          </form>
        </div>

        <div className="min-w-0">
          <h2 className="font-display font-semibold text-[15px] mb-3" style={{ color: 'var(--ink)' }}>Riwayat Barang Masuk</h2>
          <div className="overflow-x-auto" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wide" style={{ color: 'var(--ink-faint)', background: 'var(--surface-sunken)' }}>
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama Barang</th>
                  <th className="px-4 py-3 font-semibold">Jumlah</th>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {riwayat.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center" style={{ color: 'var(--ink-faint)' }}>
                      Belum ada riwayat barang masuk.
                    </td>
                  </tr>
                ) : (
                  riwayat.map((item) => (
                    <tr key={item.id_masuk} style={{ borderTop: '1px solid var(--border)' }}>
                      <td className="px-4 py-3" style={{ color: 'var(--ink)' }}>{item.nama_barang}</td>
                      <td className="px-4 py-3 font-mono" style={{ color: 'var(--ink)' }}>{item.jumlah}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{formatDate(item.tanggal)}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id_masuk)}
                          disabled={deletingId === item.id_masuk}
                          className="text-sm font-semibold"
                          style={{ color: 'var(--signal-low)' }}
                        >
                          {deletingId === item.id_masuk ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}