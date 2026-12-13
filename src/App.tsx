import { useEffect, useReducer, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { SettingsPage } from "./routes/Settings";
import { LandingPage } from "./routes/LandingPage";
import { PermissionGate } from "./components/PermissionGate";
import { TrayPanel } from "./components/TrayPanel";
import { ForcedUpdateModal } from "./components/ForcedUpdateModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { tauri } from "./lib/tauri";
import { checkForUpdate, startPeriodicUpdateCheck } from "./lib/updater";
import { bootReducer, initialBootState } from "./lib/bootMachine";
import { useDelayedFlag } from "./lib/useDelayedFlag";

type WebViewMode = "landing" | "app";

function isWebPreview(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean((window as unknown as { __SMOOTHSCROLL_WEB__?: boolean }).__SMOOTHSCROLL_WEB__)
  );
}

function initialWebView(): WebViewMode {
  if (typeof window === "undefined") return "app";
  const params = new URLSearchParams(window.location.search);
  if (params.get("view") === "app") return "app";
  return isWebPreview() ? "landing" : "app";
}

export default function App() {
  const [state, dispatch] = useReducer(bootReducer, initialBootState);
  const [webView, setWebView] = useState<WebViewMode>(initialWebView);
  const showSplash = useDelayedFlag(200);

  // 1) Detect window label once.
  useEffect(() => {
    try {
      const win = getCurrentWindow();
      if (win?.label) {
        dispatch({ type: "WINDOW_DETECTED", label: win.label });
      }
    } catch {
      // getCurrentWindow may fail in dev HMR context before Tauri runtime is ready
    }
  }, []);

  // 2) Accessibility check (only on main window, only when entering that state).
  useEffect(() => {
    if (state.kind !== "checking-accessibility") return;
    let cancelled = false;
    void tauri
      .accessibilityStatus()
      .then((granted) => {
        if (!cancelled) dispatch({ type: "ACCESSIBILITY_RESULT", granted });
      })
      .catch((err) => {
        console.warn("accessibilityStatus check failed:", err);
        if (!cancelled) dispatch({ type: "ACCESSIBILITY_RESULT", granted: true });
      });
    return () => {
      cancelled = true;
    };
  }, [state.kind]);

  // 3) Update + trusted check fire in parallel when entering checking-update.
  useEffect(() => {
    if (state.kind !== "checking-update") return;
    let cancelled = false;

    void (async () => {
      const result = await checkForUpdate();
      if (cancelled) return;
      if (result.state === "available") {
        await tauri.showMainWindow().catch(() => {
          // ignore
        });
        dispatch({
          type: "UPDATE_AVAILABLE",
          update: result.update,
          currentVersion: result.currentVersion,
        });
      } else {
        dispatch({ type: "UPDATE_NONE" });
      }
    })();

    void tauri
      .isTrustedDevice()
      .then((trusted) => {
        if (!cancelled) dispatch({ type: "TRUSTED_RESULT", trusted });
      })
      .catch(() => {
        if (!cancelled) dispatch({ type: "TRUSTED_RESULT", trusted: false });
      });

    return () => {
      cancelled = true;
    };
  }, [state.kind]);

  // 4) Resize window for update modal.
  useEffect(() => {
    if (state.kind === "update-required") {
      void tauri.resizeForUpdate().catch(() => {
        // ignore
      });
    }
  }, [state.kind]);

  // 5) Periodic silent background update check when ready.
  useEffect(() => {
    if (state.kind !== "ready") return;
    const cleanup = startPeriodicUpdateCheck((res) => {
      dispatch({
        type: "UPDATE_AVAILABLE",
        update: res.update,
        currentVersion: res.currentVersion,
      });
    });
    return cleanup;
  }, [state.kind]);

  // 6) Render
  return (
    <ErrorBoundary>
      <AppContent
        state={state}
        showSplash={showSplash}
        dispatch={dispatch}
        webView={webView}
        onSetWebView={setWebView}
      />
    </ErrorBoundary>
  );
}

interface AppContentProps {
  state: ReturnType<typeof bootReducer>;
  showSplash: boolean;
  dispatch: React.Dispatch<Parameters<typeof bootReducer>[1]>;
  webView: WebViewMode;
  onSetWebView: (next: WebViewMode) => void;
}

function AppContent({
  state,
  showSplash,
  dispatch,
  webView,
  onSetWebView,
}: AppContentProps) {
  switch (state.kind) {
    case "init":
    case "checking-accessibility":
    case "checking-update":
      return showSplash ? <BootSplash /> : null;

    case "tray-panel":
      return <TrayPanel />;

    case "needs-accessibility":
      return (
        <PermissionGate
          onGranted={() => dispatch({ type: "ACCESSIBILITY_GRANTED" })}
        />
      );

    case "update-required":
      // Wait for trusted result before showing modal — avoids flicker on Skip button.
      if (!state.trustedKnown) {
        return showSplash ? <BootSplash /> : null;
      }
      return (
        <ForcedUpdateModal
          update={state.update}
          currentVersion={state.currentVersion}
          canSkip={state.trusted}
          onSkip={() => {
            void tauri.restoreWindowSize().catch(() => {
              // ignore
            });
            dispatch({ type: "UPDATE_SKIPPED" });
          }}
        />
      );

    case "ready":
      if (webView === "landing") {
        return <LandingPage onOpenApp={() => onSetWebView("app")} />;
      }
      return (
        <SettingsPage
          onOpenLanding={isWebPreview() ? () => onSetWebView("landing") : undefined}
        />
      );
  }
}

function BootSplash() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[100dvh] items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-6 w-6 animate-spin rounded-full border-2 border-muted border-t-primary"
          aria-hidden
        />
        <p className="text-xs text-muted-foreground">SmoothScroll</p>
      </div>
    </div>
  );
}
