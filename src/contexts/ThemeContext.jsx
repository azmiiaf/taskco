import React, { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("taskco-theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        return savedTheme;
      }
    } catch (error) {
      console.warn("[Theme] localStorage unavailable:", error);
    }

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }

    return "light";
  });

  const applyThemeToDocument = (nextTheme) => {
    if (typeof document === "undefined") return;

    const root = document.documentElement;
    const isDark = nextTheme === "dark";

    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", nextTheme);
    root.style.colorScheme = isDark ? "dark" : "light";

    try {
      localStorage.setItem("taskco-theme", nextTheme);
    } catch (error) {
      console.warn("[Theme] Failed to write localStorage:", error);
    }
  };

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const newTheme = prev === "light" ? "dark" : "light";
      applyThemeToDocument(newTheme);
      return newTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
