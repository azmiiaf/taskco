import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks, formatDateISO, addDays } from '../contexts/TaskContext';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  AlertTriangleIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  PlusIcon
} from '../components/common/Icons';

export function TimelinePage({ onOpenNewTaskModal }) {
  const { tasks, analytics } = useTasks();
  const navigate = useNavigate();

  // Scale: '2weeks' (14 days) or 'month' (28 days)
  const [scale, setScale] = useState('2weeks');
  // Offset in days from today
  const [dayOffset, setDayOffset] = useState(-3);

  const todayStr = useMemo(() => formatDateISO(new Date()), []);

  const totalDays = scale === '2weeks' ? 14 : 28;

  // Generate array of date objects for the horizontal timeline axis
  const timelineDates = useMemo(() => {
    const dates = [];
    const baseDate = addDays(new Date(), dayOffset);
    for (let i = 0; i < totalDays; i++) {
      const d = addDays(baseDate, i);
      const iso = formatDateISO(d);
      dates.push({
        date: d,
        iso,
        isToday: iso === todayStr,
        dayNum: d.getDate(),
        monthName: d.toLocaleDateString('id-ID', { month: 'short' }),
        dayName: d.toLocaleDateString('id-ID', { weekday: 'narrow' }),
      });
    }
    return dates;
  }, [dayOffset, totalDays, todayStr]);

  const startDateRange = timelineDates[0].iso;
  const endDateRange = timelineDates[timelineDates.length - 1].iso;

  // Filter tasks that intersect with the active timeline date range
  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const taskStart = task.start_date || task.due_date;
      const taskEnd = task.due_date || task.start_date;
      if (!taskStart && !taskEnd) return false;
      return (taskStart <= endDateRange && taskEnd >= startDateRange);
    });
  }, [tasks, startDateRange, endDateRange]);

  const handlePrev = () => {
    setDayOffset((prev) => prev - (scale === '2weeks' ? 7 : 14));
  };

  const handleNext = () => {
    setDayOffset((prev) => prev + (scale === '2weeks' ? 7 : 14));
  };

  const handleToday = () => {
    setDayOffset(-3);
  };

  // Helper to calculate grid column start and span for a task
  const getTaskBarLayout = (task) => {
    const hasStartDate = Boolean(task.start_date);
    const startIso = task.start_date || task.due_date;
    const endIso = task.due_date || task.start_date;

    const startIndex = timelineDates.findIndex((d) => d.iso === startIso);
    const endIndex = timelineDates.findIndex((d) => d.iso === endIso);

    // If starts before visible window
    const clampedStart = startIndex === -1 ? (startIso < startDateRange ? 0 : totalDays - 1) : startIndex;
    // If ends after visible window
    const clampedEnd = endIndex === -1 ? (endIso > endDateRange ? totalDays - 1 : 0) : endIndex;

    const span = Math.max(1, clampedEnd - clampedStart + 1);

    return {
      colStart: clampedStart + 1,
      colSpan: span,
      isPoint: !hasStartDate || task.start_date === task.due_date,
      startsOffscreen: startIndex === -1 && startIso < startDateRange,
      endsOffscreen: endIndex === -1 && endIso > endDateRange,
    };
  };

  return (
    <div className="space-y-5">
      {/* Page Header & Navigation Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Visualisasi Jadwal & Timeline
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Rentang: {startDateRange} sampai {endDateRange} • {visibleTasks.length} tugas dalam tampilan
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View scale selector */}
          <div className="inline-flex rounded border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-surface)] text-xs">
            <button
              type="button"
              onClick={() => setScale('2weeks')}
              className={`px-2.5 py-1 rounded transition-colors ${
                scale === '2weeks'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              2 Minggu
            </button>
            <button
              type="button"
              onClick={() => setScale('month')}
              className={`px-2.5 py-1 rounded transition-colors ${
                scale === 'month'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              1 Bulan
            </button>
          </div>

          {/* Date navigation controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Rentang sebelumnya"
              className="p-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
            >
              <ChevronLeftIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Rentang berikutnya"
              className="p-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
            >
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenNewTaskModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Tambah Tugas</span>
          </button>
        </div>
      </div>

      {/* Bottlenecks Warning Panel (Heuristic) */}
      {analytics.bottlenecks.length > 0 && (
        <div className="p-3.5 bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] rounded text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <AlertTriangleIcon className="w-4 h-4 text-[var(--accent-urgent)]" />
            <span>Analisis Hambatan & Penumpukan Jadwal Terdeteksi:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[var(--text-secondary)] pl-1">
            {analytics.bottlenecks.map((b, idx) => (
              <li key={idx}>
                <strong className="text-[var(--text-primary)]">{b.title}:</strong> {b.detail}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Timeline Gantt Board (Controlled Horizontal Scroll for Small Screens) */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <div style={{ minWidth: scale === '2weeks' ? '760px' : '1020px' }} className="p-4 select-none">
            {/* Horizontal Date Header */}
            <div className="grid grid-cols-12 gap-0 border-b border-[var(--border-subtle)] pb-2 mb-3">
              {/* Task Label Column */}
              <div className="col-span-3 text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1">
                Tugas
              </div>

              {/* Date Columns Axis */}
              <div
                className="col-span-9 grid gap-0 text-center"
                style={{ gridTemplateColumns: `repeat(${totalDays}, minmax(0, 1fr))` }}
              >
                {timelineDates.map((item, idx) => (
                  <div
                    key={idx}
                    className={`py-1 text-[10px] border-r border-[var(--border-subtle)] last:border-r-0 ${
                      item.isToday
                        ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] font-bold rounded-t'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="block text-[9px] opacity-75">{item.dayName}</span>
                    <span className="block font-semibold">{item.dayNum}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Task Rows */}
            {visibleTasks.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
                Tidak ada tugas yang dijadwalkan pada rentang tanggal ini.
              </div>
            ) : (
              <div className="space-y-2">
                {visibleTasks.map((task) => {
                  const layout = getTaskBarLayout(task);
                  const isCompleted = task.status === 'completed';
                  const isOverdue = task.due_date && task.due_date < todayStr && !isCompleted;

                  let barStyle = 'bg-[var(--bg-surface-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]';
                  if (isCompleted) {
                    barStyle = 'bg-[var(--accent-success-bg)] border-[var(--accent-success)] text-[var(--accent-success)]';
                  } else if (isOverdue) {
                    barStyle = 'bg-[var(--accent-urgent-bg)] border-[var(--accent-urgent)] text-[var(--accent-urgent)]';
                  } else if (task.status === 'in_progress') {
                    barStyle = 'bg-[var(--accent-progress-bg)] border-[var(--accent-progress)] text-[var(--accent-progress)]';
                  }

                  return (
                    <div
                      key={task.id}
                      onClick={() => navigate(`/tasks/${task.id}`)}
                      className="grid grid-cols-12 gap-0 items-center py-1.5 hover:bg-[var(--bg-surface-subtle)] rounded transition-colors group cursor-pointer"
                    >
                      {/* Left Task Title Column */}
                      <div className="col-span-3 pr-3 flex items-center justify-between text-xs">
                        <span className={`font-medium truncate group-hover:underline ${isCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                          {task.title}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)] shrink-0 pl-1">
                          [{task.group || 'General'}]
                        </span>
                      </div>

                      {/* Right Timeline Grid Area */}
                      <div
                        className="col-span-9 relative grid h-7 items-center"
                        style={{ gridTemplateColumns: `repeat(${totalDays}, minmax(0, 1fr))` }}
                      >
                        {/* Background Grid Lines & Today Marker Line */}
                        {timelineDates.map((item, idx) => (
                          <div
                            key={idx}
                            className={`h-full border-r border-[var(--border-subtle)] last:border-r-0 ${
                              item.isToday ? 'bg-[var(--border-subtle)]/40' : ''
                            }`}
                          />
                        ))}

                        {/* Scheduled Task Bar */}
                        <div
                          style={{
                            gridColumnStart: layout.colStart,
                            gridColumnEnd: `span ${layout.colSpan}`,
                          }}
                          title={`${task.title}\nStatus: ${task.status}\nMulai: ${task.start_date || '-'}\nTenggat: ${task.due_date || '-'}`}
                          className={`absolute top-1 bottom-1 left-0.5 right-0.5 rounded px-2 flex items-center border text-[11px] font-medium truncate shadow-xs transition-all group-hover:ring-1 group-hover:ring-[var(--border-strong)] ${barStyle}`}
                        >
                          <span className="truncate">
                            {layout.isPoint ? '📍 ' : ''}
                            {task.title}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="px-4 py-2.5 bg-[var(--bg-surface-subtle)] border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)] flex-wrap gap-2">
          <div className="flex items-center gap-4 flex-wrap text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 rounded bg-[var(--accent-progress-bg)] border border-[var(--accent-progress)]" />
              <span>Sedang Berjalan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 rounded bg-[var(--accent-urgent-bg)] border border-[var(--accent-urgent)]" />
              <span>Overdue (Terlambat)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 rounded bg-[var(--accent-success-bg)] border border-[var(--accent-success)]" />
              <span>Selesai</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>📍</span>
              <span>Deadline Tunggal</span>
            </div>
          </div>

          <span className="text-[11px] text-[var(--text-muted)]">
            Klik pada bar tugas untuk membuka detail
          </span>
        </div>
      </div>
    </div>
  );
}
