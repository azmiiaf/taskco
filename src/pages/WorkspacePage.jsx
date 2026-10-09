import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTasks, formatDateISO, addDays } from '../contexts/TaskContext';
import { usePomodoro } from '../contexts/PomodoroContext';
import { InlineStatusSelect } from '../components/tasks/InlineStatusSelect';
import {
  AlertTriangleIcon,
  CalendarIcon,
  ClockIcon,
  PlusIcon,
  PlayIcon,
  CheckIcon,
  TimelineIcon,
  ListIcon
} from '../components/common/Icons';

export function WorkspacePage({ onOpenNewTaskModal }) {
  const { tasks, toggleTaskStatus, analytics } = useTasks();
  const { selectTaskForPomodoro, isRunning, mode, startTimer } = usePomodoro();
  const navigate = useNavigate();

  const todayStr = useMemo(() => formatDateISO(new Date()), []);

  const formattedCurrentDate = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, []);

  // Priority queue: Top 4 actionable tasks that need attention right now
  const priorityQueue = useMemo(() => {
    return [...tasks]
      .filter((t) => t.status !== 'completed')
      .sort((a, b) => {
        // Overdue first
        const aOverdue = a.due_date && a.due_date < todayStr ? 1 : 0;
        const bOverdue = b.due_date && b.due_date < todayStr ? 1 : 0;
        if (aOverdue !== bOverdue) return bOverdue - aOverdue;

        // Urgent priority first
        const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };
        const pA = priorityWeight[a.priority] || 2;
        const pB = priorityWeight[b.priority] || 2;
        if (pA !== pB) return pB - pA;

        // Earlier due date first
        return (a.due_date || '').localeCompare(b.due_date || '');
      })
      .slice(0, 5);
  }, [tasks, todayStr]);

  // Upcoming deadlines (next 7 days)
  const upcomingDeadlines = useMemo(() => {
    const next7Days = formatDateISO(addDays(new Date(), 7));
    return [...tasks]
      .filter((t) => t.status !== 'completed' && t.due_date && t.due_date >= todayStr && t.due_date <= next7Days)
      .sort((a, b) => a.due_date.localeCompare(b.due_date))
      .slice(0, 5);
  }, [tasks, todayStr]);

  // Compact weekly schedule preview
  const weeklyDays = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = -1; i <= 5; i++) {
      const d = addDays(today, i);
      const iso = formatDateISO(d);
      const dayTasks = tasks.filter((t) => {
        const start = t.start_date || t.due_date;
        const due = t.due_date || t.start_date;
        return iso >= start && iso <= due && t.status !== 'completed';
      });
      days.push({
        date: d,
        iso,
        isToday: iso === todayStr,
        dayName: d.toLocaleDateString('id-ID', { weekday: 'short' }),
        dayNum: d.getDate(),
        tasks: dayTasks,
      });
    }
    return days;
  }, [tasks, todayStr]);

  const handleStartTaskPomodoro = (task, e) => {
    e.stopPropagation();
    selectTaskForPomodoro(task.id, task.title);
    if (!isRunning) {
      startTimer();
    }
    navigate('/pomodoro');
  };

  return (
    <div className="space-y-6">
      {/* Header Context Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Workspace Command Center
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {formattedCurrentDate} • {analytics.activeCount} tugas aktif, {analytics.completedCount} selesai
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenNewTaskModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Buat Tugas Baru</span>
          </button>
          <Link
            to="/pomodoro"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-subtle)] text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] rounded transition-colors"
          >
            <ClockIcon className="w-3.5 h-3.5" />
            <span>Mulai Fokus</span>
          </Link>
        </div>
      </div>

      {/* Real Workload Overview Cards (3 core real metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="block text-xs font-medium text-[var(--text-secondary)]">Tugas Aktif</span>
          <span className="block text-2xl font-bold text-[var(--text-primary)] mt-1">{analytics.activeCount}</span>
          <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
            {analytics.inProgressCount} sedang berjalan
          </span>
        </div>

        <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="block text-xs font-medium text-[var(--text-secondary)]">Tenggat Hari Ini</span>
          <span className="block text-2xl font-bold text-[var(--text-primary)] mt-1">{analytics.dueTodayTasks.length}</span>
          <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">Perlu diselesaikan segera</span>
        </div>

        <div className={`p-3.5 rounded border ${analytics.overdueTasks.length > 0 ? 'border-[var(--accent-urgent)] bg-[var(--accent-urgent-bg)]' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'}`}>
          <span className="block text-xs font-medium text-[var(--text-secondary)]">Terlambat (Overdue)</span>
          <span className={`block text-2xl font-bold mt-1 ${analytics.overdueTasks.length > 0 ? 'text-[var(--accent-urgent)]' : 'text-[var(--text-primary)]'}`}>
            {analytics.overdueTasks.length}
          </span>
          <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
            {analytics.overdueTasks.length > 0 ? 'Memerlukan tindak lanjut' : 'Jadwal terkendali'}
          </span>
        </div>

        <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="block text-xs font-medium text-[var(--text-secondary)]">Tingkat Penyelesaian</span>
          <span className="block text-2xl font-bold text-[var(--accent-success)] mt-1">{analytics.completionRate}%</span>
          <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
            {analytics.completedCount} dari {analytics.totalCount} tugas selesai
          </span>
        </div>
      </div>

      {/* Heuristic Scheduling Warnings / Bottlenecks */}
      {analytics.bottlenecks.length > 0 && (
        <div className="p-3.5 border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] rounded space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <AlertTriangleIcon className="w-4 h-4 text-[var(--accent-urgent)]" />
            <span>Peringatan Penjadwalan & Potensi Hambatan ({analytics.bottlenecks.length})</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {analytics.bottlenecks.map((item, idx) => (
              <div key={idx} className="p-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded">
                <span className="font-semibold text-[var(--text-primary)] block">{item.title}</span>
                <p className="text-[var(--text-secondary)] text-[11px] mt-0.5">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Workspace Grid: Priority Actionable Tasks + Timeline Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: What to Work on Next (Priority Actionable Queue) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Tugas Prioritas Perhatian</h2>
              <p className="text-xs text-[var(--text-secondary)]">Tugas yang paling mendesak untuk dikerjakan saat ini</p>
            </div>
            <Link
              to="/tasks"
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2 flex items-center gap-1"
            >
              <span>Semua Tugas</span>
              <ListIcon className="w-3 h-3" />
            </Link>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="p-8 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded">
              <CheckIcon className="w-8 h-8 mx-auto text-[var(--accent-success)] opacity-80" />
              <p className="text-sm font-semibold text-[var(--text-primary)] mt-2">Semua tugas prioritas selesai</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Tidak ada tugas mendesak atau terlambat saat ini.
              </p>
              <button
                type="button"
                onClick={onOpenNewTaskModal}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>Tambah Tugas Baru</span>
              </button>
            </div>
          ) : (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded divide-y divide-[var(--border-subtle)]">
              {priorityQueue.map((task) => {
                const isOverdue = task.due_date && task.due_date < todayStr;
                const isDueToday = task.due_date === todayStr;

                return (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="p-3.5 hover:bg-[var(--bg-surface-subtle)] cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                          [{task.group || 'General'}]
                        </span>
                        <span className="text-sm font-medium text-[var(--text-primary)] hover:underline truncate">
                          {task.title}
                        </span>
                        {task.priority === 'urgent' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-urgent-bg)] text-[var(--accent-urgent)] font-semibold border border-[var(--accent-urgent)]">
                            Mendesak
                          </span>
                        )}
                        {isOverdue && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-urgent-bg)] text-[var(--accent-urgent)] font-semibold">
                            Overdue
                          </span>
                        )}
                        {isDueToday && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-semibold border border-[var(--border-strong)]">
                            Hari Ini
                          </span>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] pt-0.5 flex-wrap">
                        <span>Tenggat: {task.due_date || 'Belum diatur'}</span>
                        {task.start_date && <span>• Mulai: {task.start_date}</span>}
                        {Array.isArray(task.subtasks) && task.subtasks.length > 0 && (
                          <span className="font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.2 rounded border border-[var(--border-subtle)]">
                            Subtask: {task.subtasks.filter((s) => s.status === 'completed').length}/{task.subtasks.length} ({Math.round((task.subtasks.filter((s) => s.status === 'completed').length / task.subtasks.length) * 100)}%)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <InlineStatusSelect
                        status={task.status}
                        onChange={(newStatus) => toggleTaskStatus(task.id, newStatus)}
                      />
                      <button
                        type="button"
                        onClick={(e) => handleStartTaskPomodoro(task, e)}
                        title="Mulai sesi fokus Pomodoro untuk tugas ini"
                        className="p-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <PlayIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Compact Timeline Week Preview */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Jadwal Minggu Ini</h2>
              <Link
                to="/timeline"
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2 flex items-center gap-1"
              >
                <span>Lihat Timeline Penuh</span>
                <TimelineIcon className="w-3 h-3" />
              </Link>
            </div>

            <div className="grid grid-cols-7 gap-1.5 bg-[var(--bg-surface)] p-2.5 border border-[var(--border-subtle)] rounded">
              {weeklyDays.map((day, i) => (
                <div
                  key={i}
                  className={`p-2 rounded text-center border transition-colors ${
                    day.isToday
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] font-bold'
                      : 'border-transparent hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  <span className="block text-[10px] text-[var(--text-muted)] uppercase">{day.dayName}</span>
                  <span className="block text-xs font-semibold text-[var(--text-primary)]">{day.dayNum}</span>
                  <div className="mt-1.5 min-h-[18px] flex items-center justify-center">
                    {day.tasks.length > 0 ? (
                      <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] rounded-full bg-[var(--text-primary)] text-[var(--bg-surface)] font-medium">
                        {day.tasks.length}
                      </span>
                    ) : (
                      <span className="text-[10px] text-[var(--text-muted)]">•</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Upcoming Deadlines & Quick Focus Session */}
        <div className="space-y-4">
          {/* Quick Focus Launcher */}
          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Sesi Fokus</span>
              <ClockIcon className="w-4 h-4 text-[var(--text-secondary)]" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {isRunning ? 'Timer Pomodoro Berjalan' : 'Siap Memulai Sesi Fokus?'}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {isRunning
                  ? `Sesi ${mode === 'focus' ? 'Fokus' : 'Istirahat'} sedang aktif.`
                  : 'Gunakan interval 25 menit untuk menyelesaikan tugas tanpa distraksi.'}
              </p>
            </div>

            <Link
              to="/pomodoro"
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity"
            >
              <PlayIcon className="w-3.5 h-3.5" />
              <span>{isRunning ? 'Buka Timer Aktif' : 'Mulai Pomodoro'}</span>
            </Link>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Tenggat Mendatang (7 Hari)
              </h2>
              <CalendarIcon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            </div>

            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-2">
                Tidak ada tenggat waktu dalam 7 hari ke depan.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {upcomingDeadlines.map((task) => (
                  <li
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="cursor-pointer group flex items-start justify-between gap-2 text-xs pb-2 border-b border-[var(--border-subtle)] last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[var(--text-primary)] group-hover:underline block truncate">
                        {task.title}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {task.group} • {task.priority}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)] shrink-0">
                      {task.due_date}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
