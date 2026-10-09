export function WorkloadCard({
  label,
  value,
  subtitle,
  variant = 'default',
  className = '',
}) {
  const variantStyles = {
    default: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]',
    urgent: 'border-[var(--accent-urgent)] bg-[var(--accent-urgent-bg)] text-[var(--accent-urgent)]',
    success: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-success)]',
  };

  return (
    <div
      className={`p-3.5 rounded border transition-colors ${
        variantStyles[variant] || variantStyles.default
      } ${className}`}
    >
      <span className="block text-xs font-medium text-[var(--text-secondary)]">{label}</span>
      <span className="block text-2xl font-bold mt-1">{value}</span>
      {subtitle && <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">{subtitle}</span>}
    </div>
  );
}
