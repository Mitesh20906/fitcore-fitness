"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

export const THEME_STORAGE_KEY = "fitcore-theme";
const THEME_EVENT = "fitcore-theme-change";
const VALID_THEMES = new Set(["light", "dark", "system"]);

const ThemeContext = createContext({
  theme: "system",
  resolvedTheme: "light",
  mounted: false,
  setTheme: () => {},
});

function getSystemTheme() {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredTheme() {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw && VALID_THEMES.has(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

function getResolvedSnapshot() {
  const pref = readStoredTheme();
  return pref === "system" ? getSystemTheme() : pref;
}

export function applyThemeToDocument(themePreference) {
  if (typeof document === "undefined") return "light";
  const resolved =
    themePreference === "system" ? getSystemTheme() : themePreference;

  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  root.dataset.theme = themePreference;

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute(
      "content",
      themePreference === "system" ? "light dark" : resolved
    );
  }
  return resolved;
}

function subscribeTheme(callback) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const handleStorage = (event) => {
    if (!event.key || event.key === THEME_STORAGE_KEY) {
      callback();
    }
  };

  mediaQuery.addEventListener("change", callback);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, callback);

  return () => {
    mediaQuery.removeEventListener("change", callback);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

const emptySubscribe = () => () => {};

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    () => "system"
  );

  const resolvedTheme = useSyncExternalStore(
    subscribeTheme,
    getResolvedSnapshot,
    () => "light"
  );

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((nextTheme) => {
    const normalized = VALID_THEMES.has(nextTheme) ? nextTheme : "system";
    try {
      if (normalized === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
      }
    } catch {
      // Ignore storage failures while still applying theme in memory
    }
    applyThemeToDocument(normalized);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      mounted,
      setTheme,
    }),
    [theme, resolvedTheme, mounted, setTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
