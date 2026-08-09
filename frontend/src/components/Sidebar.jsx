import { NavLink, useNavigate } from 'react-router-dom';

const allMenuItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'grid' },
  { to: '/barang', label: 'Data Barang', icon: 'box' },
  { to: '/masuk', label: 'Barang Masuk', icon: 'in' },
  { to: '/keluar', label: 'Barang Keluar', icon: 'out' },
  { to: '/laporan', label: 'Laporan', icon: 'chart' },
];

function Icon({ name }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'grid':
      return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
    case 'box':
      return <svg {...common}><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></svg>;
    case 'in':
      return <svg {...common}><path d="M12 5v11" /><path d="M7 12l5 5 5-5" /><path d="M5 20h14" /></svg>;
    case 'out':
      return <svg {...common}><path d="M12 19V8" /><path d="M7 12l5-5 5 5" /><path d="M5 4h14" /></svg>;
    case 'chart':
      return <svg {...common}><path d="M4 20V10" /><path d="M12 20V4" /><path d="M20 20v-7" /></svg>;
    default:
      return null;
  }
}

// Logo mark: same signal-bar language used for stock, doubled as the brand mark.
function SignalMark() {
  const heights = [7, 11, 15, 19];
  return (
    <span className="inline-flex items-end gap-[3px]">
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            width: 4,
            height: h,
            borderRadius: 2,
            background: i < 3 ? 'linear-gradient(180deg, #8B7CFF, #5B4FE9)' : 'rgba(255,255,255,0.18)',
          }}
        />
      ))}
    </span>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'Admin';
  const role = (localStorage.getItem('role') || 'admin').toLowerCase();
  const menuItems = role === 'promotor'
    ? allMenuItems.filter((item) => item.to !== '/masuk' && item.to !== '/keluar')
    : allMenuItems;

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    navigate('/login', { replace: true });
  }

  return (
    <aside
      className="w-64 h-full flex flex-col overflow-y-auto"
      style={{
        background: 'linear-gradient(180deg, var(--side-bg-1), var(--side-bg-2))',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div className="px-6 py-6 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <SignalMark />
        <div>
          <div className="font-display font-semibold text-white text-[15px] leading-tight tracking-tight">Maraphone</div>
          <div className="text-[11px] font-mono" style={{ color: 'var(--side-ink-dim)' }}>inventaris &amp; penjualan</div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive ? 'text-white' : 'hover:text-white'
              }`
            }
            style={({ isActive }) => ({
              color: isActive ? '#FFFFFF' : 'var(--side-ink)',
              background: isActive ? 'rgba(91,79,233,0.35)' : 'transparent',
            })}
          >
            {({ isActive }) => (
              <>
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-full transition-all"
                  style={{ width: 3, height: isActive ? 18 : 0, background: '#8B7CFF' }}
                />
                <Icon name={item.icon} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-5" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div
          className="flex items-center gap-3 px-3 py-3 rounded-xl mb-2"
          style={{ background: 'rgba(255,255,255,0.04)' }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-display text-xs font-semibold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#8B7CFF,#5B4FE9)' }}
          >
            {username.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-sm text-white truncate">{username}</div>
            <div className="text-[11px] font-mono uppercase tracking-wide" style={{ color: 'var(--side-ink-dim)' }}>{role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          style={{ color: '#FF9A9A' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,91,110,0.12)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          Keluar
        </button>
      </div>
    </aside>
  );
}