import { useNavigate } from 'react-router-dom';
import { usePomodoro } from '../../contexts/PomodoroContext';

export function PomodoroLiveBadge({ className = '' }) {
  const { isRunning, remainingSeconds, mode } = usePomodoro();
  const navigate = useNavigate();

  if (!isRunning) return null;

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <button
      type="button"
      onClick={() => navigate('/pomodoro')}
      className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[var(--accent-progress-bg)] text-[var(--accent-progress)] border border-[var(--accent-progress)] rounded hover:opacity-90 transition-opacity focus:outline-none focus:ring-1 focus:ring-[var(--accent-progress)] ${className}`}
      title="Buka timer Pomodoro yang sedang aktif"
    >
      <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
      <span>{mode === 'focus' ? 'Fokus' : 'Istirahat'}: {formatTimer(remainingSeconds)}</span>
    </button>
  );
}
