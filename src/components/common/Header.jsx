import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { usePomodoro } from '../../contexts/PomodoroContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  WorkspaceIcon,
  ListIcon,
  TimelineIcon,
  TimerIcon,
  SunIcon,
  MoonIcon,
  PlusIcon,
  XIcon,
  ChevronDownIcon
} from './Icons';

export function Header({ onOpenNewTaskModal }) {
  const { theme, toggleTheme } = useTheme();
  const { isRunning, remainingSeconds, mode } = usePomodoro();
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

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

  const navLinks = [
    { to: '/', label: 'Workspace', icon: WorkspaceIcon },
    { to: '/tasks', label: 'Tasks', icon: ListIcon },
    { to: '/timeline', label: 'Timeline', icon: TimelineIcon },
    { to: '/pomodoro', label: 'Pomodoro', icon: TimerIcon },
  ];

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

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Brand & Desktop Navigation */}
          <div className="flex items-center gap-6">
            <NavLink
              to="/"
              className="flex items-center gap-2 font-bold text-base tracking-tight text-[var(--text-primary)]"
            >
              <div className="w-6 h-6 rounded bg-[var(--text-primary)] flex items-center justify-center text-[var(--bg-surface)] text-xs font-black">
                T
              </div>
              <span>TaskCo</span>
            </NavLink>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                      }`
                    }
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Pomodoro Pill (if active) */}
            {isRunning && (
              <button
                type="button"
                onClick={() => navigate('/pomodoro')}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[var(--accent-progress-bg)] text-[var(--accent-progress)] border border-[var(--accent-progress)] rounded hover:opacity-90 transition-opacity"
                title="Buka timer Pomodoro yang sedang aktif"
              >
                <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                <span>{mode === 'focus' ? 'Fokus' : 'Istirahat'}: {formatTimer(remainingSeconds)}</span>
              </button>
            )}

            {/* Quick Add Task Button */}
            <button
              type="button"
              onClick={onOpenNewTaskModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity min-h-[36px]"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Tugas</span>
              <span className="sm:hidden">Tambah</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Beralih ke mode gelap' : 'Beralih ke mode terang'}
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              {theme === 'light' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
            </button>

            {/* User Auth Profile / Login Button */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-haspopup="menu"
                  aria-expanded={userDropdownOpen}
                  className="flex items-center gap-1.5 p-1 rounded hover:bg-[var(--bg-surface-subtle)] transition-colors text-xs font-medium text-[var(--text-primary)]"
                >
                  <div className="w-7 h-7 rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] flex items-center justify-center text-[10px] font-bold text-[var(--text-primary)]">
                    {getUserInitials(user.fullName, user.email)}
                  </div>
                  <ChevronDownIcon className="w-3 h-3 text-[var(--text-muted)] hidden sm:inline" />
                </button>

                {userDropdownOpen && (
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
                        setUserDropdownOpen(false);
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
            ) : (
              <Link
                to="/auth"
                className="px-3 py-1.5 text-xs font-semibold rounded border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
              >
                Masuk
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <XIcon className="w-5 h-5" /> : <ListIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded min-h-[44px] transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
}
