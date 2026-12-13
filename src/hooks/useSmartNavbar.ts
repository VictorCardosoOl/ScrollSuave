import { useEffect, useRef, useState } from "react";

export interface SmartNavbarConfig {
  /** Minimum scroll delta (px) required to toggle visibility. Default: 8 */
  threshold?: number;
  /** Distance from top (px) considered "at top" (transparent/flat). Default: 16 */
  topOffset?: number;
  /** Minimum scrollY (px) before the navbar is allowed to auto-hide. Default: 72 */
  hideAfter?: number;
  /** Locks the navbar visible (e.g. while mobile menu is open or focused). */
  locked?: boolean;
}

export interface SmartNavbarSnapshot {
  isVisible: boolean;
  isElevated: boolean;
  lastScrollY: number;
}

export interface SmartNavbarState {
  isVisible: boolean;
  isElevated: boolean;
  navState: "top" | "scrolled" | "hidden";
}

export const INITIAL_NAVBAR_SNAPSHOT: SmartNavbarSnapshot = {
  isVisible: true,
  isElevated: false,
  lastScrollY: 0,
};

/**
 * Pure scroll transition reducer for the auto-hiding Smart Navbar.
 * Clamps negative scroll offsets (iOS Safari rubber-band bounce) and preserves
 * the anchor scrollY while |delta| < threshold to prevent jitter without losing
 * slow deliberate scrolls.
 */
export function computeSmartNavbarState(
  prev: SmartNavbarSnapshot,
  rawScrollY: number,
  options: Required<SmartNavbarConfig>,
): SmartNavbarSnapshot {
  const currentY = Math.max(0, rawScrollY);
  const { threshold, topOffset, hideAfter, locked } = options;

  if (currentY <= topOffset) {
    return {
      isVisible: true,
      isElevated: false,
      lastScrollY: currentY,
    };
  }

  if (locked) {
    return {
      isVisible: true,
      isElevated: true,
      lastScrollY: currentY,
    };
  }

  const delta = currentY - prev.lastScrollY;

  if (Math.abs(delta) < threshold) {
    return {
      isVisible: prev.isVisible,
      isElevated: true,
      lastScrollY: prev.lastScrollY,
    };
  }

  if (delta > 0 && currentY > hideAfter) {
    return {
      isVisible: false,
      isElevated: true,
      lastScrollY: currentY,
    };
  }

  if (delta < 0) {
    return {
      isVisible: true,
      isElevated: true,
      lastScrollY: currentY,
    };
  }

  return {
    isVisible: prev.isVisible,
    isElevated: true,
    lastScrollY: currentY,
  };
}

export function useSmartNavbar({
  threshold = 8,
  topOffset = 16,
  hideAfter = 72,
  locked = false,
}: SmartNavbarConfig = {}): SmartNavbarState {
  const [state, setState] = useState<{ isVisible: boolean; isElevated: boolean }>(
    () => ({
      isVisible: true,
      isElevated:
        typeof window !== "undefined" ? window.scrollY > topOffset : false,
    }),
  );

  const snapshotRef = useRef<SmartNavbarSnapshot>({
    isVisible: true,
    isElevated:
      typeof window !== "undefined" ? window.scrollY > topOffset : false,
    lastScrollY: typeof window !== "undefined" ? Math.max(0, window.scrollY) : 0,
  });

  const lockedRef = useRef(locked);
  lockedRef.current = locked;

  // Immediately reveal when locked becomes true (e.g. mobile drawer opened)
  useEffect(() => {
    if (locked && !snapshotRef.current.isVisible) {
      snapshotRef.current = {
        ...snapshotRef.current,
        isVisible: true,
      };
      setState((prev) =>
        prev.isVisible ? prev : { ...prev, isVisible: true },
      );
    }
  }, [locked]);

  useEffect(() => {
    let rafId: number | null = null;

    const handleFrame = () => {
      rafId = null;
      const next = computeSmartNavbarState(
        snapshotRef.current,
        window.scrollY,
        {
          threshold,
          topOffset,
          hideAfter,
          locked: lockedRef.current,
        },
      );
      const prev = snapshotRef.current;
      snapshotRef.current = next;

      if (
        prev.isVisible !== next.isVisible ||
        prev.isElevated !== next.isElevated
      ) {
        setState({
          isVisible: next.isVisible,
          isElevated: next.isElevated,
        });
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(handleFrame);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [threshold, topOffset, hideAfter]);

  const navState: SmartNavbarState["navState"] = !state.isVisible
    ? "hidden"
    : state.isElevated
      ? "scrolled"
      : "top";

  return {
    isVisible: state.isVisible,
    isElevated: state.isElevated,
    navState,
  };
}
