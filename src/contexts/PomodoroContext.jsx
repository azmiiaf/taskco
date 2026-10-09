import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const PomodoroContext = createContext(null);

const STORAGE_KEY = 'taskco_pomodoro_state_v2';
const HISTORY_KEY = 'taskco_pomodoro_history_v2';
const SETTINGS_KEY = 'taskco_pomodoro_settings_v2';

const DEFAULT_SETTINGS = {
  focus: 25, // minutes
  shortBreak: 5,
  longBreak: 15,
};

export function PomodoroProvider({ children }) {
  const { user } = useAuth();

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [mode, setMode] = useState('focus'); // 'focus' | 'shortBreak' | 'longBreak'
  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.focus * 60);
  const [targetEndTime, setTargetEndTime] = useState(null);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [activeTaskTitle, setActiveTaskTitle] = useState('');

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const timerRef = useRef(null);

  // Save settings
  const updateSettings = useCallback((newSettings) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Sync state to local storage on change
  useEffect(() => {
    try {
      const stateToSave = {
        mode,
        isRunning,
        remainingSeconds,
        targetEndTime,
        activeTaskId,
        activeTaskTitle,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // ignore
    }
  }, [mode, isRunning, remainingSeconds, targetEndTime, activeTaskId, activeTaskTitle]);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  // Fetch history from Supabase if user is logged in
  useEffect(() => {
    let isMounted = true;
    async function fetchPomodoroHistory() {
      if (!isSupabaseConfigured || !user || user.isGuest) return;

      try {
        const { data, error } = await supabase
          .from('pomodoro_sessions')
          .select('*')
          .order('completed_at', { ascending: false })
          .limit(30);

        if (error) {
          console.warn('Supabase pomodoro fetch error:', error.message);
          return;
        }

        if (isMounted && data && data.length > 0) {
          const mapped = data.map((row) => ({
            id: row.id,
            mode: row.mode,
            durationMinutes: row.duration_minutes,
            completedAt: row.completed_at,
            taskId: row.task_id,
            taskTitle: row.task_title,
          }));
          setHistory(mapped);
        }
      } catch (err) {
        console.warn('Pomodoro history fetch error:', err);
      }
    }

    fetchPomodoroHistory();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Restore on initial mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.mode) setMode(parsed.mode);
        if (parsed.activeTaskId) setActiveTaskId(parsed.activeTaskId);
        if (parsed.activeTaskTitle) setActiveTaskTitle(parsed.activeTaskTitle);

        if (parsed.isRunning && parsed.targetEndTime) {
          const now = Date.now();
          if (parsed.targetEndTime > now) {
            const left = Math.ceil((parsed.targetEndTime - now) / 1000);
            setRemainingSeconds(left);
            setTargetEndTime(parsed.targetEndTime);
            setIsRunning(true);
          } else {
            // Expired while closed
            setRemainingSeconds(0);
            setIsRunning(false);
            setTargetEndTime(null);
          }
        } else if (typeof parsed.remainingSeconds === 'number') {
          setRemainingSeconds(parsed.remainingSeconds);
          setIsRunning(false);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const completeSession = useCallback(async () => {
    setIsRunning(false);
    setTargetEndTime(null);

    const sessionDurationMinutes = settings[mode] || 25;
    const newRecord = {
      id: `session-${Date.now()}`,
      mode,
      durationMinutes: sessionDurationMinutes,
      completedAt: new Date().toISOString(),
      taskId: activeTaskId || null,
      taskTitle: activeTaskTitle || null,
    };

    setHistory((prev) => [newRecord, ...prev]);

    // Insert to Supabase if authenticated
    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        await supabase.from('pomodoro_sessions').insert([
          {
            id: newRecord.id,
            user_id: user.id,
            task_id: newRecord.taskId,
            task_title: newRecord.taskTitle,
            mode: newRecord.mode,
            duration_minutes: newRecord.durationMinutes,
            completed_at: newRecord.completedAt,
          },
        ]);
      } catch (err) {
        console.warn('Supabase pomodoro record insert fallback to local:', err);
      }
    }

    // Audio chime or notification
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Sesi Selesai', {
          body:
            mode === 'focus'
              ? 'Waktu fokus selesai. Silakan istirahat sejenak.'
              : 'Waktu istirahat selesai. Siap untuk fokus kembali?',
        });
      }
    } catch {
      // ignore
    }
  }, [mode, settings, activeTaskId, activeTaskTitle, user]);

  // Drift-proof timer tick loop
  useEffect(() => {
    if (isRunning && targetEndTime) {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const diff = Math.max(0, Math.ceil((targetEndTime - now) / 1000));
        setRemainingSeconds(diff);

        if (diff <= 0) {
          clearInterval(timerRef.current);
          completeSession();
        }
      }, 250);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, targetEndTime, completeSession]);

  const startTimer = useCallback(() => {
    const end = Date.now() + remainingSeconds * 1000;
    setTargetEndTime(end);
    setIsRunning(true);
  }, [remainingSeconds]);

  const pauseTimer = useCallback(() => {
    if (targetEndTime) {
      const now = Date.now();
      const diff = Math.max(0, Math.ceil((targetEndTime - now) / 1000));
      setRemainingSeconds(diff);
    }
    setIsRunning(false);
    setTargetEndTime(null);
  }, [targetEndTime]);

  const resetTimer = useCallback(
    (targetMode = mode) => {
      setIsRunning(false);
      setTargetEndTime(null);
      const duration = (settings[targetMode] || DEFAULT_SETTINGS[targetMode] || 25) * 60;
      setRemainingSeconds(duration);
    },
    [mode, settings]
  );

  const switchMode = useCallback(
    (newMode) => {
      setMode(newMode);
      setIsRunning(false);
      setTargetEndTime(null);
      const duration = (settings[newMode] || DEFAULT_SETTINGS[newMode] || 25) * 60;
      setRemainingSeconds(duration);
    },
    [settings]
  );

  const selectTaskForPomodoro = useCallback((taskId, taskTitle) => {
    setActiveTaskId(taskId);
    setActiveTaskTitle(taskTitle || '');
  }, []);

  const clearActiveTask = useCallback(() => {
    setActiveTaskId(null);
    setActiveTaskTitle('');
  }, []);

  const totalPlannedSeconds = (settings[mode] || 25) * 60;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((totalPlannedSeconds - remainingSeconds) / totalPlannedSeconds) * 100))
  );

  return (
    <PomodoroContext.Provider
      value={{
        mode,
        switchMode,
        isRunning,
        startTimer,
        pauseTimer,
        resetTimer,
        remainingSeconds,
        totalPlannedSeconds,
        progressPercent,
        settings,
        updateSettings,
        activeTaskId,
        activeTaskTitle,
        selectTaskForPomodoro,
        clearActiveTask,
        history,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
}
