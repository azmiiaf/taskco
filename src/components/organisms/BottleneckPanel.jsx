import { AlertTriangleIcon } from '../common/Icons';

export function BottleneckPanel({ bottlenecks }) {
  if (bottlenecks.length === 0) return null;

  return (
    <div className="p-3.5 border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] rounded space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
        <AlertTriangleIcon className="w-4 h-4 text-[var(--accent-urgent)]" />
        <span>Peringatan Penjadwalan &amp; Potensi Hambatan ({bottlenecks.length})</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
        {bottlenecks.map((item, idx) => (
          <div key={idx} className="p-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded">
            <span className="font-semibold text-[var(--text-primary)] block">{item.title}</span>
            <p className="text-[var(--text-secondary)] text-[11px] mt-0.5">{item.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
