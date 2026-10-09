import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  {
    label,
    id,
    type = 'text',
    value,
    onChange,
    placeholder,
    required = false,
    error,
    helperText,
    className = '',
    ...props
  },
  ref
) {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className="w-full space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-[var(--text-secondary)]">
          {label} {required && <span className="text-[var(--accent-urgent)]">*</span>}
        </label>
      )}

      <input
        ref={ref}
        id={inputId}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full px-3 py-2 text-xs sm:text-sm bg-[var(--bg-surface)] border rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus:outline-none focus:border-[var(--border-strong)] focus:ring-1 focus:ring-[var(--border-strong)] ${
          error ? 'border-[var(--accent-urgent)] ring-1 ring-[var(--accent-urgent)]' : 'border-[var(--border-subtle)]'
        } ${className}`}
        {...props}
      />

      {error && <p className="text-[11px] text-[var(--accent-urgent)]">{error}</p>}
      {helperText && !error && <p className="text-[11px] text-[var(--text-muted)]">{helperText}</p>}
    </div>
  );
});
