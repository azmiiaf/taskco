import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { WorkspaceIcon, ListIcon, TimelineIcon, TimerIcon, PlusIcon, XIcon } from '../atoms/Icons';
import { Button } from '../atoms/Button';
import { ThemeToggle } from '../atoms/ThemeToggle';
import { PomodoroLiveBadge } from '../molecules/PomodoroLiveBadge';
import { UserMenuDropdown } from '../molecules/UserMenuDropdown';

export function Header({ onOpenNewTaskModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Workspace', icon: WorkspaceIcon },
    { to: '/tasks', label: 'Tasks', icon: ListIcon },
    { to: '/timeline', label: 'Timeline', icon: TimelineIcon },
    { to: '/pomodoro', label: 'Pomodoro', icon: TimerIcon },
  ];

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
            <PomodoroLiveBadge />

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onOpenNewTaskModal}
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Tugas</span>
              <span className="sm:hidden">Tambah</span>
            </Button>

            <ThemeToggle />

            <UserMenuDropdown />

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
