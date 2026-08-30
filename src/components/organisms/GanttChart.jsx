import React, { useMemo, useRef } from "react";
import { useTheme } from "../../hooks/useTheme";

export const GanttChart = ({ tasks, onTaskClick }) => {
  const scrollRef = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Filter tasks that have at least a Due Date
  const chartTasks = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate)
      .map((t) => {
        // Assume startDate is createdAt or 3 days before dueDate if not set
        const end = new Date(t.dueDate);
        const start = t.startDate
          ? new Date(t.startDate)
          : new Date(new Date(t.dueDate).setDate(end.getDate() - 3));
        return { ...t, start, end };
      })
      .sort((a, b) => a.start - b.start);
  }, [tasks]);

  const { timeline, days } = useMemo(() => {
    if (chartTasks.length === 0) return { timeline: [], days: [] };

    const minDate = new Date(Math.min(...chartTasks.map((t) => t.start)));
    const maxDate = new Date(Math.max(...chartTasks.map((t) => t.end)));

    // Buffers
    minDate.setDate(minDate.getDate() - 2);
    maxDate.setDate(maxDate.getDate() + 5);

    const daysCount = Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24));
    const daysArr = [];

    for (let i = 0; i <= daysCount; i++) {
      const d = new Date(minDate);
      d.setDate(d.getDate() + i);
      daysArr.push(d);
    }

    return { timeline: daysArr, minDate, maxDate };
  }, [chartTasks]);

  if (chartTasks.length === 0) {
    return (
      <div
        className={`rounded-2xl p-12 border text-center shadow-sm ${
          isDark
            ? "bg-[#111111] border-[#2a2a2a] text-white"
            : "bg-white border-gray-200 text-gray-900"
        }`}
      >
        <div className="text-5xl mb-4">📅</div>
        <h3
          className={`text-xl font-bold mb-2 ${
            isDark ? "text-white" : "text-gray-900"
          }`}
        >
          Belum Ada Jadwal
        </h3>
        <p className={isDark ? "text-neutral-400" : "text-gray-500"}>
          Tambahkan tanggal jatuh tempo pada tugas Anda untuk melihat tampilan
          Gantt Chart.
        </p>
      </div>
    );
  }

  const DAY_WIDTH = 120; // Width of one day column in px

  const getTaskStyle = (task) => {
    const left =
      Math.ceil((task.start - timeline[0]) / (1000 * 60 * 60 * 24)) * DAY_WIDTH;
    const width = Math.max(
      (Math.ceil((task.end - task.start) / (1000 * 60 * 60 * 24)) + 1) *
        DAY_WIDTH,
      80,
    );

    const colors = {
      todo: isDark
        ? "bg-[#1a1a1a] border-[#3a3a3a] text-neutral-200"
        : "bg-gray-100 border-gray-300 text-gray-700",
      "in-progress": isDark
        ? "bg-blue-500/15 border-blue-400/60 text-blue-200 font-bold"
        : "bg-blue-50 border-blue-200 text-blue-700 font-bold",
      review: isDark
        ? "bg-amber-500/15 border-amber-400/60 text-amber-200"
        : "bg-amber-50 border-amber-200 text-amber-700",
      done: isDark
        ? "bg-green-500/15 border-green-400/60 text-green-200 opacity-70"
        : "bg-green-50 border-green-200 text-green-700 opacity-60",
    };

    return {
      left: `${left}px`,
      width: `${width}px`,
      className: colors[task.status] || colors.todo,
    };
  };

  return (
    <div
      className={`rounded-2xl border shadow-sm overflow-hidden flex flex-col h-[700px] ${
        isDark
          ? "bg-[#111111] border-[#2a2a2a] text-white"
          : "bg-white border-gray-200 text-gray-900"
      }`}
    >
      {/* View Header */}
      <div
        className={`p-6 border-b flex items-center justify-between ${
          isDark
            ? "border-[#2a2a2a] bg-[#171717]"
            : "border-gray-100 bg-gray-50/30"
        }`}
      >
        <div>
          <h2
            className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Timeline Proyek
          </h2>
          <p
            className={`text-xs font-medium ${isDark ? "text-neutral-400" : "text-gray-500"}`}
          >
            Visualisasi jadwal tugas dan durasi
          </p>
        </div>
        <div
          className={`flex gap-4 text-[10px] font-bold uppercase tracking-widest ${
            isDark ? "text-neutral-400" : "text-gray-400"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> In
            Progress
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Selesai
          </div>
        </div>
      </div>

      <div
        className={`flex-1 overflow-auto ${isDark ? "bg-[#0f0f0f]" : "bg-gray-50/20"}`}
        ref={scrollRef}
      >
        <div className="relative min-w-max">
          {/* Timeline Header */}
          <div
            className={`flex sticky top-0 z-20 border-b shadow-sm ${
              isDark
                ? "bg-[#111111] border-[#2a2a2a]"
                : "bg-white border-gray-200"
            }`}
          >
            <div
              className={`w-[200px] flex-shrink-0 border-r p-4 font-bold text-xs uppercase tracking-wider sticky left-0 z-30 ${
                isDark
                  ? "border-[#2a2a2a] bg-[#171717] text-neutral-300"
                  : "border-gray-200 bg-gray-50 text-gray-500"
              }`}
            >
              Nama Tugas
            </div>
            {timeline.map((date, i) => (
              <div
                key={i}
                className={`w-[120px] flex-shrink-0 p-3 text-center border-r ${
                  isDark
                    ? "border-[#2a2a2a] " +
                      (date.getDay() === 0 || date.getDay() === 6
                        ? "bg-[#161616]"
                        : "bg-[#111111]")
                    : "border-gray-100 " +
                      (date.getDay() === 0 || date.getDay() === 6
                        ? "bg-gray-50/50"
                        : "")
                }`}
              >
                <div
                  className={`text-[10px] font-bold uppercase ${isDark ? "text-neutral-400" : "text-gray-400"}`}
                >
                  {date.toLocaleDateString("id-ID", { weekday: "short" })}
                </div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    new Date().toDateString() === date.toDateString()
                      ? isDark
                        ? "text-blue-300 bg-blue-500/10 rounded-lg p-1"
                        : "text-blue-600 bg-blue-50 rounded-lg p-1"
                      : isDark
                        ? "text-neutral-200"
                        : "text-gray-700"
                  }`}
                >
                  {date.getDate()}{" "}
                  {date.toLocaleDateString("id-ID", { month: "short" })}
                </div>
              </div>
            ))}
          </div>

          {/* Grid Rows */}
          <div className="relative">
            {chartTasks.map((task) => {
              const style = getTaskStyle(task);
              return (
                <div
                  key={task.id}
                  className={`flex border-b group transition-colors ${
                    isDark
                      ? "border-[#2a2a2a] hover:bg-white/5"
                      : "border-gray-100 hover:bg-white/60"
                  }`}
                >
                  {/* Task Name Label (Sticky Left) */}
                  <div
                    className={`w-[200px] flex-shrink-0 border-r px-4 py-5 flex items-center sticky left-0 z-10 font-medium text-sm shadow-sm transition-colors ${
                      isDark
                        ? "border-[#2a2a2a] bg-[#171717] text-neutral-200 group-hover:text-blue-300"
                        : "border-gray-200 bg-gray-50 text-gray-800 group-hover:text-blue-600"
                    }`}
                  >
                    <span className="truncate">{task.title}</span>
                  </div>

                  {/* Task Timeline Bar */}
                  <div className="flex-1 relative h-16">
                    {/* Vertical Guidelines */}
                    <div className="absolute inset-0 flex pointer-events-none">
                      {timeline.map((_, i) => (
                        <div
                          key={i}
                          className={`w-[120px] flex-shrink-0 border-r ${
                            isDark ? "border-[#2a2a2a]" : "border-gray-100/50"
                          }`}
                        />
                      ))}
                    </div>

                    {/* The Task Bar */}
                    <div
                      onClick={() => onTaskClick(task)}
                      className={`absolute top-1/2 -translate-y-1/2 h-8 rounded-lg border-2 shadow-sm cursor-pointer flex items-center px-3 z-10 transition-all hover:scale-[1.02] hover:shadow-md ${style.className}`}
                      style={{ left: style.left, width: style.width }}
                    >
                      <div className="flex items-center gap-2 overflow-hidden w-full">
                        {task.status === "done" && (
                          <span className="text-xs">✅</span>
                        )}
                        <span className="text-[10px] font-bold truncate whitespace-nowrap">
                          {task.status === "in-progress"
                            ? "Running"
                            : task.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div
        className={`p-4 border-t ${
          isDark
            ? "bg-[#171717] border-[#2a2a2a]"
            : "bg-gray-50 border-gray-100"
        }`}
      >
        <div className="flex items-center gap-6 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span
              className={`text-xs font-medium ${isDark ? "text-neutral-300" : "text-gray-600"}`}
            >
              Aktif
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-300 rounded-full" />
            <span
              className={`text-xs font-medium ${isDark ? "text-neutral-300" : "text-gray-600"}`}
            >
              Belum Mulai
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span
              className={`text-xs font-medium ${isDark ? "text-neutral-300" : "text-gray-600"}`}
            >
              Selesai
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
