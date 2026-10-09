import { useState } from 'react';
import { usePomodoro } from '../contexts/PomodoroContext';
import { useTasks } from '../contexts/TaskContext';
import { SettingsIcon } from '../components/common/Icons';
import { PomodoroSettingsPanel } from '../components/organisms/PomodoroSettingsPanel';
import { PomodoroTimerDisplay } from '../components/organisms/PomodoroTimerDisplay';
import { PomodoroTaskSelector } from '../components/molecules/PomodoroTaskSelector';
import { PomodoroHistory } from '../components/organisms/PomodoroHistory';

export function PomodoroPage() {
  const {
    mode,
    switchMode,
    isRunning,
    startTimer,
    pauseTimer,
    resetTimer,
    remainingSeconds,
    progressPercent,
    settings,
    updateSettings,
    activeTaskId,
    selectTaskForPomodoro,
    clearActiveTask,
    history,
  } = usePomodoro();

  const { tasks } = useTasks();

  const [showSettings, setShowSettings] = useState(false);
  const [tempFocus, setTempFocus] = useState(settings.focus);
  const [tempShortBreak, setTempShortBreak] = useState(settings.shortBreak);
  const [tempLongBreak, setTempLongBreak] = useState(settings.longBreak);

  const handleOpenSettings = () => {
    setTempFocus(settings.focus);
    setTempShortBreak(settings.shortBreak);
    setTempLongBreak(settings.longBreak);
    setShowSettings(!showSettings);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSettings({
      focus: Math.max(1, parseInt(tempFocus, 10) || 25),
      shortBreak: Math.max(1, parseInt(tempShortBreak, 10) || 5),
      longBreak: Math.max(1, parseInt(tempLongBreak, 10) || 15),
    });
    setShowSettings(false);
    resetTimer(mode);
  };

  const activeTasksList = tasks.filter((t) => t.status !== 'completed');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Pomodoro Focus Timer
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Tingkatkan produktivitas dengan sesi fokus terstruktur dan jeda istirahat teratur
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenSettings}
          aria-label="Pengaturan durasi timer"
          className="p-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors min-h-[36px]"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </div>

      {showSettings && (
        <PomodoroSettingsPanel
          tempFocus={tempFocus}
          tempShortBreak={tempShortBreak}
          tempLongBreak={tempLongBreak}
          onChangeFocus={setTempFocus}
          onChangeShortBreak={setTempShortBreak}
          onChangeLongBreak={setTempLongBreak}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      <PomodoroTimerDisplay
        mode={mode}
        settings={settings}
        remainingSeconds={remainingSeconds}
        progressPercent={progressPercent}
        isRunning={isRunning}
        onSwitchMode={switchMode}
        onStart={startTimer}
        onPause={pauseTimer}
        onReset={resetTimer}
      >
        <PomodoroTaskSelector
          tasks={activeTasksList}
          activeTaskId={activeTaskId}
          onSelect={selectTaskForPomodoro}
          onClear={clearActiveTask}
        />
      </PomodoroTimerDisplay>

      <PomodoroHistory history={history} />
    </div>
  );
}
