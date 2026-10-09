export function WorkspaceMetrics({ analytics }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <span className="block text-xs font-medium text-[var(--text-secondary)]">Tugas Aktif</span>
        <span className="block text-2xl font-bold text-[var(--text-primary)] mt-1">{analytics.activeCount}</span>
        <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
          {analytics.inProgressCount} sedang berjalan
        </span>
      </div>

      <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <span className="block text-xs font-medium text-[var(--text-secondary)]">Tenggat Hari Ini</span>
        <span className="block text-2xl font-bold text-[var(--text-primary)] mt-1">{analytics.dueTodayTasks.length}</span>
        <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">Perlu diselesaikan segera</span>
      </div>

      <div
        className={`p-3.5 rounded border ${
          analytics.overdueTasks.length > 0
            ? 'border-[var(--accent-urgent)] bg-[var(--accent-urgent-bg)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
        }`}
      >
        <span className="block text-xs font-medium text-[var(--text-secondary)]">Terlambat (Overdue)</span>
        <span
          className={`block text-2xl font-bold mt-1 ${
            analytics.overdueTasks.length > 0 ? 'text-[var(--accent-urgent)]' : 'text-[var(--text-primary)]'
          }`}
        >
          {analytics.overdueTasks.length}
        </span>
        <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
          {analytics.overdueTasks.length > 0 ? 'Memerlukan tindak lanjut' : 'Jadwal terkendali'}
        </span>
      </div>

      <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <span className="block text-xs font-medium text-[var(--text-secondary)]">Tingkat Penyelesaian</span>
        <span className="block text-2xl font-bold text-[var(--accent-success)] mt-1">{analytics.completionRate}%</span>
        <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
          {analytics.completedCount} dari {analytics.totalCount} tugas selesai
        </span>
      </div>
    </div>
  );
}
