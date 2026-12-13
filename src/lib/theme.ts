import type { ThemeMode } from "./tauri";

/**
 * Light-only enforcement: SmoothScroll runs exclusively in the Gallery Light
 * theme, ensuring `.dark` is never active on the document root.
 */
export function applyTheme(mode?: ThemeMode): void {
  void mode;
  if (typeof document !== "undefined") {
    document.documentElement.classList.remove("dark");
    document.body?.classList.remove("dark");
  }
}

/**
 * Retained as a no-op subscription for compatibility with callers expecting
 * an unsubscribe function; the app intentionally ignores dark OS preferences.
 */
export function watchSystemTheme(onChange?: () => void): () => void {
  void onChange;
  applyTheme("Light");
  return () => {
    // Light-only app: no system dark-mode listener needed.
  };
}
