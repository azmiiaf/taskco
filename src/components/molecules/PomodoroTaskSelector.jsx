export function PomodoroTaskSelector({ tasks, activeTaskId, onSelect, onClear }) {
  return (
    <div className="max-w-md mx-auto p-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded text-left space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        <span>Tugas Yang Sedang Dikerjakan</span>
        {activeTaskId && (
          <button
            type="button"
            onClick={onClear}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] lowercase"
          >
            (lepaskan)
          </button>
        )}
      </div>

      <select
        value={activeTaskId || ''}
        onChange={(e) => {
          const val = e.target.value;
          if (!val) {
            onClear();
          } else {
            const found = tasks.find((t) => t.id === val);
            onSelect(val, found ? found.title : '');
          }
        }}
        className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
      >
        <option value="">-- Tanpa asosiasi tugas khusus --</option>
        {tasks.map((t) => (
          <option key={t.id} value={t.id}>
            [{t.group || 'General'}] {t.title}
          </option>
        ))}
      </select>
    </div>
  );
}
