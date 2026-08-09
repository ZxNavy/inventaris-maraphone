# Inventaris Frontend (React + Tailwind)

Frontend untuk sistem informasi inventaris, dibuat untuk dikonsumsi dengan
backend Express + MySQL + JWT yang sudah kamu punya.

## Struktur folder

```
src/
  pages/            Login, DataBarang, BarangMasuk, BarangKeluar, Laporan
  components/        Sidebar, DashboardLayout, ProtectedRoute, Modal
  services/api.js    instance axios + interceptor JWT
  App.jsx            routing (react-router-dom)
  main.jsx           entry point React
```

## Cara menjalankan

1. Pastikan backend Express kamu sudah jalan di `http://localhost:5000`.
   Kalau beda, ubah `BASE_URL` di `src/services/api.js`.

2. Install dependency:

   ```bash
   npm install
   ```

3. Jalankan dev server:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:5173`.

4. Build untuk produksi:

   ```bash
   npm run build
   ```

## Catatan penyesuaian ke backend

- **Login (`Login.jsx`)** — kode mengambil token dari `res.data.token` atau
  `res.data.accessToken`. Sesuaikan dengan bentuk response `POST /api/auth/login`
  kamu yang sebenarnya.
- **Data Barang (`DataBarang.jsx`)** — field form: `nama_barang`, `kategori`,
  `harga`, `stok`. Sesuaikan nama field ini dengan skema tabel `barang` di
  MySQL kamu (mis. kalau kolomnya `id_kategori` bukan `kategori`, ganti di
  form & tabel).
- **Barang Masuk / Keluar** — mengirim `{ id_barang, jumlah }` ke
  `/api/transaksi/masuk` dan `/api/transaksi/keluar`. Validasi stok di
  `BarangKeluar.jsx` dilakukan juga di sisi client (selain validasi server),
  supaya user langsung dapat feedback sebelum request dikirim.
- **Laporan (`Laporan.jsx`)** — mengharapkan array objek dengan field
  `nama_barang`, `stok`, `total_terjual`, `laba` dari `GET /api/laporan`.
- Semua request otomatis menyertakan header `Authorization: Bearer <token>`
  lewat interceptor di `services/api.js` — kamu tidak perlu menambahkannya
  manual di tiap halaman.
- Kalau server balas `401` (token invalid/expired), interceptor otomatis
  menghapus token dan redirect ke `/login`.
