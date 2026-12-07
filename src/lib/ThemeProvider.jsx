import { createContext, useContext, useEffect, useMemo, useState } from "react";

const KEY = "penglowy-theme";
const COLOUR_KEY = "penglowy-colour-theme";
const ThemeContext = createContext(null);

export const COLOUR_THEMES = [
  { id: "blossom", label: "Blossom", swatch: ["#ffb7b2", "#f3e5f5", "#e2f0cb"] },
  { id: "ocean", label: "Ocean", swatch: ["#a9d3ee", "#d6e4f7", "#cdeae4"] },
  { id: "meadow", label: "Meadow", swatch: ["#c8ecd0", "#d9f0c8", "#eef4cf"] },
  { id: "sunset", label: "Sunset", swatch: ["#ffcfb0", "#ffdecf", "#ffe2bd"] },
];

const systemPrefersDark = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

const isAndroid = () => typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);

// App-wide light/dark theme plus a site colour palette. Reads saved
// preferences (falling back to system / Blossom), forces dark inside the
// Android WebView, toggles the `dark` class and sets `data-theme` on <html>.
// A pre-hydration script in __root applies both before paint.
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("system");
  const [resolved, setResolved] = useState("light");
  const [colour, setColourState] = useState("blossom");

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    if (stored === "light" || stored === "dark" || stored === "system") setThemeState(stored);
    const storedColour = window.localStorage.getItem(COLOUR_KEY);
    if (COLOUR_THEMES.some((item) => item.id === storedColour)) setColourState(storedColour);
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

  useEffect(() => {
    const root = document.documentElement;
    if (colour === "blossom") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", colour);
  }, [colour]);

  const value = useMemo(
    () => ({
      theme,
      resolved,
      colour,
      setTheme: (next) => {
        window.localStorage.setItem(KEY, next);
        setThemeState(next);
      },
      toggle: () => {
        const next = resolved === "dark" ? "light" : "dark";
        window.localStorage.setItem(KEY, next);
        setThemeState(next);
      },
      setColourTheme: (next) => {
        window.localStorage.setItem(COLOUR_KEY, next);
        setColourState(next);
      },
    }),
    [theme, resolved, colour],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}

export const themeInitScript = `(function(){try{var s=localStorage.getItem('${KEY}')||'system';var c=localStorage.getItem('${COLOUR_KEY}');var a=/Android/i.test(navigator.userAgent);var d=s==='dark'||(s==='system'&&(a||window.matchMedia('(prefers-color-scheme: dark)').matches));if(d){document.documentElement.classList.add('dark')}if(c&&c!=='blossom'){document.documentElement.setAttribute('data-theme',c)}}catch(e){}})()`;