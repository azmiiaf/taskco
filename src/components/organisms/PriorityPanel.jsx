import PropTypes from "prop-types";
import { getRecommendationReasoning } from "../../utils/vikorAlgorithm";
import { ClipboardIcon, StarIcon, PinIcon } from "../atoms/Icons";

// Additional icon components for priority panel
const FireIcon = ({ className = "shrink-0 w-4 h-4" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z"
      clipRule="evenodd"
    />
  </svg>
);

const SparklesIcon = ({ className = "shrink-0 w-4 h-4" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
  </svg>
);

export const PriorityPanel = ({ tasks, onTaskClick }) => {
  // Filter for tasks with VIKOR scores
  const rankedTasks = tasks
    .filter((task) => task.vikorScore && task.status !== "done")
    .sort((a, b) => a.vikorScore.rank - b.vikorScore.rank);

  const topTasks = rankedTasks.slice(0, 3);
  const otherTasks = rankedTasks.slice(3);

  const getLevelBadge = (level) => {
    const badges = {
      top: {
        icon: FireIcon,
        text: "Prioritas Utama",
        bgColor: "bg-amber-50",
        borderColor: "border-amber-200",
        textColor: "text-amber-700",
        iconColor: "text-amber-600",
      },
      high: {
        icon: StarIcon,
        text: "Sangat Penting",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        iconColor: "text-blue-600",
      },
      medium: {
        icon: PinIcon,
        text: "Perlu Perhatian",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
        textColor: "text-gray-700",
        iconColor: "text-gray-600",
      },
      low: {
        icon: ClipboardIcon,
        text: "Biasa",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-100",
        textColor: "text-gray-600",
        iconColor: "text-gray-500",
      },
    };
    return badges[level] || badges.medium;
  };

  if (rankedTasks.length === 0) {
    return (
      <div className="bg-white dark:bg-[#303030] rounded-2xl p-6 border border-gray-100 dark:border-[#404040] shadow-sm text-center">
        <div className="flex justify-center mb-3">
          <SparklesIcon className="w-10 h-10 text-blue-500" />
        </div>
        <h3 className="font-bold text-gray-900 dark:text-white mb-1">
          Semua Selesai!
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Tidak ada tugas mendesak saat ini.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#303030] rounded-2xl border border-gray-200 dark:border-[#404040] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-[#404040] bg-gray-50/50 dark:bg-[#404040]/30">
        <div className="flex items-center gap-3">
          <SparklesIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <div>
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-[#ececec]">
              Yang Harus Dikerjakan
            </h2>
            <p className="text-[9px] sm:text-[10px] text-gray-600 dark:text-[#b4b4b4] uppercase tracking-wider font-bold">
              Rekomendasi Cerdas
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Top Priority Tasks */}
        {topTasks.length > 0 && (
          <div>
            <h3 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 px-1">
              Fokus Utama
            </h3>
            <div className="space-y-3">
              {topTasks.map((task) => {
                const badge = getLevelBadge(
                  task.vikorScore.recommendationLevel,
                );
                const reasoning = getRecommendationReasoning(task);

                return (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick(task)}
                    className={`p-3 border rounded-xl cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 ${badge.bgColor} dark:bg-opacity-10 ${badge.borderColor} dark:border-opacity-30`}
                  >
                    <div className="flex gap-3">
                      <div className="shrink-0 bg-blue-50 dark:bg-blue-900/30 rounded-lg w-8 h-8 flex items-center justify-center border border-blue-100 dark:border-blue-800/50 shadow-sm">
                        <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                          #{task.vikorScore.rank}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 dark:text-[#f3f4f6] text-sm truncate mb-0.5">
                          {task.title}
                        </h4>
                        {task.workspaceName && (
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-[9px] font-bold text-blue-500 uppercase tracking-tighter">
                              {task.workspaceName}
                            </span>
                          </div>
                        )}
                        <p className="text-[10px] text-gray-700 dark:text-[#d1d5db] mb-2 font-semibold leading-relaxed">
                          {reasoning}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase ${badge.textColor} bg-white/50 border ${badge.borderColor}`}
                          >
                            {badge.text}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Other Ranked Tasks */}
        {otherTasks.length > 0 && (
          <div>
            <h3 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 px-1">
              Tugas Terpilih Lainnya
            </h3>
            <div className="space-y-2">
              {otherTasks.map((task) => {
                const badge = getLevelBadge(
                  task.vikorScore.recommendationLevel,
                );
                const reasoning = getRecommendationReasoning(task);

                return (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick(task)}
                    className="p-3 border border-gray-100 dark:border-[#404040]/50 rounded-xl cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-[#404040] flex items-center justify-between group bg-white dark:bg-[#303030]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="shrink-0 text-[10px] font-bold text-blue-500 dark:text-blue-400 w-5">
                        #{task.vikorScore.rank}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-bold text-gray-900 dark:text-[#f3f4f6] truncate text-xs group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-1">
                          {task.workspaceName && (
                            <span className="text-[8px] font-bold text-blue-400 uppercase tracking-tighter">
                              {task.workspaceName} •
                            </span>
                          )}
                          <p className="text-[9px] text-gray-600 dark:text-[#d1d5db] truncate font-medium">
                            {reasoning}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {(() => {
                        const IconComponent = badge.icon;
                        return (
                          <IconComponent
                            className={`w-4 h-4 ${badge.iconColor}`}
                          />
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-100 dark:border-[#404040] bg-gray-50 dark:bg-[#404040]/30 text-center">
        <p className="text-[9px] text-gray-500 dark:text-[#9ca3af] font-bold leading-tight">
          Berdasarkan perhitungan kompleksitas,
          <br />
          urgensi, dan prioritas tugas.
        </p>
      </div>
    </div>
  );
};

PriorityPanel.propTypes = {
  tasks: PropTypes.arrayOf(PropTypes.object).isRequired,
  onTaskClick: PropTypes.func.isRequired,
};

FireIcon.propTypes = {
  className: PropTypes.string,
};

SparklesIcon.propTypes = {
  className: PropTypes.string,
};
