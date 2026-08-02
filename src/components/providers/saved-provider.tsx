"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";

/**
 * Wishlist, compare tray and recently-viewed, persisted to localStorage.
 * Swap the read/write helpers for Supabase calls once auth is wired to a
 * real project — the hook surface stays the same.
 */

const KEYS = {
  saved: "cloudaise.saved",
  compare: "cloudaise.compare",
  recent: "cloudaise.recent",
} as const;

const COMPARE_LIMIT = 4;

interface SavedContextValue {
  saved: string[];
  compare: string[];
  recent: string[];
  ready: boolean;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string, title?: string) => void;
  isCompared: (id: string) => boolean;
  toggleCompare: (id: string, title?: string) => void;
  clearCompare: () => void;
  pushRecent: (id: string) => void;
}

const SavedContext = createContext<SavedContextValue | null>(null);

function read(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSaved(read(KEYS.saved));
    setCompare(read(KEYS.compare));
    setRecent(read(KEYS.recent));
    setReady(true);
  }, []);

  const persist = useCallback((key: string, value: string[]) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private mode — state still works for the session */
    }
  }, []);

  const toggleSaved = useCallback(
    (id: string, title?: string) => {
      setSaved((prev) => {
        const has = prev.includes(id);
        const next = has ? prev.filter((x) => x !== id) : [id, ...prev];
        persist(KEYS.saved, next);
        toast[has ? "info" : "success"](
          has ? "Removed from wishlist" : "Saved to wishlist",
          { description: title },
        );
        return next;
      });
    },
    [persist],
  );

  const toggleCompare = useCallback(
    (id: string, title?: string) => {
      setCompare((prev) => {
        const has = prev.includes(id);
        if (!has && prev.length >= COMPARE_LIMIT) {
          toast.error(`You can compare up to ${COMPARE_LIMIT} properties`);
          return prev;
        }
        const next = has ? prev.filter((x) => x !== id) : [...prev, id];
        persist(KEYS.compare, next);
        toast[has ? "info" : "success"](
          has ? "Removed from compare" : "Added to compare",
          { description: title },
        );
        return next;
      });
    },
    [persist],
  );

  const clearCompare = useCallback(() => {
    setCompare([]);
    persist(KEYS.compare, []);
  }, [persist]);

  const pushRecent = useCallback(
    (id: string) => {
      setRecent((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, 12);
        persist(KEYS.recent, next);
        return next;
      });
    },
    [persist],
  );

  const value = useMemo<SavedContextValue>(
    () => ({
      saved,
      compare,
      recent,
      ready,
      isSaved: (id) => saved.includes(id),
      toggleSaved,
      isCompared: (id) => compare.includes(id),
      toggleCompare,
      clearCompare,
      pushRecent,
    }),
    [saved, compare, recent, ready, toggleSaved, toggleCompare, clearCompare, pushRecent],
  );

  return (
    <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
  );
}

export function useSaved(): SavedContextValue {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside <SavedProvider>");
  return ctx;
}

export { COMPARE_LIMIT };
