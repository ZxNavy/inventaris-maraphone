// Reads stock level the way you'd read phone signal strength — a small nod
// to what this shop actually sells. 0-4 bars, colored by how healthy the
// stock is. Reusable anywhere a stok number is shown.
const THRESHOLDS = [
  { max: 0, level: 0, label: 'Habis' },
  { max: 5, level: 1, label: 'Menipis' },
  { max: 15, level: 2, label: 'Cukup' },
  { max: 30, level: 3, label: 'Baik' },
  { max: Infinity, level: 4, label: 'Aman' },
];

const COLORS = {
  1: 'var(--signal-low)',
  2: 'var(--signal-mid)',
  3: 'var(--signal-high)',
  4: 'var(--signal-high)',
};

const HEIGHTS = [5, 8, 11, 14];

export default function StockSignal({ stok, showLabel = false, size = 'md' }) {
  const value = Number(stok) || 0;
  const { level, label } = THRESHOLDS.find((t) => value <= t.max);
  const color = COLORS[level] || 'var(--ink-faint)';
  const barWidth = size === 'sm' ? 2 : 3;

  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-end gap-[2px]" title={`${value} unit — ${label}`}>
        {HEIGHTS.map((h, i) => (
          <span
            key={i}
            style={{
              width: barWidth,
              height: h,
              background: i < level ? color : 'var(--border)',
              borderRadius: 1,
            }}
          />
        ))}
      </span>
      {showLabel && (
        <span className="font-mono text-xs" style={{ color }}>
          {value} · {label}
        </span>
      )}
    </span>
  );
}