"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const AppContext = createContext(null);

const FAV_KEY = "vertual:favorites";
const RECENT_KEY = "vertual:recents";

export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [recents, setRecents] = useState([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      setFavorites(JSON.parse(localStorage.getItem(FAV_KEY) || "[]"));
      setRecents(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"));
    } catch {}
    setReady(true);
  }, []);

  const persist = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  };

  const toggleFavorite = useCallback((slug) => {
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev];
      persist(FAV_KEY, next);
      return next;
    });
  }, []);

  const pushRecent = useCallback((slug) => {
    setRecents((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 12);
      persist(RECENT_KEY, next);
      return next;
    });
  }, []);

  // Global ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <AppContext.Provider
      value={{
        favorites,
        recents,
        ready,
        toggleFavorite,
        isFavorite: (slug) => favorites.includes(slug),
        pushRecent,
        paletteOpen,
        setPaletteOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
