'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { scrollState } from '@/lib/scrollState'
import { buildAwardMouse } from '@/lib/three/mouseGeometry'
import { lerp, sampleKeyframes } from '@/lib/three/scrollChoreography'

export function Mouse3DStage() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof window === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture

    const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 100)
    camera.position.set(0, 0.15, 6.2)

    scene.add(new THREE.AmbientLight(0xfffaf2, 0.8))

    const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.95)
    keyLight.position.set(4.5, 6.5, 5.0)
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xe6eeff, 0.88)
    fillLight.position.set(-5.0, 2.5, 3.5)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xf6dfb8, 1.3)
    rimLight.position.set(0.0, 3.8, -5.5)
    scene.add(rimLight)

    const { group: mouse, wheel, thumbWheel, disposables } = buildAwardMouse()
    scene.add(mouse)

    let pointerX = 0
    let pointerY = 0
    let smoothPointerX = 0
    let smoothPointerY = 0
    let lastScrollY = window.scrollY
    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    let smoothProgress = 0
    let wheelSpinVelocity = 0
    let rafId = 0
    let hidden = document.hidden

    const refreshScrollBounds = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }

    const getFallbackProgress = () => Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll))

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      refreshScrollBounds()
    }

    const onVisibilityChange = () => {
      hidden = document.hidden
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refreshScrollBounds) : null
    resizeObserver?.observe(document.documentElement)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    const clock = new THREE.Clock()

    const renderFrame = () => {
      rafId = window.requestAnimationFrame(renderFrame)
      if (hidden) return

      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()

      const currentScrollY = scrollState.active ? scrollState.scrollY : window.scrollY
      const scrollDelta = scrollState.active ? scrollState.velocity : currentScrollY - lastScrollY
      lastScrollY = currentScrollY

      const targetProgress = scrollState.active ? scrollState.progress : getFallbackProgress()
      smoothProgress = scrollState.active
        ? targetProgress
        : lerp(smoothProgress, targetProgress, reducedMotion ? 1 : 0.085)

      smoothPointerX = lerp(smoothPointerX, pointerX, 0.06)
      smoothPointerY = lerp(smoothPointerY, pointerY, 0.06)

      const kf = sampleKeyframes(smoothProgress)

      const aspectScale = Math.min(1, window.innerWidth / 1280)
      const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.35) * 0.055
      const velocityBreath = reducedMotion ? 1 : 1 + Math.min(0.035, Math.abs(scrollDelta) * 0.0008)

      mouse.position.set(
        kf.x * aspectScale + smoothPointerX * 0.14,
        kf.y + floatY - smoothPointerY * 0.07,
        kf.z
      )
      mouse.rotation.set(
        kf.rx + smoothPointerY * 0.06,
        kf.ry + smoothPointerX * 0.18,
        kf.rz + (reducedMotion ? 0 : kf.bankRoll)
      )
      mouse.scale.setScalar(kf.scale * velocityBreath * (0.72 + 0.28 * aspectScale))

      wheelSpinVelocity = lerp(wheelSpinVelocity, scrollDelta * 0.045, 0.2)
      wheel.rotation.x += wheelSpinVelocity + (reducedMotion ? 0 : dt * 0.16)
      thumbWheel.rotation.z += wheelSpinVelocity * 0.35 + (reducedMotion ? 0 : dt * 0.08)

      container.style.opacity = String(kf.opacity)
      renderer.render(scene, camera)
    }

    smoothProgress = scrollState.active ? scrollState.progress : getFallbackProgress()
    renderFrame()

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      disposables.forEach((d) => d.dispose())
      roomEnv.dispose()
      envRT.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 hidden md:block transition-opacity duration-300"
    />
  )
}
