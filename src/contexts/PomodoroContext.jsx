import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

const PomodoroContext = createContext();

export const MODES = {
  FOCUS: {
    label: "Focus",
    minutes: 25,
    color: "blue",
    ringtone:
      "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
  },
  SHORT_BREAK: {
    label: "Break",
    minutes: 5,
    color: "green",
    ringtone:
      "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
  },
  LONG_BREAK: {
    label: "Long Break",
    minutes: 15,
    color: "purple",
    ringtone:
      "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
  },
};

export const PomodoroProvider = ({ children }) => {
  const [mode, setMode] = useState("FOCUS");
  const [timeLeft, setTimeLeft] = useState(MODES.FOCUS.minutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [hasCompletedFocus, setHasCompletedFocus] = useState(false);
  const intervalRef = useRef(null);

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setTimeLeft(MODES[mode].minutes * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [mode]);

  const switchMode = (newMode) => {
    setMode(newMode);
  };

  useEffect(() => {
    // Reset timer when mode changes
    setIsActive(false);
    setTimeLeft(MODES[mode].minutes * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [mode]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);

      if (mode === "FOCUS") {
        setHasCompletedFocus(true);
      } else if (mode === "SHORT_BREAK" && hasCompletedFocus) {
        setSessionsCompleted((prev) => prev + 1);
        setHasCompletedFocus(false);
      }

      // Play sound
      try {
        const audio = new Audio(MODES[mode].ringtone);
        audio.play();
      } catch (e) {
        console.warn("Audio playback failed", e);
      }

      // Show notification
      if (Notification.permission === "granted") {
        new Notification("Waktu Selesai!", {
          body: `${MODES[mode].label} session finished.`,
          icon: "/logo.png",
        });
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, timeLeft, mode, hasCompletedFocus]);

  const toggleTimer = () => {
    if (!isActive && Notification.permission === "default") {
      Notification.requestPermission();
    }
    setIsActive(!isActive);
  };

  const resetSessions = () => {
    setSessionsCompleted(0);
    setHasCompletedFocus(false);
  };

  return (
    <PomodoroContext.Provider
      value={{
        mode,
        timeLeft,
        isActive,
        sessionsCompleted,
        setMode: switchMode,
        resetTimer,
        toggleTimer,
        resetSessions,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
};

import PropTypes from "prop-types";

PomodoroProvider.propTypes = {
  children: PropTypes.node,
};

export const usePomodoro = () => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error("usePomodoro must be used within a PomodoroProvider");
  }
  return context;
};
