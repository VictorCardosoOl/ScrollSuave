import { describe, expect, it } from "vitest";
import {
  computeSmartNavbarState,
  INITIAL_NAVBAR_SNAPSHOT,
} from "./useSmartNavbar";

const DEFAULT_OPTS = {
  threshold: 8,
  topOffset: 16,
  hideAfter: 72,
  locked: false,
};

describe("computeSmartNavbarState", () => {
  it("stays visible and flat at the top of the page and during negative iOS overscroll", () => {
    const atTop = computeSmartNavbarState(
      INITIAL_NAVBAR_SNAPSHOT,
      0,
      DEFAULT_OPTS,
    );
    expect(atTop).toEqual({ isVisible: true, isElevated: false, lastScrollY: 0 });

    const bounce = computeSmartNavbarState(atTop, -35, DEFAULT_OPTS);
    expect(bounce).toEqual({ isVisible: true, isElevated: false, lastScrollY: 0 });
  });

  it("ignores micro-oscillations below threshold without hiding", () => {
    const scrolled = { isVisible: true, isElevated: true, lastScrollY: 200 };
    const jitterDown = computeSmartNavbarState(scrolled, 205, DEFAULT_OPTS);
    expect(jitterDown.isVisible).toBe(true);
    expect(jitterDown.lastScrollY).toBe(200);

    const jitterUp = computeSmartNavbarState(scrolled, 196, DEFAULT_OPTS);
    expect(jitterUp.isVisible).toBe(true);
    expect(jitterUp.lastScrollY).toBe(200);
  });

  it("hides when scrolling down past hideAfter by at least threshold", () => {
    const start = { isVisible: true, isElevated: true, lastScrollY: 120 };
    const hidden = computeSmartNavbarState(start, 140, DEFAULT_OPTS);
    expect(hidden).toEqual({
      isVisible: false,
      isElevated: true,
      lastScrollY: 140,
    });
  });

  it("does not hide prematurely while within the hideAfter top band", () => {
    const start = { isVisible: true, isElevated: true, lastScrollY: 30 };
    const stillNearTop = computeSmartNavbarState(start, 60, DEFAULT_OPTS);
    expect(stillNearTop.isVisible).toBe(true);
    expect(stillNearTop.isElevated).toBe(true);
  });

  it("immediately reveals with elevation when scrolling back up by threshold", () => {
    const hidden = { isVisible: false, isElevated: true, lastScrollY: 420 };
    const revealed = computeSmartNavbarState(hidden, 408, DEFAULT_OPTS);
    expect(revealed).toEqual({
      isVisible: true,
      isElevated: true,
      lastScrollY: 408,
    });
  });

  it("removes elevation when returning to topOffset", () => {
    const elevated = { isVisible: true, isElevated: true, lastScrollY: 200 };
    const backTop = computeSmartNavbarState(elevated, 10, DEFAULT_OPTS);
    expect(backTop).toEqual({
      isVisible: true,
      isElevated: false,
      lastScrollY: 10,
    });
  });

  it("never hides while locked (e.g. mobile menu open)", () => {
    const start = { isVisible: true, isElevated: true, lastScrollY: 150 };
    const lockedScrollDown = computeSmartNavbarState(start, 450, {
      ...DEFAULT_OPTS,
      locked: true,
    });
    expect(lockedScrollDown).toEqual({
      isVisible: true,
      isElevated: true,
      lastScrollY: 450,
    });
  });
});
