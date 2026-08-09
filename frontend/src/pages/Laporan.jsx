import { useEffect, useState } from 'react';
import api from '../services/api.js';

const periodeOptions = [
  { value: 'hari', label: 'Hari Ini' },
  { value: 'minggu', label: 'Minggu Ini' },
  { value: 'bulan', label: 'Bulan Ini' },
  { value: 'tahun', label: 'Tahun Ini' },
];

const brandOptions = ['Samsung', 'iPhone', 'Infinix', 'Realme', 'Nubia', 'Motorola', 'Xiaomi', 'Honor', 'Tecno', 'Itel'];
const paymentOptions = ['Cash', 'Transfer', 'Kredit', 'Kredivo', 'Akulaku', 'Shopee Paylatter', 'Yesss Credit', 'AEON', 'FIF', 'Kredit Plus', 'Finance +', 'Avanto by OPPO', 'Vast Finance', 'Avanto by Realme'];
const kategoriOptions = ['Smartphone', 'Aksesoris'];

const selectClass = 'rounded-lg px-3.5 py-2.5 text-sm outline-none';
const selectStyle = { border: '1px solid var(--border)', background: 'var(--surface)' };

export default function Laporan() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [periode, setPeriode] = useState('bulan');
  const [brandFilter, setBrandFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [promotorFilter, setPromotorFilter] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('');

  useEffect(() => {
    fetchLaporan(periode, brandFilter, paymentFilter, promotorFilter, kategoriFilter);
  }, [periode, brandFilter, paymentFilter, promotorFilter, kategoriFilter]);

  async function fetchLaporan(selectedPeriode = periode, selectedBrand = brandFilter, selectedPayment = paymentFilter, selectedPromotor = promotorFilter, selectedKategori = kategoriFilter) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/laporan', {
        params: {
          periode: selectedPeriode,
          brand: selectedBrand,
          promotor: selectedPromotor,
          kategori: selectedKategori,
          payment: selectedPayment,
        },
      });
      setLaporan(res.data.data || res.data);
    } catch (err) {
      setError('Gagal memuat laporan.');
    } finally {
      setLoading(false);
    }
  }

  function handlePrintPdf() {
    window.print();
  }

  const totalLaba = laporan.reduce((sum, r) => sum + Number(r.laba || 0), 0);
  const totalTerjual = laporan.reduce((sum, r) => sum + Number(r.jumlah_terjual || 0), 0);

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-mono uppercase tracking-wide" style={{ color: 'var(--ink-faint)' }}>Ringkasan penjualan</p>
        <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Laporan Penjualan Maraphone</h1>
      </div>

      {error && (
        <div className="mb-4 text-sm rounded-lg px-3.5 py-2.5" style={{ color: '#C0293B', background: '#FFEDEF', border: '1px solid #FFD3D8' }}>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[300px_1fr] gap-6 items-start">
        <div className="p-5 space-y-4 print:hidden" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          <h2 className="font-display font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>Filter</h2>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>Periode</label>
            <select value={periode} onChange={(e) => setPeriode(e.target.value)} className={`w-full ${selectClass}`} style={selectStyle}>
              {periodeOptions.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>Brand</label>
            <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className={`w-full ${selectClass}`} style={selectStyle}>
              <option value="">Semua Brand</option>
              {brandOptions.map((item) => (
                <option key={item} value={item.toLowerCase()}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>Metode Pembayaran</label>
            <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className={`w-full ${selectClass}`} style={selectStyle}>
              <option value="">Semua Metode Pembayaran</option>
              {paymentOptions.map((item) => (
                <option key={item} value={item.toLowerCase()}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>Nama Promotor</label>
            <input
              value={promotorFilter}
              onChange={(e) => setPromotorFilter(e.target.value)}
              placeholder="Nama Promotor"
              className={`w-full ${selectClass}`}
              style={selectStyle}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--ink-muted)' }}>Kategori</label>
            <select value={kategoriFilter} onChange={(e) => setKategoriFilter(e.target.value)} className={`w-full ${selectClass}`} style={selectStyle}>
              <option value="">Semua Kategori</option>
              {kategoriOptions.map((item) => (
                <option key={item} value={item.toLowerCase()}>{item}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handlePrintPdf}
            className="w-full text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-opacity hover:opacity-90"
            style={{ background: 'var(--primary)' }}
          >
            Download PDF
          </button>
        </div>

        <div className="min-w-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 print:hidden">
            <div className="p-4" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>Baris Laporan</p>
              <p className="font-display text-2xl font-semibold mt-1" style={{ color: 'var(--ink)' }}>{laporan.length}</p>
            </div>
            <div className="p-4" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>Total Terjual</p>
              <p className="font-display text-2xl font-semibold mt-1" style={{ color: 'var(--ink)' }}>{totalTerjual}</p>
            </div>
            <div className="p-4 col-span-2" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>Total Laba</p>
              <p className="font-display text-2xl font-semibold mt-1" style={{ color: 'var(--signal-high)' }}>Rp{totalLaba.toLocaleString('id-ID')}</p>
            </div>
          </div>

          <div className="overflow-x-auto print:shadow-none print:rounded-none" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wide" style={{ color: 'var(--ink-faint)', background: 'var(--surface-sunken)' }}>
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Nama Barang</th>
                  <th className="text-left px-4 py-3 font-semibold">Brand</th>
                  <th className="text-left px-4 py-3 font-semibold">Nama Promotor</th>
                  <th className="text-left px-4 py-3 font-semibold">Kategori</th>
                  <th className="text-left px-4 py-3 font-semibold">Tanggal Terjual</th>
                  <th className="text-left px-4 py-3 font-semibold">Jumlah Terjual</th>
                  <th className="text-left px-4 py-3 font-semibold">Harga Terjual</th>
                  <th className="text-left px-4 py-3 font-semibold">Metode Pembayaran</th>
                  <th className="text-left px-4 py-3 font-semibold">Nominal Pembayaran / Kredit</th>
                  <th className="text-left px-4 py-3 font-semibold">Split Payment</th>
                  <th className="text-left px-4 py-3 font-semibold">DP/Split Payment</th>
                  <th className="text-left px-4 py-3 font-semibold">Laba</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center" style={{ color: 'var(--ink-faint)' }}>
                      Memuat laporan...
                    </td>
                  </tr>
                ) : laporan.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center" style={{ color: 'var(--ink-faint)' }}>
                      Belum ada data laporan.
                    </td>
                  </tr>
                ) : (
                  laporan.map((r, idx) => (
                    <tr key={`${r.nama_barang}-${r.tanggal_terjual}-${idx}`} style={{ borderTop: '1px solid var(--border)' }}>
                      <td className="px-4 py-3 font-medium" style={{ color: 'var(--ink)' }}>{r.nama_barang}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{r.brand ? r.brand.charAt(0).toUpperCase() + r.brand.slice(1) : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{r.nama_promotor || '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{r.kategori ? r.kategori.charAt(0).toUpperCase() + r.kategori.slice(1) : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{r.tanggal_terjual ? new Date(r.tanggal_terjual).toLocaleDateString('id-ID') : '-'}</td>
                      <td className="px-4 py-3 font-mono" style={{ color: 'var(--ink)' }}>{r.jumlah_terjual}</td>
                      <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink)' }}>{r.harga_terjual ? `Rp${Number(r.harga_terjual).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{r.metode_pembayaran ? r.metode_pembayaran.charAt(0).toUpperCase() + r.metode_pembayaran.slice(1) : '-'}</td>
                      <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink-muted)' }}>{r.nominal_kredit ? `Rp${Number(r.nominal_kredit).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--ink-muted)' }}>{r.split_payment ? r.split_payment.charAt(0).toUpperCase() + r.split_payment.slice(1) : '-'}</td>
                      <td className="px-4 py-3 font-mono text-[13px]" style={{ color: 'var(--ink-muted)' }}>{r.dp ? `Rp${Number(r.dp).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="px-4 py-3 font-mono text-[13px] font-medium" style={{ color: 'var(--signal-high)' }}>Rp{Number(r.laba).toLocaleString('id-ID')}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {laporan.length > 0 && (
                <tfoot>
                  <tr style={{ borderTop: '1px solid var(--border)', background: 'var(--surface-sunken)' }}>
                    <td className="px-4 py-3 font-semibold" style={{ color: 'var(--ink)' }} colSpan={5}>
                      Total Terjual / Total Laba
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold" style={{ color: 'var(--ink)' }}>{totalTerjual}</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3 font-mono font-semibold" style={{ color: 'var(--signal-high)' }}>
                      Rp{totalLaba.toLocaleString('id-ID')}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}