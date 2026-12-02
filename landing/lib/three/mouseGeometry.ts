import * as THREE from 'three'
import { lerp, smoothstep } from './scrollChoreography'

// ============================================================================
// Parametric CAD Equations — Luxury Two-Tone Ergonomic Industrial Mouse
// u in [-1, +1] -> longitudinal axis (-1 = rear palm, +1 = front click nose)
// v in [-1, +1] -> transverse axis (-1 = left thumb flank, +1 = right flank)
// ============================================================================
const HALF_LEN = 1.42

function leftHalfWidthAt(u: number): number {
  const au = Math.min(1, Math.abs(u))
  const superellipse = Math.pow(Math.max(0, 1 - Math.pow(au, 2.4)), 1 / 2.4)
  const taper = 1 - 0.065 * u
  // Sculpted ergonomic thumb wing flaring smoothly along the lower-left flank
  const thumbWing = 0.14 * Math.exp(-Math.pow((u + 0.04) / 0.44, 2))
  return (0.72 * superellipse * taper) + thumbWing
}

function rightHalfWidthAt(u: number): number {
  const au = Math.min(1, Math.abs(u))
  const superellipse = Math.pow(Math.max(0, 1 - Math.pow(au, 2.4)), 1 / 2.4)
  const waist = 1 - 0.065 * Math.exp(-Math.pow((u - 0.06) / 0.42, 2))
  const taper = 1 - 0.065 * u
  return 0.72 * superellipse * waist * taper
}

function xAt(u: number, v: number): number {
  return v > 0 ? v * leftHalfWidthAt(u) : v * rightHalfWidthAt(u)
}

function partingLineY(u: number, v: number): number {
  // Subtle sweeping studio parting line; dips slightly lower on the left thumb wing
  const baseLine = 0.048 + 0.062 * Math.pow(Math.max(0, 1 - u * u), 0.85) * (1 - 0.16 * u)
  const thumbDip = v > 0.35 ? 0.03 * Math.exp(-Math.pow((u + 0.04) / 0.44, 2)) * Math.min(1, (v - 0.35) / 0.65) : 0
  return baseLine - thumbDip
}

function spineArchY(u: number): number {
  // Sleek aerodynamic palm crest peaking at u = -0.22, sloping toward front triggers
  const dome = Math.pow(Math.max(0, 1 - u * u), 0.74)
  const asymmetry = 1 - 0.28 * u - 0.09 * Math.pow(u + 0.20, 2)
  return 0.06 + 0.54 * dome * asymmetry
}

function topSurfaceY(u: number, v: number): number {
  const rim = partingLineY(u, v)
  const spine = spineArchY(u)
  const av = Math.min(1, Math.abs(v))

  // Asymmetric ergonomic roll: slightly taller on the left index/palm side for natural hand pronation
  const pronationTilt = v > 0 ? 0.025 * Math.exp(-Math.pow((u + 0.1) / 0.6, 2)) * (1 - av * 0.65) : 0
  const crown = Math.pow(Math.max(0, 1 - Math.pow(av, 2.02)), 0.68)
  let y = rim + (spine - rim) * crown + pronationTilt

  // Subtle concave ergonomic finger cradles on front paddles (u > 0.14)
  if (u > 0.12) {
    const frontBlend = smoothstep((u - 0.12) / 0.52) * smoothstep((0.96 - u) / 0.18)
    const fingerCenter = Math.exp(-Math.pow((av - 0.44) / 0.25, 2))
    y -= frontBlend * fingerCenter * 0.026
  }

  // Precision split-trigger center channel & deep scroll-wheel bay
  if (u > 0.02 && u < 0.98) {
    const splitBlend = smoothstep((u - 0.02) / 0.12)
    const seamSlot = Math.exp(-Math.pow(v / 0.028, 2))
    const wheelU = smoothstep((u - 0.22) / 0.08) * smoothstep((0.76 - u) / 0.08)
    const wheelSlot = Math.exp(-Math.pow(v / 0.145, 2)) * wheelU
    const grooveDepth = Math.max(seamSlot * 0.048, wheelSlot * 0.145)
    y -= splitBlend * grooveDepth
  }

  return y
}

function buildParametricUpperShell(uSteps = 104, vSteps = 80): THREE.BufferGeometry {
  const positions: number[] = []
  const indices: number[] = []

  for (let iu = 0; iu <= uSteps; iu++) {
    const u = -1 + (2 * iu) / uSteps
    const z = u * HALF_LEN

    for (let iv = 0; iv <= vSteps; iv++) {
      const v = -1 + (2 * iv) / vSteps
      const x = xAt(u, v)
      const y = topSurfaceY(u, v)
      positions.push(x, y, z)
    }
  }

  const stride = vSteps + 1
  for (let iu = 0; iu < uSteps; iu++) {
    for (let iv = 0; iv < vSteps; iv++) {
      const a = iu * stride + iv
      const b = (iu + 1) * stride + iv
      const c = (iu + 1) * stride + (iv + 1)
      const d = iu * stride + (iv + 1)
      indices.push(a, b, d, b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function buildParametricLowerChassis(uSteps = 104, wSteps = 36): THREE.BufferGeometry {
  const positions: number[] = []
  const indices: number[] = []
  const bottomY = -0.075

  for (let iu = 0; iu <= uSteps; iu++) {
    const u = -1 + (2 * iu) / uSteps
    const z = u * HALF_LEN

    for (let iw = 0; iw <= wSteps; iw++) {
      const s = -1 + (2 * iw) / wSteps
      const as = Math.abs(s)
      const boundaryX = xAt(u, s < 0 ? -1 : 1)
      const rimY = partingLineY(u, s < 0 ? -1 : 1)

      const widthFactor = Math.sin((as * Math.PI) / 2)
      const x = boundaryX * (0.76 + 0.24 * widthFactor)
      const y = bottomY + (rimY - bottomY) * Math.pow(as, 1.65)
      positions.push(x, y, z)
    }
  }

  const stride = wSteps + 1
  for (let iu = 0; iu < uSteps; iu++) {
    for (let iw = 0; iw < wSteps; iw++) {
      const a = iu * stride + iw
      const b = (iu + 1) * stride + iw
      const c = (iu + 1) * stride + (iw + 1)
      const d = iu * stride + (iw + 1)
      indices.push(a, d, b, b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function buildPartingRimTube(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = []
  const N = 144
  for (let i = 0; i < N; i++) {
    const theta = (i / N) * Math.PI * 2
    const u = Math.cos(theta)
    const vSide = Math.sin(theta) >= 0 ? 1 : -1
    const x = xAt(u, vSide)
    const y = partingLineY(u, vSide)
    const z = u * HALF_LEN
    pts.push(new THREE.Vector3(x, y, z))
  }
  const curve = new THREE.CatmullRomCurve3(pts, true)
  return new THREE.TubeGeometry(curve, 180, 0.011, 12, true)
}

function buildSideButtonPatch(uStart: number, uEnd: number): THREE.BufferGeometry {
  const uSteps = 18
  const ySteps = 10
  const positions: number[] = []
  const indices: number[] = []

  for (let iu = 0; iu <= uSteps; iu++) {
    const tU = iu / uSteps
    const u = lerp(uStart, uEnd, tU)
    const z = u * HALF_LEN
    const hw = leftHalfWidthAt(u)
    const rimY = partingLineY(u, 1)
    const endFade = Math.sin(tU * Math.PI)

    for (let iy = 0; iy <= ySteps; iy++) {
      const tY = iy / ySteps
      const vertFade = Math.sin(tY * Math.PI)
      const protrude = 0.022 * Math.pow(endFade * vertFade, 0.55)
      const y = rimY + 0.028 + tY * 0.056
      const flankInward = tY * 0.032
      const x = hw - flankInward + protrude
      positions.push(x, y, z)
    }
  }

  const stride = ySteps + 1
  for (let iu = 0; iu < uSteps; iu++) {
    for (let iy = 0; iy < ySteps; iy++) {
      const a = iu * stride + iy
      const b = (iu + 1) * stride + iy
      const c = (iu + 1) * stride + (iy + 1)
      const d = iu * stride + (iy + 1)
      indices.push(a, d, b, b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function createDualStudioShadowTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    // Wide soft ambient studio shadow
    const ambientGrad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2)
    ambientGrad.addColorStop(0, 'rgba(28, 25, 23, 0.16)')
    ambientGrad.addColorStop(0.55, 'rgba(28, 25, 23, 0.06)')
    ambientGrad.addColorStop(1, 'rgba(28, 25, 23, 0)')
    ctx.fillStyle = ambientGrad
    ctx.fillRect(0, 0, size, size)

    // Tighter core contact shadow
    const coreGrad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size * 0.34)
    coreGrad.addColorStop(0, 'rgba(28, 25, 23, 0.18)')
    coreGrad.addColorStop(1, 'rgba(28, 25, 23, 0)')
    ctx.fillStyle = coreGrad
    ctx.fillRect(0, 0, size, size)
  }
  return new THREE.CanvasTexture(canvas)
}

export function buildAwardMouse(): {
  group: THREE.Group
  wheel: THREE.Group
  thumbWheel: THREE.Group
  disposables: Array<{ dispose: () => void }>
} {
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  const group = new THREE.Group()

  // 1. Warm Alabaster-Ivory Ceramic Upper Shell (high-contrast studio finish)
  const shellMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1ebe0,
      roughness: 0.15,
      metalness: 0.04,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      reflectivity: 0.92,
      envMapIntensity: 1.25,
      side: THREE.DoubleSide,
    })
  )

  // 2. Rich Dark Espresso-Brown Lower Unibody & Ergonomic Skirt
  const graphiteMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2e251f,
      roughness: 0.30,
      metalness: 0.42,
      clearcoat: 0.32,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.15,
      side: THREE.DoubleSide,
    })
  )

  // 3. Lustrous Brushed Champagne-Gold Accent
  const brassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc9a15d,
      roughness: 0.18,
      metalness: 0.94,
      clearcoat: 0.45,
      envMapIntensity: 1.5,
    })
  )

  // 4. Machined Dark Steel Wheel Drum
  const steelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b1917,
      roughness: 0.22,
      metalness: 0.88,
      envMapIntensity: 1.1,
    })
  )

  // 5. Brushed Titanium Knurling Ribs
  const titaniumRibMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8d1c5,
      roughness: 0.24,
      metalness: 0.85,
      envMapIntensity: 1.2,
    })
  )

  // 6. Warm-amber micro LED indicator dot
  const ledMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe5b869,
    })
  )

  group.add(new THREE.Mesh(track(buildParametricUpperShell(104, 80)), shellMat))
  group.add(new THREE.Mesh(track(buildParametricLowerChassis(104, 36)), graphiteMat))
  group.add(new THREE.Mesh(track(buildPartingRimTube()), brassMat))

  // Contoured side thumb buttons on left flank (+X)
  group.add(new THREE.Mesh(track(buildSideButtonPatch(0.20, 0.44)), brassMat))
  group.add(new THREE.Mesh(track(buildSideButtonPatch(-0.14, 0.10)), brassMat))

  // Primary CNC Machined Scroll Wheel (nestled inside carved wheel bay at u = 0.49)
  const wheelZ = 0.49 * HALF_LEN
  const wheelY = spineArchY(0.49) - 0.058
  const wheelGroup = new THREE.Group()
  wheelGroup.position.set(0, wheelY, wheelZ)

  const drumGeo = track(new THREE.CylinderGeometry(0.148, 0.148, 0.098, 48))
  drumGeo.rotateZ(Math.PI / 2)
  wheelGroup.add(new THREE.Mesh(drumGeo, steelMat))

  const sideDiskGeo = track(new THREE.CylinderGeometry(0.135, 0.148, 0.012, 48))
  sideDiskGeo.rotateZ(Math.PI / 2)
  const leftDisk = new THREE.Mesh(sideDiskGeo, brassMat)
  leftDisk.position.x = -0.050
  const rightDisk = new THREE.Mesh(sideDiskGeo, brassMat)
  rightDisk.position.x = 0.050
  wheelGroup.add(leftDisk, rightDisk)

  // 32 fine CNC knurled titanium ribs around main wheel
  const ridgeGeo = track(new THREE.BoxGeometry(0.084, 0.008, 0.010))
  for (let i = 0; i < 32; i++) {
    const angle = (i / 32) * Math.PI * 2
    const ridge = new THREE.Mesh(ridgeGeo, titaniumRibMat)
    ridge.position.set(0, Math.cos(angle) * 0.149, Math.sin(angle) * 0.149)
    ridge.rotation.x = -angle
    wheelGroup.add(ridge)
  }

  group.add(wheelGroup)

  // Recessed capsule DPI / mode switch button behind the scroll wheel (u = 0.16)
  const dpiZ = 0.16 * HALF_LEN
  const dpiY = topSurfaceY(0.16, 0) + 0.004
  const dpiRimGeo = track(new THREE.CapsuleGeometry(0.036, 0.068, 8, 16))
  dpiRimGeo.rotateX(Math.PI / 2)
  const dpiRim = new THREE.Mesh(dpiRimGeo, brassMat)
  dpiRim.scale.set(1.0, 0.35, 1.0)
  dpiRim.position.set(0, dpiY - 0.002, dpiZ)
  dpiRim.rotation.x = 0.24
  group.add(dpiRim)

  const dpiCapGeo = track(new THREE.CapsuleGeometry(0.028, 0.062, 8, 16))
  dpiCapGeo.rotateX(Math.PI / 2)
  const dpiCap = new THREE.Mesh(dpiCapGeo, graphiteMat)
  dpiCap.scale.set(1.0, 0.42, 1.0)
  dpiCap.position.set(0, dpiY + 0.004, dpiZ)
  dpiCap.rotation.x = 0.24
  group.add(dpiCap)

  // Warm-amber micro LED indicator dot behind DPI button (u = 0.05)
  const ledGeo = track(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 20))
  const ledMesh = new THREE.Mesh(ledGeo, ledMat)
  ledMesh.position.set(0, topSurfaceY(0.05, 0) + 0.004, 0.05 * HALF_LEN)
  ledMesh.rotation.x = 0.18
  group.add(ledMesh)

  // Secondary horizontal thumb wheel nestled cleanly above upper-left thumb flank (u = -0.02)
  const thumbWheelGroup = new THREE.Group()
  const twU = -0.02
  const twX = leftHalfWidthAt(twU) - 0.075
  const twY = partingLineY(twU, 1) + 0.155
  thumbWheelGroup.position.set(twX, twY, twU * HALF_LEN)
  thumbWheelGroup.rotation.z = -0.38

  const twDrumGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.15, 32))
  twDrumGeo.rotateX(Math.PI / 2)
  thumbWheelGroup.add(new THREE.Mesh(twDrumGeo, brassMat))

  const twNotchGeo = track(new THREE.BoxGeometry(0.008, 0.008, 0.135))
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2
    const notch = new THREE.Mesh(twNotchGeo, steelMat)
    notch.position.set(Math.cos(angle) * 0.043, Math.sin(angle) * 0.043, 0)
    notch.rotation.z = angle
    thumbWheelGroup.add(notch)
  }

  group.add(thumbWheelGroup)

  // Dual-layer studio contact shadow beneath the mouse
  const shadowTex = track(createDualStudioShadowTexture())
  const shadowGeo = track(new THREE.PlaneGeometry(2.35, 3.5))
  shadowGeo.rotateX(-Math.PI / 2)
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    })
  )
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat)
  shadowPlane.position.set(0, -0.32, 0)
  group.add(shadowPlane)

  return { group, wheel: wheelGroup, thumbWheel: thumbWheelGroup, disposables }
}
