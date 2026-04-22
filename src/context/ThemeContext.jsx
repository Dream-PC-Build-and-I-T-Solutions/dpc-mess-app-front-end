import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("trevio-theme");
    return saved ? saved === "dark" : true; // default: dark
  });

  useEffect(() => {
    localStorage.setItem("trevio-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

// Reusable floating toggle button
export const ThemeToggle = ({ style = {} }) => {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 9999,
        width: 40,
        height: 40,
        borderRadius: "50%",
        border: isDark ? "1px solid rgba(255,255,255,0.12)" : "1px solid #d1d5db",
        background: isDark
          ? "linear-gradient(135deg, #2c2c2e, #18191a)"
          : "linear-gradient(135deg, #f3f4f6, #e5e7eb)",
        color: isDark ? "#e1e6f0" : "#374151",
        fontSize: 16,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: isDark
          ? "0 4px 14px rgba(0,0,0,0.5)"
          : "0 4px 14px rgba(0,0,0,0.12)",
        transition: "all 0.25s ease",
        ...style,
      }}
    >
      <i className={`fa-solid ${isDark ? "fa-sun" : "fa-moon"}`}></i>
    </button>
  );
};

export default ThemeContext;