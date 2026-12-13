import { describe, expect, it } from "vitest";
import {
  computeWordOpacity,
  computeWordWindow,
  tokenizeHighlightSegments,
} from "./scrollHighlight";

describe("scrollHighlight pure logic", () => {
  it("tokenizes mixed plain and accent segments preserving word order", () => {
    const tokens = tokenizeHighlightSegments([
      { text: "Cada movimento da roda" },
      { text: "vira fluidez real", accent: true },
      { text: "no Windows." },
    ]);

    expect(tokens.map((t) => t.word)).toEqual([
      "Cada",
      "movimento",
      "da",
      "roda",
      "vira",
      "fluidez",
      "real",
      "no",
      "Windows.",
    ]);
    expect(tokens[3].accent).toBe(false);
    expect(tokens[4].accent).toBe(true);
    expect(tokens[6].accent).toBe(true);
    expect(tokens[7].accent).toBe(false);
    expect(tokens[8].index).toBe(8);
  });

  it("computes monotonic, bounded [start, end] windows within [0, 1]", () => {
    const total = 12;
    let prevStart = -1;
    for (let i = 0; i < total; i += 1) {
      const [start, end] = computeWordWindow(i, total);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeLessThanOrEqual(1);
      expect(end).toBeGreaterThan(start);
      expect(start).toBeGreaterThanOrEqual(prevStart);
      prevStart = start;
    }
  });

  it("illuminates words progressively from baseOpacity to 1.0 as scroll advances", () => {
    const total = 10;
    const base = 0.2;

    // Before scroll begins, last word stays at muted archival opacity
    expect(computeWordOpacity(0, 9, total, base)).toBe(base);

    // Mid-scroll: early words are fully lit while late words remain muted
    const earlyMid = computeWordOpacity(0.5, 1, total, base);
    const lateMid = computeWordOpacity(0.5, 8, total, base);
    expect(earlyMid).toBe(1);
    expect(lateMid).toBeLessThan(earlyMid);

    // At scroll completion, all words reach full obsidian opacity
    expect(computeWordOpacity(1, 0, total, base)).toBe(1);
    expect(computeWordOpacity(1, 9, total, base)).toBe(1);
  });

  it("handles single-word input safely without division by zero", () => {
    expect(computeWordWindow(0, 1)).toEqual([0, 1]);
    expect(computeWordOpacity(0.5, 0, 1, 0.2)).toBeCloseTo(0.6, 3);
  });
});
