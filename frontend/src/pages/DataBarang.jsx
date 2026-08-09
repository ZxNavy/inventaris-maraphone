import { useEffect, useState } from 'react';
import api from '../services/api.js';
import Modal from '../components/Modal.jsx';
import StockSignal from '../components/StockSignal.jsx';

const emptyForm = { nama_barang: '', kategori: 'smartphone', brand: 'samsung', warna: '', harga_modal: '', harga_jual: '', stok: '' };

const inputClass = 'w-full rounded-lg px-3.5 py-2.5 text-sm outline-none disabled:opacity-50';
const inputStyle = { border: '1px solid var(--border)', background: 'var(--surface)' };
const labelClass = 'block text-xs font-semibold uppercase tracking-wide mb-1.5';
const labelStyle = { color: 'var(--ink-muted)' };

export default function DataBarang() {
  const [barang, setBarang] = useState([]);
  const role = (localStorage.getItem('role') || 'admin').toLowerCase();
  const isAdmin = role === 'admin';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchBarang();
  }, []);

  async function fetchBarang() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/barang');
      setBarang(res.data.data || res.data);
    } catch (err) {
      setError('Gagal memuat data barang.');
    } finally {
      setLoading(false);
    }
  }

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEditModal(item) {
    setEditingId(item.id_barang);
    setForm({
      nama_barang: item.nama_barang ?? '',
      kategori: item.kategori || 'smartphone',
      brand: item.brand || (item.kategori === 'aksesoris' ? '' : 'samsung'),
      warna: item.warna || '',
      harga_modal: item.harga_modal ?? '',
      harga_jual: item.harga_jual ?? '',
      stok: item.stok ?? '',
    });
    setShowModal(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === 'kategori') {
      setForm({
        ...form,
        [name]: value,
        brand: value === 'aksesoris' ? '' : form.brand || 'samsung',
      });
      return;
    }

    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/barang/${editingId}`, form);
      } else {
        await api.post('/barang', form);
      }
      setShowModal(false);
      fetchBarang();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan barang.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Yakin hapus barang ini?')) return;
    try {
      await api.delete(`/barang/${id}`);
      fetchBarang();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus barang.');
    }
  }

  const filteredBarang = barang.filter((item) => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return true;

    const searchableText = [
      item.nama_barang,
      item.kategori,
      item.brand,
      item.warna,
      item.harga_modal,
      item.harga_jual,
      item.stok,
      item.kategori === 'aksesoris' ? 'aksesoris' : 'smartphone',
    ]
      .filter((value) => value !== null && value !== undefined && value !== '')
      .join(' ')
      .toLowerCase();

    return searchableText.includes(query);
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-wide" style={{ color: 'var(--ink-faint)' }}>Katalog</p>
          <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Data Barang</h1>
        </div>
        {isAdmin && (
          <button
            onClick={openAddModal}
            className="text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-opacity hover:opacity-90"
            style={{ background: 'var(--primary)' }}
          >
            + Tambah Barang
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 text-sm rounded-lg px-3.5 py-2.5" style={{ color: '#C0293B', background: '#FFEDEF', border: '1px solid #FFD3D8' }}>
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari nama barang, kategori, brand, warna, harga, stok..."
          className={`${inputClass} w-full md:max-w-md`}
          style={inputStyle}
        />
        <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          {searchTerm ? `Menampilkan ${filteredBarang.length} dari ${barang.length} barang` : `Total barang: ${barang.length}`}
        </div>
      </div>

      <div className="overflow-x-auto" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-wide" style={{ color: 'var(--ink-faint)', background: 'var(--surface-sunken)' }}>
            <tr>
              <th className="text-left px-4 py-3 font-semibold">Nama Barang</th>
              <th className="text-left px-4 py-3 font-semibold">Kategori</th>
              <th className="text-left px-4 py-3 font-semibold">Brand</th>
              <th className="text-left px-4 py-3 font-semibold">Warna</th>
              <th className="text-left px-4 py-3 font-semibold">Harga Modal</th>
              <th className="text-left px-4 py-3 font-semibold">Harga Jual</th>
              <th className="text-left px-4 py-3 font-semibold">Stok</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center" style={{ color: 'var(--ink-faint)' }}>
                  Memuat data...
                </td>
              </tr>
            ) : filteredBarang.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center" style={{ color: 'var(--ink-faint)' }}>
                  {searchTerm ? 'Tidak ada barang yang cocok dengan pencarian.' : 'Belum ada data barang.'}
                </td>
              </tr>
            ) : (
              filteredBarang.map((item) => (
                <tr key={item.id_barang} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="px-4 py-3 font-medium" style={{ color: 'var(--ink)' }}>
                    {item.nama_barang}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={
                        item.kategori === 'aksesoris'
                          ? { color: '#7A3FE0', background: '#F1EAFE' }
                          : { color: 'var(--primary-dark)', background: 'var(--primary-tint)' }
                      }
                    >
                      {item.kategori === 'aksesoris' ? 'Aksesoris' : 'Smartphone'}
                    </span>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>
                    {item.kategori === 'aksesoris' ? '-' : (item.brand ? item.brand.charAt(0).toUpperCase() + item.brand.slice(1) : '-')}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>
                    {item.kategori === 'aksesoris' ? '-' : (item.warna || '-')}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink-muted)' }}>
                    Rp{Number(item.harga_modal).toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink)' }}>
                    Rp{Number(item.harga_jual).toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    <StockSignal stok={item.stok} showLabel />
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    {isAdmin ? (
                      <>
                        <button
                          onClick={() => openEditModal(item)}
                          className="text-xs font-semibold"
                          style={{ color: 'var(--primary)' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id_barang)}
                          className="text-xs font-semibold"
                          style={{ color: 'var(--signal-low)' }}
                        >
                          Hapus
                        </button>
                      </>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--ink-faint)' }}>View only</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal
          title={editingId ? 'Edit Barang' : 'Tambah Barang'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass} style={labelStyle}>
                Nama Barang
              </label>
              <input
                name="nama_barang"
                value={form.nama_barang}
                onChange={handleChange}
                required
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass} style={labelStyle}>
                  Kategori
                </label>
                <select
                  name="kategori"
                  value={form.kategori}
                  onChange={handleChange}
                  className={inputClass}
                  style={inputStyle}
                >
                  <option value="smartphone">Smartphone</option>
                  <option value="aksesoris">Aksesoris</option>
                </select>
              </div>
              <div>
                <label className={labelClass} style={labelStyle}>
                  Brand Smartphone
                </label>
                <select
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  disabled={form.kategori === 'aksesoris'}
                  className={inputClass}
                  style={inputStyle}
                >
                  <option value="">-- Pilih brand --</option>
                  <option value="samsung">Samsung</option>
                  <option value="iphone">iPhone</option>
                  <option value="infinix">Infinix</option>
                  <option value="realme">Realme</option>
                  <option value="nubia">Nubia</option>
                  <option value="motorola">Motorola</option>
                  <option value="xiaomi">Xiaomi</option>
                  <option value="honor">Honor</option>
                  <option value="tecno">Tecno</option>
                  <option value="itel">Itel</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass} style={labelStyle}>
                  Warna Smartphone
                </label>
                <input
                  name="warna"
                  value={form.warna}
                  onChange={handleChange}
                  disabled={form.kategori === 'aksesoris'}
                  placeholder="Contoh: Hitam"
                  className={inputClass}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className={labelClass} style={labelStyle}>
                  Harga Modal
                </label>
                <input
                  type="number"
                  name="harga_modal"
                  value={form.harga_modal}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className={inputClass}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className={labelClass} style={labelStyle}>
                  Harga Jual
                </label>
                <input
                  type="number"
                  name="harga_jual"
                  value={form.harga_jual}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className={inputClass}
                  style={inputStyle}
                />
              </div>
            </div>
            <div>
              <label className={labelClass} style={labelStyle}>
                Stok
              </label>
              <input
                type="number"
                name="stok"
                value={form.stok}
                onChange={handleChange}
                required
                min="0"
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full text-white font-medium py-2.5 rounded-lg text-sm transition-opacity"
              style={{ background: 'var(--primary)', opacity: saving ? 0.6 : 1 }}
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}