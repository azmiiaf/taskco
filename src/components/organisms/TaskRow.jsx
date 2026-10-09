import { CheckIcon, PlayIcon, EditIcon, TrashIcon } from '../atoms/Icons';
import { PriorityBadge, GroupTag } from '../atoms/Badge';
import { InlineStatusSelect } from '../molecules/InlineStatusSelect';

export function TaskRow({
  task,
  todayStr,
  onNavigateDetail,
  onToggleStatus,
  onStartPomodoro,
  onEdit,
  onDelete,
}) {
  const isOverdue = task.due_date && task.due_date < todayStr && task.status !== 'completed';
  const isCompleted = task.status === 'completed';

  return (
    <div
      onClick={() => onNavigateDetail(task.id)}
      className="p-3.5 md:px-4 md:py-3 hover:bg-[var(--bg-surface-subtle)] cursor-pointer transition-colors flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-3 md:items-center"
    >
      {/* Title & Description */}
      <div className="md:col-span-5 space-y-0.5 pr-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus(task.id);
            }}
            aria-label={isCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
              isCompleted
                ? 'bg-[var(--accent-success)] border-[var(--accent-success)] text-white'
                : 'border-[var(--border-strong)] hover:border-[var(--text-primary)]'
            }`}
          >
            {isCompleted && <CheckIcon className="w-3 h-3 text-white" />}
          </button>
          <span
            className={`text-sm font-medium hover:underline line-clamp-1 ${
              isCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {task.title}
          </span>
        </div>

        {task.description && (
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1 pl-6">
            {task.description}
          </p>
        )}
      </div>

      {/* Status Dropdown */}
      <div className="md:col-span-2 flex items-center" onClick={(e) => e.stopPropagation()}>
        <InlineStatusSelect
          status={task.status}
          onChange={(newStatus) => onToggleStatus(task.id, newStatus)}
        />
      </div>

      {/* Priority & Group */}
      <div className="md:col-span-2 flex items-center gap-1.5 flex-wrap">
        <PriorityBadge priority={task.priority} />
        <GroupTag group={task.group || 'General'} />
      </div>

      {/* Schedule Dates */}
      <div className="md:col-span-2 text-xs space-y-0.5">
        <div className="flex items-center gap-1 text-[var(--text-primary)]">
          <span className={isOverdue ? 'text-[var(--accent-urgent)] font-semibold' : ''}>
            {task.due_date || 'Tanpa deadline'}
          </span>
          {isOverdue && (
            <span className="text-[9px] px-1 py-0.2 rounded bg-[var(--accent-urgent-bg)] text-[var(--accent-urgent)] font-bold">
              Overdue
            </span>
          )}
        </div>
        {task.start_date && (
          <div className="text-[11px] text-[var(--text-muted)]">
            Mulai: {task.start_date}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="md:col-span-1 flex items-center justify-end gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={(e) => onStartPomodoro(task, e)}
          title="Mulai Sesi Pomodoro"
          aria-label="Mulai sesi fokus"
          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center"
        >
          <PlayIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => onEdit(task, e)}
          title="Edit Tugas"
          aria-label="Edit tugas"
          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center"
        >
          <EditIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => onDelete(task.id, e)}
          title="Hapus Tugas"
          aria-label="Hapus tugas"
          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-urgent)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center"
        >
          <TrashIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
