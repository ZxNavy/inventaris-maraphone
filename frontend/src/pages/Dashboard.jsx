import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import StockSignal from '../components/StockSignal.jsx';

function StatCard({ label, value, accent, children }) {
  return (
    <div
      className="p-5"
      style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}
    >
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>{label}</p>
      <p className="font-display text-2xl font-semibold mt-1" style={{ color: accent || 'var(--ink)' }}>{value}</p>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const [barang, setBarang] = useState([]);
  const [masuk, setMasuk] = useState([]);
  const [keluar, setKeluar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError('');

      try {
        const [barangRes, masukRes, keluarRes] = await Promise.all([
          api.get('/barang'),
          api.get('/transaksi/masuk'),
          api.get('/transaksi/keluar'),
        ]);

        setBarang(barangRes.data.data || barangRes.data || []);
        setMasuk(masukRes.data.data || masukRes.data || []);
        setKeluar(keluarRes.data.data || keluarRes.data || []);
      } catch (err) {
        setError('Gagal memuat data dashboard.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const totalBarang = barang.length;
  const totalStok = barang.reduce((sum, item) => sum + Number(item.stok || 0), 0);
  const motivasiList = [
    'Setiap langkah kecil hari ini adalah kemajuan yang nyata.',
    'Kesuksesan datang dari konsistensi, bukan semangat sesaat.',
    'Selesaikan satu hal dengan baik, lalu lanjutkan ke hal berikutnya.',
    'Inventaris yang rapi membuat bisnis lebih tenang dan terarah.',
    'Hari ini adalah kesempatan untuk bekerja lebih cerdas.',
    'Kedisiplinan kecil hari ini akan membawa hasil besar di kemudian hari.',
    'Rak perlu semangat, Seng penting mangkat',
  ];
  const todayKey = new Date().toISOString().slice(0, 10);
  const motivasiIndex = Array.from(todayKey).reduce((sum, char) => sum + char.charCodeAt(0), 0) % motivasiList.length;
  const motivasiHariIni = motivasiList[motivasiIndex];
  const barangStokMenipis = barang.filter((item) => Number(item.stok || 0) <= 5);
  const stokMenipis = barangStokMenipis.length;
  const totalMasuk = masuk.length;
  const totalKeluar = keluar.length;

  function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  function isToday(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    const now = new Date();
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  }

  const labaHariIni = keluar
    .filter((item) => isToday(item.tanggal))
    .reduce((sum, item) => {
      const barangItem = barang.find((b) => String(b.id_barang) === String(item.id_barang));
      if (!barangItem) return sum;

      const hargaPenjualan = Number(item.harga_penjualan || 0);
      const hargaModal = Number(barangItem.harga_modal || 0);
      const keuntunganPerUnit = hargaPenjualan > 0 ? hargaPenjualan - hargaModal : Number(barangItem.harga_jual || 0) - hargaModal;
      return sum + Number(item.jumlah || 0) * keuntunganPerUnit;
    }, 0);

  const aktivitasTerbaru = [...masuk, ...keluar]
    .map((item) => ({
      ...item,
      jenis: item.id_masuk ? 'masuk' : 'keluar',
      label: item.id_masuk ? 'Barang Masuk' : 'Barang Keluar',
      tanggal: item.tanggal || item.created_at,
    }))
    .sort((a, b) => new Date(b.tanggal || 0) - new Date(a.tanggal || 0))
    .slice(0, 6);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-wide" style={{ color: 'var(--ink-faint)' }}>Ringkasan</p>
          <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Dashboard</h1>
        </div>
        <Link
          to="/barang"
          className="text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-opacity hover:opacity-90"
          style={{ background: 'var(--primary)' }}
        >
          Kelola Barang
        </Link>
      </div>

      {error && (
        <div className="mb-4 text-sm rounded-lg px-3.5 py-2.5" style={{ color: '#C0293B', background: '#FFEDEF', border: '1px solid #FFD3D8' }}>
          {error}
        </div>
      )}

      <div
        className="mb-6 p-4 flex items-center gap-3"
        style={{ borderRadius: 'var(--radius-lg)', background: 'var(--primary-tint)', border: '1px solid #DCD8FB' }}
      >
        <span className="text-lg">✦</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--primary-dark)' }}>Motivasi Hari Ini</p>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--ink)' }}>{motivasiHariIni}</p>
        </div>
      </div>

      {loading ? (
        <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>Memuat dashboard...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
            <StatCard label="Total Barang" value={totalBarang} />
            <StatCard label="Total Stok" value={totalStok} />
            <StatCard label="Barang Menipis" value={stokMenipis} accent={stokMenipis > 0 ? 'var(--signal-low)' : 'var(--ink)'}>
              {barangStokMenipis.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {barangStokMenipis.slice(0, 4).map((item) => (
                    <li key={item.id_barang} className="flex items-center justify-between gap-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      <span className="truncate">{item.nama_barang}</span>
                      <StockSignal stok={item.stok} size="sm" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs" style={{ color: 'var(--ink-muted)' }}>Tidak ada barang yang stoknya menipis.</p>
              )}
            </StatCard>
            <StatCard label="Laba Hari Ini" value={formatRupiah(labaHariIni)} accent="var(--signal-high)" />
            <StatCard label="Transaksi" value={totalMasuk + totalKeluar} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="p-5" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>Aktivitas Terbaru</h2>
                <Link to="/laporan" className="text-sm font-medium" style={{ color: 'var(--primary)' }}>
                  Lihat laporan
                </Link>
              </div>

              <div className="space-y-2">
                {aktivitasTerbaru.length === 0 ? (
                  <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>Belum ada aktivitas.</p>
                ) : (
                  aktivitasTerbaru.map((item, index) => (
                    <div
                      key={`${item.jenis}-${item.id_masuk || item.id_keluar || index}`}
                      className="rounded-xl p-3.5 flex items-center justify-between"
                      style={{ background: 'var(--surface-sunken)' }}
                    >
                      <div>
                        <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{item.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                          {item.nama_barang || 'Barang'} · {item.jumlah || 0} unit
                        </p>
                      </div>
                      <span
                        className="text-xs font-mono px-2.5 py-1 rounded-full font-medium"
                        style={
                          item.jenis === 'masuk'
                            ? { color: '#0E8F6F', background: '#DEFBF3' }
                            : { color: '#C0293B', background: '#FFEDEF' }
                        }
                      >
                        {item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-5" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <h2 className="font-display font-semibold text-[15px] mb-4" style={{ color: 'var(--ink)' }}>Aksi Cepat</h2>
              <div className="space-y-2">
                {[
                  { to: '/barang', title: 'Tambah atau edit barang', desc: 'Kelola daftar barang utama dan stok.' },
                  { to: '/masuk', title: 'Catat barang masuk', desc: 'Tambahkan stok baru dan lihat riwayat masuk.' },
                  { to: '/keluar', title: 'Catat barang keluar', desc: 'Kurangi stok saat barang dipakai atau dijual.' },
                ].map((action) => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="flex items-center justify-between rounded-xl p-3.5 transition-colors"
                    style={{ border: '1px solid var(--border)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-sunken)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{action.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>{action.desc}</p>
                    </div>
                    <span style={{ color: 'var(--ink-faint)' }}>→</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}