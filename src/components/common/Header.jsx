import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { usePomodoro } from '../../contexts/PomodoroContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  ListIcon,
  SunIcon,
  MoonIcon,
  PlusIcon,
  ChevronDownIcon
} from './Icons';

export function Header({ onToggleSidebar, onOpenNewTaskModal }) {
  const { theme, toggleTheme } = useTheme();
  const { isRunning, remainingSeconds, mode } = usePomodoro();
  const { user, signOut } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    }
    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userDropdownOpen]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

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

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Workspace';
    if (path.startsWith('/tasks')) return 'Tugas & Pekerjaan';
    if (path.startsWith('/timeline')) return 'Timeline Jadwal';
    if (path.startsWith('/pomodoro')) return 'Pomodoro Focus Timer';
    if (path.startsWith('/auth')) return 'Autentikasi';
    return 'TaskCo';
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] h-14 flex items-center px-4 sm:px-6">
      <div className="w-full flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu Button & Desktop Page Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Buka menu sidebar"
            className="md:hidden p-2 -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-lg transition-colors"
          >
            <ListIcon className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight">
              {getPageTitle()}
            </h1>
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Pomodoro Pill */}
          {isRunning && (
            <button
              type="button"
              onClick={() => navigate('/pomodoro')}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[var(--accent-progress-bg)] text-[var(--accent-progress)] border border-[var(--accent-progress)] rounded-md hover:opacity-90 transition-opacity"
              title="Buka timer Pomodoro"
            >
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span className="hidden sm:inline">{mode === 'focus' ? 'Fokus' : 'Istirahat'}:</span>
              <span className="font-mono font-bold">{formatTimer(remainingSeconds)}</span>
            </button>
          )}

          {/* Quick Add Task Button */}
          <button
            type="button"
            onClick={onOpenNewTaskModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded-md hover:opacity-90 transition-opacity min-h-[34px]"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tambah Tugas</span>
          </button>

          {/* Theme Toggle (Desktop & Header Quick Access) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-md transition-colors min-h-[34px] min-w-[34px] flex items-center justify-center"
          >
            {theme === 'light' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
          </button>

          {/* User Profile Dropdown (Desktop Header) */}
          <div className="hidden sm:block relative" ref={userMenuRef}>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 p-1 rounded-md hover:bg-[var(--bg-surface-subtle)] transition-colors text-xs font-medium text-[var(--text-primary)]"
                >
                  <div className="w-7 h-7 rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] flex items-center justify-center text-[10px] font-bold text-[var(--text-primary)]">
                    {getUserInitials(user.fullName, user.email)}
                  </div>
                  <ChevronDownIcon className="w-3 h-3 text-[var(--text-muted)]" />
                </button>

                {userDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-1.5 w-52 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-lg py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  >
                    <div className="px-3 py-2 border-b border-[var(--border-subtle)]">
                      <p className="font-semibold text-[var(--text-primary)] truncate">{user.fullName || 'Pengguna'}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">{user.email}</p>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        signOut();
                        navigate('/auth');
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-[var(--accent-urgent)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/auth"
                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
