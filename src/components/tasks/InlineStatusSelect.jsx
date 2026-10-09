import { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon, CheckIcon } from '../common/Icons';

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Belum Dimulai' },
  { value: 'in_progress', label: 'Sedang Berjalan' },
  { value: 'completed', label: 'Selesai' },
];

export function InlineStatusSelect({ status, onChange, size = 'sm' }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const currentOption =
    STATUS_OPTIONS.find((opt) => opt.value === status) || STATUS_OPTIONS[0];

  const getStatusBadgeStyle = (val) => {
    if (val === 'completed') {
      return 'bg-[var(--accent-success-bg)] text-[var(--accent-success)] border-[var(--accent-success)]';
    }
    if (val === 'in_progress') {
      return 'bg-[var(--accent-progress-bg)] text-[var(--accent-progress)] border-[var(--accent-progress)]';
    }
    return 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]';
  };

  const handleSelect = (val, e) => {
    e.stopPropagation();
    onChange(val);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef} onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`inline-flex items-center gap-1.5 font-medium border rounded transition-colors focus:ring-1 focus:ring-[var(--border-strong)] ${getStatusBadgeStyle(
          status
        )} ${size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5'}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
        <span>{currentOption.label}</span>
        <ChevronDownIcon className="w-3 h-3 opacity-70" />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute z-30 mt-1 min-w-[140px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded shadow-sm py-1 focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = opt.value === status;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={(e) => handleSelect(opt.value, e)}
                className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between transition-colors hover:bg-[var(--bg-surface-subtle)] ${
                  isSelected ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      opt.value === 'completed'
                        ? 'bg-[var(--accent-success)]'
                        : opt.value === 'in_progress'
                        ? 'bg-[var(--accent-progress)]'
                        : 'bg-[var(--text-muted)]'
                    }`}
                  />
                  <span>{opt.label}</span>
                </div>
                {isSelected && <CheckIcon className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
