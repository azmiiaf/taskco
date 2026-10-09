import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTasks, formatDateISO } from '../contexts/TaskContext';
import { usePomodoro } from '../contexts/PomodoroContext';
import { InlineStatusSelect } from '../components/tasks/InlineStatusSelect';
import { TaskModal } from '../components/tasks/TaskModal';
import {
  ArrowLeftIcon,
  PlayIcon,
  TrashIcon,
  EditIcon,
  CalendarIcon,
  ClockIcon,
  CheckIcon,
  AlertTriangleIcon
} from '../components/common/Icons';

export function TaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { getTaskById, updateTask, deleteTask, loading } = useTasks();
  const { selectTaskForPomodoro, isRunning, startTimer } = usePomodoro();

  const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
  const task = getTaskById(taskId);

  const todayStr = formatDateISO(new Date());

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-[var(--text-secondary)]">
        Memuat detail tugas...
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg space-y-4 my-8">
        <AlertTriangleIcon className="w-10 h-10 mx-auto text-[var(--accent-urgent)]" />
        <div>
          <h1 className="text-base font-bold text-[var(--text-primary)]">Tugas Tidak Ditemukan</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Tugas dengan ID <code className="px-1 py-0.5 bg-[var(--bg-surface-subtle)] rounded">{taskId}</code> mungkin telah dihapus atau URL tidak valid.
          </p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Tugas</span>
        </Link>
      </div>
    );
  }

  const isOverdue = task.due_date && task.due_date < todayStr && task.status !== 'completed';
  const isCompleted = task.status === 'completed';

  const handleStartPomodoro = () => {
    selectTaskForPomodoro(task.id, task.title);
    if (!isRunning) startTimer();
    navigate('/pomodoro');
  };

  const handleDelete = () => {
    if (window.confirm(`Hapus tugas "${task.title}"?`)) {
      deleteTask(task.id);
      navigate('/tasks');
    }
  };

  const calculateDurationDays = () => {
    if (!task.start_date || !task.due_date) return null;
    const start = new Date(task.start_date);
    const due = new Date(task.due_date);
    const diffTime = due.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 1;
  };

  const durationDays = calculateDurationDays();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Return Path / Breadcrumb */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors min-h-[36px]"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStartPomodoro}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-subtle)] rounded transition-colors"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Fokus pada Tugas Ini</span>
          </button>
          <button
            type="button"
            onClick={() => setIsEditingModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity"
          >
            <EditIcon className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Hapus tugas"
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-urgent)] hover:bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded transition-colors"
          >
            <TrashIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Task Detail Container */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-6 space-y-6">
        {/* Title & Status Header */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
                <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {task.group || 'General'}
                </span>
                <span className="text-[var(--text-muted)]">•</span>
                <span className="capitalize text-[var(--text-secondary)]">
                  Prioritas: {task.priority}
                </span>
                {isOverdue && (
                  <span className="px-2 py-0.5 rounded bg-[var(--accent-urgent-bg)] text-[var(--accent-urgent)] font-semibold border border-[var(--accent-urgent)]">
                    Overdue
                  </span>
                )}
              </div>
              <h1 className={`text-xl font-bold ${isCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                {task.title}
              </h1>
            </div>

            <div className="shrink-0">
              <InlineStatusSelect
                status={task.status}
                size="md"
                onChange={(newStatus) => updateTask(task.id, { status: newStatus })}
              />
            </div>
          </div>

          {/* Description */}
          <div className="pt-2 text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
            {task.description ? (
              task.description
            ) : (
              <span className="italic text-[var(--text-muted)]">Tidak ada deskripsi rinci untuk tugas ini.</span>
            )}
          </div>
        </div>

        {/* Schedule & Metadata Grid */}
        <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-[var(--text-muted)] block font-medium">Tanggal Mulai</span>
            <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
              <CalendarIcon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <span>{task.start_date || 'Belum ditentukan'}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[var(--text-muted)] block font-medium">Tenggat Waktu</span>
            <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
              <CalendarIcon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <span className={isOverdue ? 'text-[var(--accent-urgent)] font-bold' : ''}>
                {task.due_date || 'Belum ditentukan'}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[var(--text-muted)] block font-medium">Estimasi Rentang</span>
            <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
              <ClockIcon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <span>{durationDays ? `${durationDays} hari kerja` : 'Rentang tanggal tunggal'}</span>
            </div>
          </div>
        </div>

        {/* Audit timestamps */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span>ID: {task.id}</span>
          <span>
            Terakhir diubah: {new Date(task.updated_at || task.created_at).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditingModalOpen && (
        <TaskModal
          isOpen={isEditingModalOpen}
          initialTask={task}
          onClose={() => setIsEditingModalOpen(false)}
          onSave={(updatedData) => {
            updateTask(task.id, updatedData);
            setIsEditingModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
