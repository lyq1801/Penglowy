import { createContext, useContext, useEffect, useMemo, useState } from "react";

const KEY = "penglowy-theme";
const ThemeContext = createContext(null);

const systemPrefersDark = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

const isAndroid = () => typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);

// App-wide light/dark theme. Reads the saved preference (falling back to the
// system), forces dark inside the Android WebView, and toggles the `dark`
// class on <html>. A pre-hydration script in __root applies it before paint.
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("system");
  const [resolved, setResolved] = useState("light");

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    if (stored === "light" || stored === "dark" || stored === "system") setThemeState(stored);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && (isAndroid() || media.matches));
      document.documentElement.classList.toggle("dark", dark);
      setResolved(dark ? "dark" : "light");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      resolved,
      setTheme: (next) => {
        window.localStorage.setItem(KEY, next);
        setThemeState(next);
      },
      toggle: () => {
        const next = resolved === "dark" ? "light" : "dark";
        window.localStorage.setItem(KEY, next);
        setThemeState(next);
      },
    }),
    [theme, resolved],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}

export const themeInitScript = `(function(){try{var s=localStorage.getItem('${KEY}')||'system';var a=/Android/i.test(navigator.userAgent);var d=s==='dark'||(s==='system'&&(a||window.matchMedia('(prefers-color-scheme: dark)').matches));if(d){document.documentElement.classList.add('dark')}}catch(e){}})()`;