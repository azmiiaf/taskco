export function WeeklyDayCell({
  dayName,
  dayNum,
  isToday,
  taskCount,
  onClick,
  className = '',
}) {
  return (
    <div
      onClick={onClick}
      className={`p-2 rounded text-center border transition-colors ${
        isToday
          ? 'border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] font-bold'
          : 'border-transparent hover:bg-[var(--bg-surface-subtle)]'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <span className="block text-[10px] text-[var(--text-muted)] uppercase">{dayName}</span>
      <span className="block text-xs font-semibold text-[var(--text-primary)]">{dayNum}</span>
      <div className="mt-1.5 min-h-[18px] flex items-center justify-center">
        {taskCount > 0 ? (
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] rounded-full bg-[var(--text-primary)] text-[var(--bg-surface)] font-medium">
            {taskCount}
          </span>
        ) : (
          <span className="text-[10px] text-[var(--text-muted)]">•</span>
        )}
      </div>
    </div>
  );
}
