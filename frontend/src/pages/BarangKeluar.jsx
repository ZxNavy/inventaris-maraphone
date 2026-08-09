import { useEffect, useState } from 'react';
import api from '../services/api.js';

const inputClass = 'w-full rounded-lg px-3.5 py-2.5 text-sm outline-none disabled:opacity-50';
const inputStyle = { border: '1px solid var(--border)', background: 'var(--surface)' };
const labelClass = 'block text-xs font-semibold uppercase tracking-wide mb-1.5';
const labelStyle = { color: 'var(--ink-muted)' };

export default function BarangKeluar() {
  const [barangList, setBarangList] = useState([]);
  const [idBarang, setIdBarang] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [namaPenjual, setNamaPenjual] = useState('');
  const [kategori, setKategori] = useState('');
  const [warna, setWarna] = useState('');
  const [tanggalPenjualan, setTanggalPenjualan] = useState(new Date().toISOString().slice(0, 10));
  const [hargaPenjualan, setHargaPenjualan] = useState('');
  const [metodePembayaran, setMetodePembayaran] = useState('');
  const [dp, setDp] = useState('');
  const [nominalKredit, setNominalKredit] = useState('');
  const [splitPayment, setSplitPayment] = useState('');
  const [message, setMessage] = useState(null);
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
      const res = await api.get('/transaksi/keluar');
      setRiwayat(res.data.data || res.data);
    } catch (err) {
      console.error('Gagal memuat riwayat keluar', err);
    }
  }

  const selected = barangList.find((b) => String(b.id_barang) === String(idBarang));
  const barangBerdasarkanKategori = kategori
    ? barangList.filter((item) => String(item.kategori || 'smartphone').toLowerCase() === String(kategori).toLowerCase())
    : barangList;

  function handleKategoriChange(value) {
    setKategori(value);
    setIdBarang('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!idBarang || !jumlah || Number(jumlah) <= 0) {
      setMessage({ type: 'error', text: 'Pilih barang dan isi jumlah yang valid.' });
      return;
    }

    if (selected && Number(jumlah) > Number(selected.stok)) {
      setMessage({
        type: 'error',
        text: `Stok tidak cukup. Stok tersedia hanya ${selected.stok}.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/transaksi/keluar', {
        id_barang: idBarang,
        jumlah: Number(jumlah),
        nama_penjual: namaPenjual,
        kategori,
        warna,
        tanggal_penjualan: tanggalPenjualan,
        harga_penjualan: hargaPenjualan ? Number(hargaPenjualan) : null,
        metode_pembayaran: metodePembayaran,
        dp: dp ? Number(dp) : null,
        nominal_kredit: nominalKredit ? Number(nominalKredit) : null,
        split_payment: splitPayment,
      });
      setMessage({ type: 'success', text: 'Barang keluar berhasil dicatat, stok diperbarui.' });
      setIdBarang('');
      setJumlah('');
      setNamaPenjual('');
      setKategori('');
      setWarna('');
      setTanggalPenjualan(new Date().toISOString().slice(0, 10));
      setHargaPenjualan('');
      setMetodePembayaran('');
      setDp('');
      setNominalKredit('');
      setSplitPayment('');
      fetchBarang();
      fetchRiwayat();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal mencatat barang keluar (cek stok di server).',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus riwayat barang keluar ini?')) return;

    setDeletingId(id);
    try {
      await api.delete(`/transaksi/keluar/${id}`);
      setMessage({ type: 'success', text: 'Riwayat barang keluar berhasil dihapus.' });
      fetchBarang();
      fetchRiwayat();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menghapus riwayat barang keluar.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-mono uppercase tracking-wide" style={{ color: 'var(--ink-faint)' }}>Transaksi</p>
        <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Barang Keluar</h1>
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} style={labelStyle}>
                Kategori
              </label>
              <select
                value={kategori}
                onChange={(e) => handleKategoriChange(e.target.value)}
                className={inputClass}
                style={inputStyle}
              >
                <option value="">-- Pilih kategori --</option>
                <option value="smartphone">Smartphone</option>
                <option value="aksesoris">Aksesoris</option>
              </select>
            </div>
            <div>
              <label className={labelClass} style={labelStyle}>
                Warna
              </label>
              <input
                value={warna}
                onChange={(e) => setWarna(e.target.value)}
                placeholder="Contoh: Hitam"
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} style={labelStyle}>
              Barang
            </label>
            <select
              value={idBarang}
              onChange={(e) => setIdBarang(e.target.value)}
              required
              disabled={!kategori}
              className={inputClass}
              style={inputStyle}
            >
              <option value="">{kategori ? `-- Pilih barang ${kategori === 'aksesoris' ? 'aksesoris' : 'smartphone'} --` : '-- Pilih kategori dulu --'}</option>
              {barangBerdasarkanKategori.map((b) => (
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
              Nama Penjual
            </label>
            <input
              value={namaPenjual}
              onChange={(e) => setNamaPenjual(e.target.value)}
              placeholder="Contoh: Ivan Putra"
              className={inputClass}
              style={inputStyle}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} style={labelStyle}>
                Tanggal Penjualan
              </label>
              <input
                type="date"
                value={tanggalPenjualan}
                onChange={(e) => setTanggalPenjualan(e.target.value)}
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <div>
              <label className={labelClass} style={labelStyle}>
                Harga Penjualan
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={hargaPenjualan}
                onChange={(e) => setHargaPenjualan(e.target.value)}
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} style={labelStyle}>
                Metode Pembayaran
              </label>
              <select
                value={metodePembayaran}
                onChange={(e) => setMetodePembayaran(e.target.value)}
                className={inputClass}
                style={inputStyle}
              >
                <option value="">-- Pilih metode --</option>
                <option value="cash">Cash</option>
                <option value="transfer">Transfer</option>
                <option value="kredit">Kredit</option>
                <option value="kredivo">Kredivo</option>
                <option value="akulaku">Akulaku</option>
                <option value="shopee-paylater">Shopee PayLater</option>
                <option value="yesss-credit">Yesss Credit</option>
                <option value="aeon">AEON</option>
                <option value="fif">FIF</option>
                <option value="kredit-plus">Kredit Plus</option>
                <option value="finance-plus">Finance +</option>
                <option value="avanto-oppo">Avanto by OPPO</option>
                <option value="vast-finance">Vast Finance</option>
                <option value="avanto-realme">Avanto by Realme</option>
              </select>
            </div>
            <div>
              <label className={labelClass} style={labelStyle}>
                Split Payment
              </label>
              <select
                value={splitPayment}
                onChange={(e) => setSplitPayment(e.target.value)}
                className={inputClass}
                style={inputStyle}
              >
                <option value="">-- Tidak ada --</option>
                <option value="cash">Cash</option>
                <option value="transfer">Transfer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} style={labelStyle}>
                DP/ Nominal Split Payment
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={dp}
                onChange={(e) => setDp(e.target.value)}
                placeholder="Isi jika ada DP"
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <div>
              <label className={labelClass} style={labelStyle}>
                Nominal Kredit
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={nominalKredit}
                onChange={(e) => setNominalKredit(e.target.value)}
                placeholder="Isi jika ada kredit"
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} style={labelStyle}>
              Jumlah Keluar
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
            style={{ background: 'var(--signal-low)', opacity: submitting ? 0.6 : 1 }}
          >
            {submitting ? 'Menyimpan...' : 'Catat Barang Keluar'}
          </button>
        </form>
        </div>

        <div className="min-w-0">
          <h2 className="font-display font-semibold text-[15px] mb-3" style={{ color: 'var(--ink)' }}>Riwayat Barang Keluar</h2>
          <div className="overflow-x-auto" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wide" style={{ color: 'var(--ink-faint)', background: 'var(--surface-sunken)' }}>
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama Barang</th>
                  <th className="px-4 py-3 font-semibold">Penjual</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Warna</th>
                  <th className="px-4 py-3 font-semibold">Jumlah</th>
                  <th className="px-4 py-3 font-semibold">Harga</th>
                  <th className="px-4 py-3 font-semibold">Pembayaran</th>
                  <th className="px-4 py-3 font-semibold">DP</th>
                  <th className="px-4 py-3 font-semibold">Kredit</th>
                  <th className="px-4 py-3 font-semibold">Split</th>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {riwayat.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-6 text-center" style={{ color: 'var(--ink-faint)' }}>
                      Belum ada riwayat barang keluar.
                    </td>
                  </tr>
                ) : (
                  riwayat.map((item) => (
                    <tr key={item.id_keluar} style={{ borderTop: '1px solid var(--border)' }}>
                      <td className="px-4 py-3" style={{ color: 'var(--ink)' }}>{item.nama_barang}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{item.nama_penjual || '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{item.kategori || '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{item.warna || '-'}</td>
                      <td className="px-4 py-3 font-mono" style={{ color: 'var(--ink)' }}>{item.jumlah}</td>
                      <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink)' }}>{item.harga_penjualan ? `Rp${Number(item.harga_penjualan).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{item.metode_pembayaran ? item.metode_pembayaran.charAt(0).toUpperCase() + item.metode_pembayaran.slice(1) : '-'}</td>
                      <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink-muted)' }}>{item.dp ? `Rp${Number(item.dp).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink-muted)' }}>{item.nominal_kredit ? `Rp${Number(item.nominal_kredit).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{item.split_payment ? item.split_payment.charAt(0).toUpperCase() + item.split_payment.slice(1) : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{formatDate(item.tanggal_penjualan || item.tanggal)}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id_keluar)}
                          disabled={deletingId === item.id_keluar}
                          className="text-sm font-semibold"
                          style={{ color: 'var(--signal-low)' }}
                        >
                          {deletingId === item.id_keluar ? 'Menghapus...' : 'Hapus'}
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