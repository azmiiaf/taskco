import { SearchIcon, XIcon } from '../atoms/Icons';

export function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = 'Cari berdasarkan judul, deskripsi, atau kategori...',
  className = '',
}) {
  return (
    <div className={`relative flex-1 ${className}`}>
      <SearchIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Hapus pencarian"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5"
        >
          <XIcon className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
