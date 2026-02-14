import React, { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Check localStorage first
    const savedTheme = localStorage.getItem("taskco-theme");
    console.log("[Theme] Initial theme from localStorage:", savedTheme);
    if (savedTheme) return savedTheme;

    // Check system preference
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      console.log("[Theme] Using system dark mode preference");
      return "dark";
    }

    console.log("[Theme] Defaulting to light mode");
    return "light";
  });

  useEffect(() => {
    console.log("[Theme] Theme changed to:", theme);

    // Apply theme to document root
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      console.log("[Theme] Added 'dark' class to root");
    } else {
      root.classList.remove("dark");
      console.log("[Theme] Removed 'dark' class from root");
    }

    // Save to localStorage
    localStorage.setItem("taskco-theme", theme);
    console.log("[Theme] Saved to localStorage:", theme);
  }, [theme]);

  const toggleTheme = () => {
    console.log("[Theme] Toggle clicked, current theme:", theme);
    setTheme((prev) => {
      const newTheme = prev === "light" ? "dark" : "light";
      console.log("[Theme] Switching from", prev, "to", newTheme);
      return newTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
