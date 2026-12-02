/**
 * Shared scroll state updated directly by Lenis on every scroll tick
 * so 3D stages and motion layers stay synchronized 1:1 without layout thrashing.
 */
export interface ScrollState {
  progress: number
  velocity: number
  scrollY: number
  active: boolean
}

export const scrollState: ScrollState = {
  progress: 0,
  velocity: 0,
  scrollY: 0,
  active: false,
}

export function updateScrollState(progress: number, velocity: number, scrollY: number): void {
  scrollState.progress = progress
  scrollState.velocity = velocity
  scrollState.scrollY = scrollY
  scrollState.active = true
}

export function resetScrollState(): void {
  scrollState.progress = 0
  scrollState.velocity = 0
  scrollState.scrollY = 0
  scrollState.active = false
}
