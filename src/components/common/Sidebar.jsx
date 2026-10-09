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

export function Sidebar({ isOpen, onClose, onOpenNewTaskModal }) {
  const { theme, toggleTheme } = useTheme();
  const { isRunning, remainingSeconds, mode } = usePomodoro();
  const { user, signOut } = useAuth();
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
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden transition-opacity backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Brand Header */}
          <div className="h-14 px-5 flex items-center justify-between border-b border-[var(--border-subtle)]">
            <NavLink
              to="/"
              onClick={onClose}
              className="flex items-center gap-2.5 font-bold text-base tracking-tight text-[var(--text-primary)]"
            >
              <div className="w-7 h-7 rounded-lg bg-[var(--text-primary)] flex items-center justify-center text-[var(--bg-surface)] text-xs font-black shadow-sm">
                T
              </div>
              <div className="flex flex-col">
                <span className="leading-tight">TaskCo</span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] tracking-normal">Manajemen Tugas</span>
              </div>
            </NavLink>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-md transition-colors"
              aria-label="Tutup sidebar"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Button */}
          <div className="p-4 pb-2">
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onOpenNewTaskModal();
              }}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded-lg hover:opacity-90 active:scale-[0.99] transition-all shadow-sm min-h-[40px]"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Tambah Tugas Baru</span>
            </button>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 px-3 py-3 overflow-y-auto space-y-6">
            <div>
              <p className="px-3 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                Menu Utama
              </p>
              <nav className="space-y-1" aria-label="Sidebar Navigation">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-lg transition-all ${
                          isActive
                            ? 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-semibold border-l-2 border-[var(--text-primary)] shadow-xs'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            {/* Live Active Pomodoro Card (Widget in Sidebar) */}
            {isRunning && (
              <div className="mx-1 p-3 bg-[var(--accent-progress-bg)] border border-[var(--accent-progress)] rounded-lg text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-progress)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent-progress)] animate-pulse" />
                    {mode === 'focus' ? 'Sesi Fokus' : 'Istirahat'}
                  </span>
                  <TimerIcon className="w-3.5 h-3.5 text-[var(--accent-progress)]" />
                </div>
                <div className="text-lg font-mono font-bold text-[var(--text-primary)]">
                  {formatTimer(remainingSeconds)}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    navigate('/pomodoro');
                  }}
                  className="w-full text-center text-[11px] font-medium text-[var(--accent-progress)] hover:underline"
                >
                  Buka Pomodoro Timer &rarr;
                </button>
              </div>
            )}
          </div>

          {/* User Profile & Theme Settings Bottom Section */}
          <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-lg transition-colors"
            >
              <span className="flex items-center gap-2">
                {theme === 'light' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
                <span>{theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}</span>
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                {theme === 'light' ? 'Off' : 'On'}
              </span>
            </button>

            {/* User Account Info / Sign Out */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-haspopup="menu"
                  aria-expanded={userDropdownOpen}
                  className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[var(--bg-surface-subtle)] transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="w-8 h-8 rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] flex items-center justify-center text-xs font-bold text-[var(--text-primary)] shrink-0">
                      {getUserInitials(user.fullName, user.email)}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.fullName || 'Pengguna'}</p>
                      <p className="text-[10px] text-[var(--text-secondary)] truncate">{user.email}</p>
                    </div>
                  </div>
                  <ChevronDownIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 ml-1" />
                </button>

                {userDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute bottom-full left-0 right-0 mb-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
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
                        onClose?.();
                        signOut();
                        navigate('/auth');
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-[var(--accent-urgent)] hover:bg-[var(--bg-surface-subtle)] transition-colors flex items-center justify-between font-medium"
                    >
                      <span>Keluar (Sign Out)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={onClose}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
              >
                Masuk / Register
              </Link>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
