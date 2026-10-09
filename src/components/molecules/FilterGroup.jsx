export function FilterGroup({
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  dueDateFilter,
  setDueDateFilter,
  sortBy,
  setSortBy,
  className = '',
}) {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs ${className}`}>
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
        aria-label="Filter Status"
      >
        <option value="all">Semua Status</option>
        <option value="not_started">Belum Dimulai</option>
        <option value="in_progress">Sedang Berjalan</option>
        <option value="completed">Selesai</option>
      </select>

      <select
        value={priorityFilter}
        onChange={(e) => setPriorityFilter(e.target.value)}
        className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
        aria-label="Filter Prioritas"
      >
        <option value="all">Semua Prioritas</option>
        <option value="urgent">Mendesak</option>
        <option value="high">Tinggi</option>
        <option value="medium">Sedang</option>
        <option value="low">Rendah</option>
      </select>

      <select
        value={dueDateFilter}
        onChange={(e) => setDueDateFilter(e.target.value)}
        className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
        aria-label="Filter Tenggat Waktu"
      >
        <option value="all">Semua Tenggat</option>
        <option value="today">Hari Ini</option>
        <option value="this_week">Minggu Ini</option>
        <option value="overdue">Overdue (Terlambat)</option>
      </select>

      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
        aria-label="Urutkan"
      >
        <option value="deadline_asc">Tenggat (Terdekat)</option>
        <option value="deadline_desc">Tenggat (Terjauh)</option>
        <option value="priority">Prioritas Tertinggi</option>
        <option value="created_desc">Terbaru Dibuat</option>
      </select>
    </div>
  );
}
