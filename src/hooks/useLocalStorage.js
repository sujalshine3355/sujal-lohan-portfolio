import {useCallback, useState} from "react";

// Reads a stored preference, falling back to `initial` (usually a system
// setting). Only explicit user changes are written, so a visitor who never
// toggles keeps following their OS theme / reduced-motion setting.
export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (next) =>
      setValue((prev) => {
        const v = typeof next === "function" ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(v));
        } catch {
          /* private mode */
        }
        return v;
      }),
    [key]
  );
  return [value, set];
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
