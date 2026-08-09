import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      <aside className="print:hidden sticky top-0 h-screen flex-shrink-0">
        <Sidebar />
      </aside>
      <main className="flex-1 min-w-0 p-6 md:p-8 print:p-0">
        <Outlet />
      </main>
    </div>
  );
}