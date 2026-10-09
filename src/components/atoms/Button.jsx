export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  title,
  'aria-label': ariaLabel,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded transition-all focus:outline-none focus:ring-2 focus:ring-[var(--ring-focus)] focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary:
      'bg-[var(--text-primary)] text-[var(--bg-surface)] hover:opacity-90 active:scale-[0.99]',
    secondary:
      'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)]',
    outline:
      'border border-[var(--border-strong)] text-[var(--text-primary)] bg-transparent hover:bg-[var(--bg-surface-subtle)]',
    ghost:
      'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]',
    danger:
      'bg-[var(--accent-urgent-bg)] text-[var(--accent-urgent)] border border-[var(--accent-urgent)] hover:opacity-90',
  };

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 min-h-[36px] gap-1.5',
    md: 'text-xs sm:text-sm px-4 py-2 min-h-[44px] gap-2',
    icon: 'p-2 min-h-[36px] min-w-[36px] text-xs',
    'icon-touch': 'p-2.5 min-h-[44px] min-w-[44px] text-sm',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${
        sizeStyles[size] || sizeStyles.md
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
