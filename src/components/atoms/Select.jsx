export function Select({
  label,
  id,
  value,
  onChange,
  options = [],
  required = false,
  error,
  className = '',
  ...props
}) {
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className="w-full space-y-1">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-[var(--text-secondary)]">
          {label} {required && <span className="text-[var(--accent-urgent)]">*</span>}
        </label>
      )}

      <select
        id={selectId}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border rounded text-[var(--text-primary)] transition-colors focus:outline-none focus:border-[var(--border-strong)] focus:ring-1 focus:ring-[var(--border-strong)] ${
          error ? 'border-[var(--accent-urgent)]' : 'border-[var(--border-subtle)]'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && <p className="text-[11px] text-[var(--accent-urgent)]">{error}</p>}
    </div>
  );
}
