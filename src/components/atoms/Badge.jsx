export function PriorityBadge({ priority, className = '' }) {
  const styles = {
    urgent: 'text-[var(--accent-urgent)] bg-[var(--accent-urgent-bg)] border-[var(--accent-urgent)]',
    high: 'text-[var(--text-primary)] bg-[var(--bg-surface-subtle)] border-[var(--border-strong)]',
    medium: 'text-[var(--text-secondary)] bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)]',
    low: 'text-[var(--text-muted)] bg-[var(--bg-surface)] border-[var(--border-subtle)]',
  };

  const labels = {
    urgent: 'Mendesak',
    high: 'Tinggi',
    medium: 'Sedang',
    low: 'Rendah',
  };

  return (
    <span
      className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded border font-semibold ${
        styles[priority] || styles.medium
      } ${className}`}
    >
      {labels[priority] || priority}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const styles = {
    completed: 'bg-[var(--accent-success-bg)] text-[var(--accent-success)] border-[var(--accent-success)]',
    in_progress: 'bg-[var(--accent-progress-bg)] text-[var(--accent-progress)] border-[var(--accent-progress)]',
    not_started: 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  };

  const labels = {
    completed: 'Selesai',
    in_progress: 'Sedang Berjalan',
    not_started: 'Belum Dimulai',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded border font-medium ${
        styles[status] || styles.not_started
      } ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
      <span>{labels[status] || status}</span>
    </span>
  );
}

export function GroupTag({ group = 'General', className = '' }) {
  return (
    <span
      className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium ${className}`}
    >
      {group}
    </span>
  );
}
