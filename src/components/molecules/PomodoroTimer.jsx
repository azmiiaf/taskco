import { usePomodoro, MODES } from "../../contexts/PomodoroContext";
import { Button } from "../atoms";

export const PomodoroTimer = () => {
  const {
    mode,
    timeLeft,
    isActive,
    sessionsCompleted,
    setMode,
    resetTimer,
    toggleTimer,
    resetSessions,
  } = usePomodoro();

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = (timeLeft / (MODES[mode].minutes * 60)) * 100;

  // Critical time logic: < 60s during Focus
  const isCritical = mode === "FOCUS" && timeLeft > 0 && timeLeft <= 60;

  return (
    <div
      className={`p-4 sm:p-6 w-[calc(100vw-2rem)] max-w-[20rem] sm:w-80 bg-white dark:bg-[#303030] rounded-2xl shadow-xl border border-gray-100 dark:border-[#404040] ${isCritical ? "ring-4 ring-red-500 ring-offset-2 dark:ring-offset-[#303030] animate-vibrate" : "transition-all duration-300"}`}
    >
      {/* Sessions Count with Reset */}
      <div className="flex justify-center items-center gap-2 mb-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-1.5 rounded-full border border-blue-100 dark:border-blue-800 flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-widest">
            Sesi Selesai: {sessionsCompleted}
          </span>
          <button
            onClick={resetSessions}
            className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors cursor-pointer"
            title="Reset Sesi"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex bg-gray-100 dark:bg-[#404040] p-1 rounded-xl mb-6 gap-1">
        {Object.entries(MODES).map(([key, value]) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={`
              flex-1 py-2.5 px-1 text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer
              ${
                mode === key
                  ? "bg-white dark:bg-[#505050] text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }
            `}
          >
            {value.label}
          </button>
        ))}
      </div>

      {/* Timer Display */}
      <div className="relative flex items-center justify-center mb-6">
        <svg className="w-44 h-44 transform -rotate-90">
          <circle
            cx="88"
            cy="88"
            r="75"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-100 dark:text-[#404040]"
          />
          <circle
            cx="88"
            cy="88"
            r="75"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={471}
            strokeDashoffset={471 - (471 * (100 - progress)) / 100}
            strokeLinecap="round"
            className={`transition-all duration-1000 ${
              isCritical
                ? "text-red-500"
                : mode === "FOCUS"
                  ? "text-blue-500"
                  : mode === "SHORT_BREAK"
                    ? "text-green-500"
                    : "text-purple-500"
            }`}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span
            className={`text-4xl font-black font-mono transition-colors duration-300 ${isCritical ? "text-red-600" : "text-gray-900 dark:text-white"}`}
          >
            {formatTime(timeLeft)}
          </span>
          <span
            className={`text-[10px] uppercase font-bold tracking-widest mt-1 ${isCritical ? "text-red-500" : "text-gray-400 dark:text-gray-500"}`}
          >
            {isActive
              ? isCritical
                ? "CEPAT SELESAIKAN!"
                : "Fokus Mengalir..."
              : "Istirahat"}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <Button
          variant={isActive ? "secondary" : isCritical ? "danger" : "primary"}
          fullWidth
          onClick={toggleTimer}
          className="rounded-xl font-bold py-3.5"
        >
          {isActive ? "Pause" : "Start"}
        </Button>
        <Button
          variant="ghost"
          onClick={resetTimer}
          className="rounded-xl p-3.5 border border-gray-200 dark:border-[#404040]"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
};
