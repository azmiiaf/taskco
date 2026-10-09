import { useState, useMemo } from 'react';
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
  PlusIcon,
  AlertTriangleIcon,
  ListIcon
} from '../components/common/Icons';

export function TaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const {
    tasks,
    getTaskById,
    updateTask,
    deleteTask,
    addSubtask,
    toggleSubtaskStatus,
    updateSubtask,
    deleteSubtask,
    loading
  } = useTasks();
  const { selectTaskForPomodoro, isRunning, startTimer } = usePomodoro();

  const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [editingSubtaskId, setEditingSubtaskId] = useState(null);
  const [editingSubtaskTitle, setEditingSubtaskTitle] = useState('');

  const task = getTaskById(taskId);
  const todayStr = formatDateISO(new Date());

  // Subtasks list for current project task
  const subtasks = useMemo(() => {
    return Array.isArray(task?.subtasks) ? task.subtasks : [];
  }, [task?.subtasks]);

  // Subtask Progress Metrics
  const subtaskMetrics = useMemo(() => {
    const total = subtasks.length;
    const completed = subtasks.filter((s) => s.status === 'completed').length;
    const inProgress = subtasks.filter((s) => s.status === 'in_progress').length;
    const notStarted = subtasks.filter((s) => s.status === 'not_started').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : (task?.status === 'completed' ? 100 : 0);

    return {
      total,
      completed,
      inProgress,
      notStarted,
      percentage,
    };
  }, [subtasks, task?.status]);

  if (loading) {
    return <TaskDetailSkeleton />;
  }

  if (!task) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg space-y-4 my-8">
        <AlertTriangleIcon className="w-10 h-10 mx-auto text-[var(--accent-urgent)]" />
        <div>
          <h1 className="text-base font-bold text-[var(--text-primary)]">Tugas / Projek Tidak Ditemukan</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Tugas dengan ID <code className="px-1 py-0.5 bg-[var(--bg-surface-subtle)] rounded">{taskId}</code> mungkin telah dihapus.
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

  const handleDeleteCurrentTask = () => {
    if (window.confirm(`Hapus projek/tugas "${task.title}"?`)) {
      deleteTask(task.id);
      navigate('/tasks');
    }
  };

  const handleAddSubtaskSubmit = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    addSubtask(task.id, newSubtaskTitle);
    setNewSubtaskTitle('');
  };

  const handleSaveSubtaskEdit = (subtaskId) => {
    if (!editingSubtaskTitle.trim()) return;
    updateSubtask(task.id, subtaskId, { title: editingSubtaskTitle.trim() });
    setEditingSubtaskId(null);
    setEditingSubtaskTitle('');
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Return Path & Quick Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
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
            onClick={handleDeleteCurrentTask}
            aria-label="Hapus tugas"
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-urgent)] hover:bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded transition-colors"
          >
            <TrashIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Workspace Project Header Card */}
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
              <span className="italic text-[var(--text-muted)]">Tidak ada deskripsi rinci untuk projek ini.</span>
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

      {/* SECTION: Subtasks & Detail List Task for Project "belajar laravel" */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-5 space-y-5">
        {/* Section Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex items-center gap-2">
              <ListIcon className="w-4 h-4 text-[var(--text-primary)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Daftar Subtask & Detail Pekerjaan: {task.title}
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Breakdown rincian task (seperti setup projek, buat auth, fetching data, dll) beserta persentase progres
            </p>
          </div>
        </div>

        {/* Workspace Project Progress Card & Percentage Bar */}
        <div className="p-4 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-lg space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-[var(--text-primary)]">
                Progres Penyelesaian "{task.title}"
              </span>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {subtaskMetrics.total > 0
                  ? `${subtaskMetrics.completed} dari ${subtaskMetrics.total} subtask selesai`
                  : 'Belum ada subtask yang ditambahkan'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-base font-extrabold text-[var(--accent-success)]">
                {subtaskMetrics.percentage}%
              </span>
              <span className="block text-[10px] text-[var(--text-muted)]">Selesai</span>
            </div>
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full h-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent-success)] transition-all duration-300 rounded-full"
              style={{ width: `${subtaskMetrics.percentage}%` }}
            />
          </div>

          {/* Status Breakdown Pills */}
          <div className="flex items-center gap-2 pt-1 text-[11px] flex-wrap">
            <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              Belum Dimulai: <strong>{subtaskMetrics.notStarted}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--accent-progress-bg)] border border-[var(--accent-progress)] text-[var(--accent-progress)]">
              Sedang Berjalan: <strong>{subtaskMetrics.inProgress}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--accent-success)] text-[var(--accent-success)]">
              Selesai: <strong>{subtaskMetrics.completed}</strong>
            </span>
          </div>
        </div>

        {/* Add Subtask Form */}
        <form onSubmit={handleAddSubtaskSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            placeholder="Tambah detail task (contoh: setup projek, buat auth, fetching data)..."
            className="flex-1 px-3 py-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newSubtaskTitle.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Tambah Subtask</span>
          </button>
        </form>

        {/* Interactive Subtask List (Full CRUD) */}
        {subtasks.length === 0 ? (
          <div className="p-8 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg space-y-2">
            <p className="text-xs font-medium text-[var(--text-primary)]">
              Belum ada rincian task di projek "{task.title}"
            </p>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
              Gunakan form di atas untuk menambahkan rincian langkah pengerjaan seperti <em>setup projek</em>, <em>buat auth</em>, atau <em>fetching data</em>.
            </p>
          </div>
        ) : (
          <div className="border border-[var(--border-subtle)] rounded-lg overflow-hidden divide-y divide-[var(--border-subtle)]">
            {subtasks.map((sub) => {
              const isSubCompleted = sub.status === 'completed';
              const isEditingThis = editingSubtaskId === sub.id;

              return (
                <div
                  key={sub.id}
                  className="p-3.5 hover:bg-[var(--bg-surface-subtle)] transition-colors flex items-center justify-between gap-3"
                >
                  {/* Subtask Title or Inline Edit Form */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSubtaskStatus(task.id, sub.id)}
                      aria-label={isSubCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        isSubCompleted
                          ? 'bg-[var(--accent-success)] border-[var(--accent-success)] text-white'
                          : 'border-[var(--border-strong)] hover:border-[var(--text-primary)]'
                      }`}
                    >
                      {isSubCompleted && <CheckIcon className="w-3 h-3 text-white" />}
                    </button>

                    {isEditingThis ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editingSubtaskTitle}
                          onChange={(e) => setEditingSubtaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveSubtaskEdit(sub.id);
                            if (e.key === 'Escape') setEditingSubtaskId(null);
                          }}
                          className="flex-1 px-2.5 py-1 text-xs bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded text-[var(--text-primary)] focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveSubtaskEdit(sub.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSubtaskId(null)}
                          className="px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <span
                        onClick={() => toggleSubtaskStatus(task.id, sub.id)}
                        className={`text-xs font-medium cursor-pointer truncate hover:underline ${
                          isSubCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {sub.title}
                      </span>
                    )}
                  </div>

                  {/* Inline Status Dropdown & Action Controls */}
                  <div className="flex items-center gap-2 shrink-0">
                    <InlineStatusSelect
                      status={sub.status || 'not_started'}
                      onChange={(newStatus) => toggleSubtaskStatus(task.id, sub.id, newStatus)}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setEditingSubtaskId(sub.id);
                        setEditingSubtaskTitle(sub.title);
                      }}
                      title="Edit subtask"
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus subtask "${sub.title}"?`)) {
                          deleteSubtask(task.id, sub.id);
                        }
                      }}
                      title="Hapus subtask"
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-urgent)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Main Project Task Modal */}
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

function TaskDetailSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat detail tugas">
      {/* Skeleton Header Action Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="h-5 w-20 bg-[var(--bg-surface-subtle)] rounded-md" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-36 bg-[var(--bg-surface-subtle)] rounded-md" />
          <div className="h-8 w-16 bg-[var(--bg-surface-subtle)] rounded-md" />
          <div className="h-8 w-8 bg-[var(--bg-surface-subtle)] rounded-md" />
        </div>
      </div>

      {/* Main Task Card Skeleton (Matches Image 2) */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-6 space-y-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="h-5 w-16 bg-[var(--bg-surface-subtle)] rounded-md" />
                <div className="h-5 w-24 bg-[var(--bg-surface-subtle)] rounded-md" />
              </div>
              <div className="h-7 w-2/3 bg-[var(--bg-surface-subtle)] rounded-md" />
            </div>
            <div className="h-8 w-32 bg-[var(--bg-surface-subtle)] rounded-md" />
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="h-4 w-full bg-[var(--bg-surface-subtle)] rounded" />
            <div className="h-4 w-4/5 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
        </div>

        {/* Schedule Grid Skeleton */}
        <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="h-3 w-20 bg-[var(--bg-surface-subtle)] rounded" />
            <div className="h-5 w-28 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-20 bg-[var(--bg-surface-subtle)] rounded" />
            <div className="h-5 w-28 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-24 bg-[var(--bg-surface-subtle)] rounded" />
            <div className="h-5 w-24 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="h-3 w-32 bg-[var(--bg-surface-subtle)] rounded" />
          <div className="h-3 w-40 bg-[var(--bg-surface-subtle)] rounded" />
        </div>
      </div>

      {/* Subtasks Section Skeleton (Matches Image 2) */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-5 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
          <div className="space-y-1">
            <div className="h-5 w-64 bg-[var(--bg-surface-subtle)] rounded" />
            <div className="h-3 w-80 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
        </div>

        {/* Progress Card Skeleton */}
        <div className="p-4 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-4 w-48 bg-[var(--bg-surface)] rounded" />
            <div className="h-6 w-12 bg-[var(--bg-surface)] rounded" />
          </div>
          <div className="h-2.5 w-full bg-[var(--bg-surface)] rounded-full" />
          <div className="flex gap-2">
            <div className="h-5 w-24 bg-[var(--bg-surface)] rounded" />
            <div className="h-5 w-24 bg-[var(--bg-surface)] rounded" />
            <div className="h-5 w-24 bg-[var(--bg-surface)] rounded" />
          </div>
        </div>

        {/* Input Bar Skeleton */}
        <div className="flex items-center gap-2">
          <div className="h-9 flex-1 bg-[var(--bg-surface-subtle)] rounded-md" />
          <div className="h-9 w-32 bg-[var(--bg-surface-subtle)] rounded-md" />
        </div>

        {/* Subtask Rows Skeleton */}
        <div className="border border-[var(--border-subtle)] rounded-lg overflow-hidden divide-y divide-[var(--border-subtle)]">
          <div className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-4 h-4 rounded bg-[var(--bg-surface-subtle)]" />
              <div className="h-4 w-40 bg-[var(--bg-surface-subtle)] rounded" />
            </div>
            <div className="h-7 w-28 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
          <div className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-4 h-4 rounded bg-[var(--bg-surface-subtle)]" />
              <div className="h-4 w-32 bg-[var(--bg-surface-subtle)] rounded" />
            </div>
            <div className="h-7 w-28 bg-[var(--bg-surface-subtle)] rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

