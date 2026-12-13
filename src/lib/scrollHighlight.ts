export interface HighlightSegment {
  readonly text: string;
  readonly accent?: boolean;
}

export interface HighlightWordToken {
  readonly word: string;
  readonly accent: boolean;
  readonly index: number;
}

/**
 * Splits structured editorial segments into individual word tokens while
 * preserving accent emphasis flags for scroll-linked illumination.
 */
export function tokenizeHighlightSegments(
  segments: readonly HighlightSegment[],
): HighlightWordToken[] {
  const tokens: HighlightWordToken[] = [];
  for (const segment of segments) {
    const parts = segment.text.trim().split(/\s+/).filter(Boolean);
    for (const word of parts) {
      tokens.push({
        word,
        accent: Boolean(segment.accent),
        index: tokens.length,
      });
    }
  }
  return tokens;
}

/**
 * Computes the [start, end] scroll-progress window in [0, 1] for a given word
 * index. A gentle overlap makes the highlight sweep smoothly like a reading
 * beam rather than popping harshly word-by-word.
 */
export function computeWordWindow(
  index: number,
  total: number,
  overlap = 0.65,
): readonly [number, number] {
  if (total <= 1) return [0, 1];
  const clampedIndex = Math.max(0, Math.min(index, total - 1));
  const clampedOverlap = Math.max(0, Math.min(overlap, 0.9));
  const slot = 1 / total;
  const span = Math.min(1, slot * (1 + clampedOverlap * 2.2));
  const start = Math.max(0, clampedIndex * slot - slot * clampedOverlap * 0.4);
  const end = Math.min(1, Math.max(start + 0.04, start + span));
  return [Number(start.toFixed(4)), Number(end.toFixed(4))];
}

/**
 * Evaluates a word's normalized illumination opacity at a given scroll progress.
 */
export function computeWordOpacity(
  progress: number,
  index: number,
  total: number,
  baseOpacity = 0.2,
): number {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const [start, end] = computeWordWindow(index, total);
  if (clampedProgress <= start) return baseOpacity;
  if (clampedProgress >= end) return 1;
  const t = (clampedProgress - start) / (end - start);
  const smooth = t * t * (3 - 2 * t);
  return Number((baseOpacity + (1 - baseOpacity) * smooth).toFixed(4));
}
