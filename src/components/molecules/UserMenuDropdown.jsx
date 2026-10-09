import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ChevronDownIcon } from '../atoms/Icons';

export function UserMenuDropdown({ className = '' }) {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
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

  const getUserInitials = (name, email) => {
    if (name) {
      const parts = name.trim().split(' ');
      if (parts.length > 1) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return name.slice(0, 2).toUpperCase();
    }
    if (email) {
      return email.slice(0, 2).toUpperCase();
    }
    return 'TK';
  };

  if (!user) {
    return (
      <Link
        to="/auth"
        className="px-3 py-1.5 text-xs font-semibold rounded border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors min-h-[36px] flex items-center"
      >
        Masuk
      </Link>
    );
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex items-center gap-1.5 p-1 rounded hover:bg-[var(--bg-surface-subtle)] transition-colors text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--border-strong)]"
      >
        <div className="w-7 h-7 rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] flex items-center justify-center text-[10px] font-bold text-[var(--text-primary)]">
          {getUserInitials(user.fullName, user.email)}
        </div>
        <ChevronDownIcon className="w-3 h-3 text-[var(--text-muted)] hidden sm:inline" />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-1 w-52 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-lg py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-3 py-2 border-b border-[var(--border-subtle)]">
            <p className="font-semibold text-[var(--text-primary)] truncate">{user.fullName || 'Pengguna'}</p>
            <p className="text-[11px] text-[var(--text-secondary)] truncate">{user.email}</p>
            <div className="mt-1 inline-flex items-center gap-1 text-[10px] px-1.5 py-0.2 rounded bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]">
              <span>Sesi aktif: 7 hari</span>
            </div>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              signOut();
              navigate('/auth');
            }}
            className="w-full text-left px-3 py-2 text-xs text-[var(--accent-urgent)] hover:bg-[var(--bg-surface-subtle)] transition-colors flex items-center justify-between"
          >
            <span>Keluar (Sign Out)</span>
          </button>
        </div>
      )}
    </div>
  );
}
