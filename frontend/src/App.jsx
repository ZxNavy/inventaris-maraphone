import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DataBarang from './pages/DataBarang.jsx';
import BarangMasuk from './pages/BarangMasuk.jsx';
import BarangKeluar from './pages/BarangKeluar.jsx';
import Laporan from './pages/Laporan.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/barang" element={<DataBarang />} />
            <Route path="/masuk" element={<BarangMasuk />} />
            <Route path="/keluar" element={<BarangKeluar />} />
            <Route path="/laporan" element={<Laporan />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
