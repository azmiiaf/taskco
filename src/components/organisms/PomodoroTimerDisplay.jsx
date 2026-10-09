import { PlayIcon, PauseIcon, RotateCcwIcon } from '../common/Icons';

export function PomodoroTimerDisplay({
  mode,
  settings,
  remainingSeconds,
  progressPercent,
  isRunning,
  onSwitchMode,
  onStart,
  onPause,
  onReset,
  children,
}) {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-6 sm:p-10 text-center space-y-6 shadow-sm">
      {/* Mode Selector Tabs */}
      <div className="inline-flex rounded border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-surface-subtle)]">
        {[
          { key: 'focus', label: `Fokus (${settings.focus}m)` },
          { key: 'shortBreak', label: `Istirahat Pendek (${settings.shortBreak}m)` },
          { key: 'longBreak', label: `Istirahat Panjang (${settings.longBreak}m)` },
        ].map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSwitchMode(key)}
            className={`px-3 sm:px-4 py-1.5 text-xs font-medium rounded transition-colors ${
              mode === key
                ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Countdown */}
      <div className="py-4 select-none">
        <div className="text-6xl sm:text-7xl font-mono font-bold tracking-tight text-[var(--text-primary)]">
          {formatTime(remainingSeconds)}
        </div>
        <div className="w-48 h-1 bg-[var(--bg-surface-subtle)] mx-auto mt-4 rounded overflow-hidden">
          <div
            className="h-full bg-[var(--text-primary)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Task selector slot */}
      {children}

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 pt-2">
        {isRunning ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded hover:bg-[var(--border-subtle)] transition-colors min-h-[44px]"
          >
            <PauseIcon className="w-4 h-4" />
            <span>Jeda (Pause)</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity min-h-[44px]"
          >
            <PlayIcon className="w-4 h-4" />
            <span>{remainingSeconds < (settings[mode] || 25) * 60 ? 'Lanjutkan' : 'Mulai Sesi'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onReset(mode)}
          title="Reset timer ke durasi awal"
          className="p-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)] rounded transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <RotateCcwIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
