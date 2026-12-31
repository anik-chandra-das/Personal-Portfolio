"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const subscribe = () => () => {};

/** Cycles light → dark → system. Defaults to the OS preference. */
export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  // Avoid a hydration mismatch: the theme is only known on the client.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = !mounted ? Sun : theme === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;
  const label = mounted ? `Theme: ${theme}. Switch to ${next}` : "Toggle theme";

  return (
    <button type="button" onClick={() => setTheme(next)} className="btn-ghost h-9 w-9 p-0" aria-label={label} title={label}>
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}
