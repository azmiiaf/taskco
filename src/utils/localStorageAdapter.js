// Helper function to safely parse JSON
const safeJSONParse = (data, fallback = null) => {
  try {
    return data ? JSON.parse(data) : fallback;
  } catch (error) {
    console.error("JSON Parse Error:", error);
    return fallback;
  }
};

const PREFIX = "taskco_";

// Observer pattern for realtime updates
const listeners = new Map();

const notify = (key, value) => {
  if (listeners.has(key)) {
    listeners.get(key).forEach((callback) => callback(value));
  }
};

// Listen for changes from other tabs
window.addEventListener("storage", (event) => {
  if (event.key && event.key.startsWith(PREFIX)) {
    const key = event.key.replace(PREFIX, "");
    const value = safeJSONParse(event.newValue);
    notify(key, value);
  }
});

export const localStorageAdapter = {
  get: (key, fallback = null) => {
    const data = localStorage.getItem(`${PREFIX}${key}`);
    return safeJSONParse(data, fallback);
  },

  set: (key, value) => {
    localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    notify(key, value);
  },

  remove: (key) => {
    localStorage.removeItem(`${PREFIX}${key}`);
    notify(key, null);
  },

  subscribe: (key, callback) => {
    if (!listeners.has(key)) {
      listeners.set(key, new Set());
    }
    listeners.get(key).add(callback);

    // Return unsubscribe function
    return () => {
      const keyListeners = listeners.get(key);
      if (keyListeners) {
        keyListeners.delete(callback);
        if (keyListeners.size === 0) {
          listeners.delete(key);
        }
      }
    };
  },

  clear: () => {
    localStorage.clear();
    // Notify all if needed, but usually clear is rare
  },
};
