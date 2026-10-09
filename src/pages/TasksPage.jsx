import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks, formatDateISO, addDays } from '../contexts/TaskContext';
import { usePomodoro } from '../contexts/PomodoroContext';
import { InlineStatusSelect } from '../components/tasks/InlineStatusSelect';
import { TaskModal } from '../components/tasks/TaskModal';
import {
  SearchIcon,
  FilterIcon,
  PlusIcon,
  TrashIcon,
  EditIcon,
  PlayIcon,
  CheckIcon,
  ClockIcon
} from '../components/common/Icons';

export function TasksPage({ onOpenNewTaskModal }) {
  const { tasks, toggleTaskStatus, updateTask, deleteTask } = useTasks();
  const { selectTaskForPomodoro, isRunning, startTimer } = usePomodoro();
  const navigate = useNavigate();

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dueDateFilter, setDueDateFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline_asc');

  // Editing state for TaskModal
  const [editingTask, setEditingTask] = useState(null);

  const todayStr = useMemo(() => formatDateISO(new Date()), []);
  const endOfWeekStr = useMemo(() => formatDateISO(addDays(new Date(), 7)), []);

  // Distinct groups for filter dropdown
  const availableGroups = useMemo(() => {
    const groups = new Set();
    tasks.forEach((t) => {
      if (t.group) groups.add(t.group);
    });
    return Array.from(groups);
  }, [tasks]);

  // Filtered and sorted tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(q);
          const matchDesc = (task.description || '').toLowerCase().includes(q);
          const matchGroup = (task.group || '').toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchGroup) return false;
        }

        // Status
        if (statusFilter !== 'all' && task.status !== statusFilter) {
          return false;
        }

        // Priority
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
          return false;
        }

        // Group
        if (groupFilter !== 'all' && task.group !== groupFilter) {
          return false;
        }

        // Due date filter
        if (dueDateFilter === 'today') {
          return task.due_date === todayStr;
        }
        if (dueDateFilter === 'this_week') {
          return task.due_date && task.due_date >= todayStr && task.due_date <= endOfWeekStr;
        }
        if (dueDateFilter === 'overdue') {
          return task.due_date && task.due_date < todayStr && task.status !== 'completed';
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline_asc') {
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return a.due_date.localeCompare(b.due_date);
        }
        if (sortBy === 'deadline_desc') {
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return b.due_date.localeCompare(a.due_date);
        }
        if (sortBy === 'priority') {
          const weights = { urgent: 4, high: 3, medium: 2, low: 1 };
          return (weights[b.priority] || 2) - (weights[a.priority] || 2);
        }
        if (sortBy === 'created_desc') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return 0;
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, groupFilter, dueDateFilter, sortBy, todayStr, endOfWeekStr]);

  const handleStartTaskPomodoro = (task, e) => {
    e.stopPropagation();
    selectTaskForPomodoro(task.id, task.title);
    if (!isRunning) startTimer();
    navigate('/pomodoro');
  };

  const handleEditTask = (task, e) => {
    e.stopPropagation();
    setEditingTask(task);
  };

  const handleDeleteTask = (taskId, e) => {
    e.stopPropagation();
    if (window.confirm('Hapus tugas ini? Tindakan ini tidak dapat dibatalkan.')) {
      deleteTask(taskId);
    }
  };

  const handleSaveEditedTask = (updatedData) => {
    if (editingTask) {
      updateTask(editingTask.id, updatedData);
      setEditingTask(null);
    }
  };

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'urgent':
        return 'text-[var(--accent-urgent)] bg-[var(--accent-urgent-bg)] border-[var(--accent-urgent)]';
      case 'high':
        return 'text-[var(--text-primary)] bg-[var(--bg-surface-subtle)] border-[var(--border-strong)]';
      case 'medium':
        return 'text-[var(--text-secondary)] bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)]';
      case 'low':
      default:
        return 'text-[var(--text-muted)] bg-[var(--bg-surface)] border-[var(--border-subtle)]';
    }
  };

  const getPriorityLabel = (p) => {
    switch (p) {
      case 'urgent':
        return 'Mendesak';
      case 'high':
        return 'Tinggi';
      case 'medium':
        return 'Sedang';
      case 'low':
      default:
        return 'Rendah';
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Daftar Tugas Terpadu
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Kelola dan perbarui status tugas langsung dalam satu tampilan tabel terorganisir
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity self-start sm:self-auto"
        >
          <PlusIcon className="w-3.5 h-3.5" />
          <span>Tambah Tugas</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-3 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1">
            <SearchIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan judul, deskripsi, atau kategori..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          {/* Quick Select Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              aria-label="Filter Status"
            >
              <option value="all">Semua Status</option>
              <option value="not_started">Belum Dimulai</option>
              <option value="in_progress">Sedang Berjalan</option>
              <option value="completed">Selesai</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              aria-label="Filter Prioritas"
            >
              <option value="all">Semua Prioritas</option>
              <option value="urgent">Mendesak</option>
              <option value="high">Tinggi</option>
              <option value="medium">Sedang</option>
              <option value="low">Rendah</option>
            </select>

            <select
              value={dueDateFilter}
              onChange={(e) => setDueDateFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              aria-label="Filter Tenggat Waktu"
            >
              <option value="all">Semua Tenggat</option>
              <option value="today">Hari Ini</option>
              <option value="this_week">Minggu Ini</option>
              <option value="overdue">Overdue (Terlambat)</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              aria-label="Urutkan"
            >
              <option value="deadline_asc">Tenggat (Terdekat)</option>
              <option value="deadline_desc">Tenggat (Terjauh)</option>
              <option value="priority">Prioritas Tertinggi</option>
              <option value="created_desc">Terbaru Dibuat</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips Bar */}
        {(searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || dueDateFilter !== 'all' || groupFilter !== 'all') && (
          <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs flex-wrap">
            <span className="text-[var(--text-muted)] text-[11px]">Filter aktif:</span>
            {searchQuery && (
              <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center gap-1">
                Pencarian: "{searchQuery}"
                <button type="button" onClick={() => setSearchQuery('')} className="hover:text-[var(--text-primary)]">×</button>
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center gap-1">
                Status: {statusFilter}
                <button type="button" onClick={() => setStatusFilter('all')} className="hover:text-[var(--text-primary)]">×</button>
              </span>
            )}
            {priorityFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center gap-1">
                Prioritas: {priorityFilter}
                <button type="button" onClick={() => setPriorityFilter('all')} className="hover:text-[var(--text-primary)]">×</button>
              </span>
            )}
            {dueDateFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center gap-1">
                Tenggat: {dueDateFilter}
                <button type="button" onClick={() => setDueDateFilter('all')} className="hover:text-[var(--text-primary)]">×</button>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setPriorityFilter('all');
                setDueDateFilter('all');
                setGroupFilter('all');
              }}
              className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline ml-auto"
            >
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>

      {/* Task List / Table */}
      {filteredTasks.length === 0 ? (
        <div className="p-12 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded space-y-2">
          <FilterIcon className="w-8 h-8 mx-auto text-[var(--text-muted)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Tidak ada tugas yang cocok</h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            {tasks.length === 0
              ? 'Belum ada tugas di workspace ini. Buat tugas pertama Anda untuk mulai mengelola jadwal.'
              : 'Tidak ditemukan tugas yang sesuai dengan kriteria filter saat ini.'}
          </p>
          {tasks.length === 0 ? (
            <button
              type="button"
              onClick={onOpenNewTaskModal}
              className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>Buat Tugas Pertama</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setPriorityFilter('all');
                setDueDateFilter('all');
              }}
              className="mt-2 text-xs font-medium text-[var(--text-primary)] underline"
            >
              Hapus Filter
            </button>
          )}
        </div>
      ) : (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded overflow-hidden">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-2.5 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <div className="col-span-5">Tugas</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Prioritas & Grup</div>
            <div className="col-span-2">Jadwal (Mulai - Selesai)</div>
            <div className="col-span-1 text-right">Aksi</div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredTasks.map((task) => {
              const isOverdue = task.due_date && task.due_date < todayStr && task.status !== 'completed';
              const isCompleted = task.status === 'completed';

              return (
                <div
                  key={task.id}
                  onClick={() => navigate(`/tasks/${task.id}`)}
                  className="p-3.5 md:px-4 md:py-3 hover:bg-[var(--bg-surface-subtle)] cursor-pointer transition-colors flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-3 md:items-center"
                >
                  {/* Title & Description */}
                  <div className="md:col-span-5 space-y-0.5 pr-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTaskStatus(task.id);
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

                    {Array.isArray(task.subtasks) && task.subtasks.length > 0 && (
                      <div className="pl-6 pt-0.5">
                        <span className="text-[10px] font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.2 rounded border border-[var(--border-subtle)]">
                          Subtask: {task.subtasks.filter((s) => s.status === 'completed').length}/{task.subtasks.length} ({Math.round((task.subtasks.filter((s) => s.status === 'completed').length / task.subtasks.length) * 100)}%)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Status Dropdown */}
                  <div className="md:col-span-2 flex items-center" onClick={(e) => e.stopPropagation()}>
                    <InlineStatusSelect
                      status={task.status}
                      onChange={(newStatus) => toggleTaskStatus(task.id, newStatus)}
                    />
                  </div>

                  {/* Priority & Group */}
                  <div className="md:col-span-2 flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${getPriorityBadge(
                        task.priority
                      )}`}
                    >
                      {getPriorityLabel(task.priority)}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium">
                      {task.group || 'General'}
                    </span>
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
                      onClick={(e) => handleStartTaskPomodoro(task, e)}
                      title="Mulai Sesi Pomodoro"
                      aria-label="Mulai sesi fokus"
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors"
                    >
                      <PlayIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleEditTask(task, e)}
                      title="Edit Tugas"
                      aria-label="Edit tugas"
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteTask(task.id, e)}
                      title="Hapus Tugas"
                      aria-label="Hapus tugas"
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-urgent)] hover:bg-[var(--bg-surface)] rounded border border-transparent hover:border-[var(--border-subtle)] transition-colors"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskModal
          isOpen={Boolean(editingTask)}
          initialTask={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleSaveEditedTask}
        />
      )}
    </div>
  );
}
