import { AlertTriangleIcon, CheckIcon } from '../atoms/Icons';

export function AlertBox({ type = 'error', message, title, className = '' }) {
  if (!message && !title) return null;

  const styles = {
    error: 'bg-[var(--accent-urgent-bg)] border-[var(--accent-urgent)] text-[var(--accent-urgent)]',
    success: 'bg-[var(--accent-success-bg)] border-[var(--accent-success)] text-[var(--accent-success)]',
    info: 'bg-[var(--bg-surface-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]',
  };

  const icons = {
    error: <AlertTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />,
    success: <CheckIcon className="w-4 h-4 shrink-0 mt-0.5" />,
    info: <AlertTriangleIcon className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-progress)]" />,
  };

  return (
    <div
      role="alert"
      className={`p-3 border rounded text-xs flex items-start gap-2 ${
        styles[type] || styles.error
      } ${className}`}
    >
      {icons[type]}
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className="text-[11px] leading-relaxed">{message}</p>}
      </div>
    </div>
  );
}
