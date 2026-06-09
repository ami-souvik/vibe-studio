"use client";

import * as React from "react";

const CACHE_KEY = "aos-accent-color";
const DEFAULT_ACCENT = "#F05722";

interface AccentContextValue {
  accentColor: string;
  setAccentColor: (hex: string) => void;
}

const AccentContext = React.createContext<AccentContextValue>({
  accentColor: DEFAULT_ACCENT,
  setAccentColor: () => {},
});

export function useAccent() {
  return React.useContext(AccentContext);
}

function applyAccent(hex: string) {
  const root = document.documentElement;
  root.style.setProperty("--primary", hex);
  root.style.setProperty("--ring", hex);
  root.style.setProperty("--sidebar-primary", hex);
  root.style.setProperty("--sidebar-ring", hex);
  root.style.setProperty("--accent-default", hex);
}

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accentColor, setAccentColorState] = React.useState(DEFAULT_ACCENT);

  // Apply cached color immediately to avoid a flash on reload
  React.useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      applyAccent(cached);
      setAccentColorState(cached);
    }
  }, []);

  // Fetch authoritative color from org settings
  React.useEffect(() => {
    fetch("/api/organization")
      .then((r) => r.json())
      .then((data) => {
        const color: string = data.accentColor || DEFAULT_ACCENT;
        applyAccent(color);
        setAccentColorState(color);
        localStorage.setItem(CACHE_KEY, color);
      })
      .catch(() => {
        /* fall back to cached / default */
      });
  }, []);

  const setAccentColor = React.useCallback((hex: string) => {
    applyAccent(hex);
    setAccentColorState(hex);
    localStorage.setItem(CACHE_KEY, hex);
  }, []);

  return (
    <AccentContext.Provider value={{ accentColor, setAccentColor }}>
      {children}
    </AccentContext.Provider>
  );
}
