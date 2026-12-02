import * as THREE from 'three'

export interface Keyframe {
  p: number
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
  scale: number
  opacity: number
}

// Choreographed studio angles across page chapters (sleeker proportions + poised low downward pitch)
export const KEYFRAMES: Keyframe[] = [
  { p: 0.0,  x:  2.25, y: -0.04, z:  0.05, rx: 0.16, ry: -0.64, rz:  0.08, scale: 0.88, opacity: 1.0 },
  { p: 0.18, x: -2.30, y:  0.07, z:  0.22, rx: 0.14, ry:  0.84, rz: -0.08, scale: 0.84, opacity: 0.96 },
  { p: 0.42, x:  2.35, y: -0.03, z: -0.04, rx: 0.22, ry: -0.46, rz:  0.11, scale: 0.82, opacity: 0.94 },
  { p: 0.68, x: -2.20, y:  0.05, z:  0.15, rx: 0.15, ry:  0.64, rz: -0.09, scale: 0.85, opacity: 0.92 },
  { p: 0.88, x:  1.95, y: -0.04, z:  0.02, rx: 0.18, ry: -0.78, rz:  0.05, scale: 0.80, opacity: 0.78 },
  { p: 1.0,  x:  1.95, y: -0.45, z: -0.30, rx: 0.20, ry: -1.02, rz:  0.03, scale: 0.78, opacity: 0.0 },
]

// Smooth continuous Catmull-Rom S-curve spline through all keyframe positions
const POSITION_SPLINE = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((kf) => new THREE.Vector3(kf.x, kf.y, kf.z)),
  false,
  'catmullrom',
  0.5
)

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}

export interface SampledPose extends Keyframe {
  bankRoll: number
}

export function sampleKeyframes(progress: number): SampledPose {
  const p = Math.max(0, Math.min(1, progress))
  const pos = POSITION_SPLINE.getPointAt(p)
  const tangent = POSITION_SPLINE.getTangentAt(p)

  // Subtle natural banking roll proportional to lateral curve velocity
  const bankRoll = Math.max(-0.14, Math.min(0.14, -tangent.x * 0.085))

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const a = KEYFRAMES[i]
    const b = KEYFRAMES[i + 1]
    if (p >= a.p && p <= b.p) {
      const span = b.p - a.p || 1
      const t = smoothstep((p - a.p) / span)
      return {
        p,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        rx: lerp(a.rx, b.rx, t),
        ry: lerp(a.ry, b.ry, t),
        rz: lerp(a.rz, b.rz, t),
        scale: lerp(a.scale, b.scale, t),
        opacity: lerp(a.opacity, b.opacity, t),
        bankRoll,
      }
    }
  }

  const last = KEYFRAMES[KEYFRAMES.length - 1]
  return { ...last, x: pos.x, y: pos.y, z: pos.z, bankRoll }
}
