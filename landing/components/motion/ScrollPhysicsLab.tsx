'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Play, RotateCcw, Sparkles } from 'lucide-react'
import { ErgonomicCard } from './ErgonomicCard'

type CurveId = 'quintic' | 'cubic' | 'exponential' | 'linear'

interface CurveSpec {
  id: CurveId
  label: string
  note: string
  fn: (t: number) => number
}

const CURVES: CurveSpec[] = [
  {
    id: 'quintic',
    label: 'Quintic Out',
    note: 'Padrão do motor · Cauda longa e macia',
    fn: (t) => 1 - Math.pow(1 - t, 5),
  },
  {
    id: 'cubic',
    label: 'Cubic Out',
    note: 'Ágil e equilibrada para código',
    fn: (t) => 1 - Math.pow(1 - t, 3),
  },
  {
    id: 'exponential',
    label: 'Exponential Out',
    note: 'Arranque rápido com parada suave',
    fn: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  },
  {
    id: 'linear',
    label: 'Linear',
    note: 'Velocidade constante sem desaceleração',
    fn: (t) => t,
  },
]

const PREVIEW_LINES = [
  '01  motor.interceptar(eventoRoda)',
  '02  curva = calcularInercia(120Hz)',
  '03  se (janela.emJogo) retornar bruto',
  '04  deslocarSuave(deltaInterpolado)',
  '05  aplicarPerfilPorApp("chrome.exe")',
  '06  liberarMemoriaZeroTelemetria()',
]

export function ScrollPhysicsLab() {
  const [curveId, setCurveId] = useState<CurveId>('quintic')
  const [durationMs, setDurationMs] = useState<number>(260)
  const [velocityPx, setVelocityPx] = useState<number>(0)
  const [pulseCount, setPulseCount] = useState<number>(0)

  const curve = useMemo(() => CURVES.find((c) => c.id === curveId) ?? CURVES[0], [curveId])

  // SVG curve path coordinates (viewBox 0 0 280 110)
  const svgPath = useMemo(() => {
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const t = i / 40
      const x = 14 + t * 252
      const y = 96 - curve.fn(t) * 82
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    }
    return pts.join(' ')
  }, [curve])

  const dotRef = useRef<SVGCircleElement>(null)
  const rawTrackRef = useRef<HTMLDivElement>(null)
  const smoothTrackRef = useRef<HTMLDivElement>(null)
  const animStateRef = useRef({
    rawOffset: 0,
    smoothOffset: 0,
    targetOffset: 0,
    startOffset: 0,
    animStart: 0,
    animating: false,
    lastVelUpdate: 0,
  })

  const triggerImpulse = useCallback((direction: 1 | -1 = 1) => {
    const st = animStateRef.current
    const step = 76 * direction
    const maxOffset = 140
    const nextRaw = Math.max(-maxOffset, Math.min(maxOffset, st.rawOffset + step))
    const nextTarget = Math.max(-maxOffset, Math.min(maxOffset, st.targetOffset + step))

    // Reset smoothly to top if user hits the end so they can keep clicking endlessly
    if (Math.abs(nextTarget) >= maxOffset && Math.sign(nextTarget) === Math.sign(direction)) {
      st.rawOffset = 0
      st.startOffset = st.smoothOffset
      st.targetOffset = 0
    } else {
      st.rawOffset = nextRaw
      st.startOffset = st.smoothOffset
      st.targetOffset = nextTarget
    }

    st.animStart = performance.now()
    st.animating = true
    setPulseCount((c) => c + 1)
  }, [])

  const resetLab = () => {
    const st = animStateRef.current
    st.rawOffset = 0
    st.smoothOffset = 0
    st.targetOffset = 0
    st.startOffset = 0
    st.animating = false
    if (rawTrackRef.current) rawTrackRef.current.style.transform = 'translate3d(0, 0, 0)'
    if (smoothTrackRef.current) smoothTrackRef.current.style.transform = 'translate3d(0, 0, 0)'
    if (dotRef.current) {
      dotRef.current.setAttribute('cx', '14')
      dotRef.current.setAttribute('cy', '96')
    }
    setVelocityPx(0)
  }

  useEffect(() => {
    let rafId = 0

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick)
      const st = animStateRef.current

      if (rawTrackRef.current) {
        rawTrackRef.current.style.transform = `translate3d(0, ${-st.rawOffset}px, 0)`
      }

      if (st.animating) {
        const elapsed = now - st.animStart
        const t = Math.min(1, elapsed / durationMs)
        const eased = curve.fn(t)
        const prev = st.smoothOffset
        st.smoothOffset = st.startOffset + (st.targetOffset - st.startOffset) * eased

        if (smoothTrackRef.current) {
          smoothTrackRef.current.style.transform = `translate3d(0, ${-st.smoothOffset}px, 0)`
        }

        if (dotRef.current) {
          dotRef.current.setAttribute('cx', (14 + t * 252).toFixed(1))
          dotRef.current.setAttribute('cy', (96 - eased * 82).toFixed(1))
        }

        if (now - st.lastVelUpdate > 60) {
          st.lastVelUpdate = now
          setVelocityPx(Math.round(Math.abs(st.smoothOffset - prev) * 60))
        }

        if (t >= 1) {
          st.animating = false
          setVelocityPx(0)
        }
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [curve, durationMs])

  return (
    <section id="laboratorio" className="scroll-mt-24 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-20 sm:py-28 2xl:py-32 3xl:py-40 4xl:py-48 w-full">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <div className="text-center mb-12 sm:mb-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400 mb-3">
            Laboratório Interativo
          </p>
          <h2 className="text-[clamp(1.85rem,4.5vw,3rem)] font-bold tracking-tight text-stone-900">
            Experimente a física da rolagem em tempo real
          </h2>
          <p className="mt-4 text-base sm:text-lg text-stone-600 max-w-2xl mx-auto">
            Alterne entre as curvas do motor, ajuste o tempo de desaceleração ou gire a roda do mouse sobre o painel abaixo para comparar a resposta na hora.
          </p>
        </div>

        <ErgonomicCard className="rounded-[32px] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Controles Ergonômicos */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-400 block mb-3">
                  1. Curva de Desaceleração
                </span>
                <div className="flex flex-wrap gap-2">
                  {CURVES.map((c) => {
                    const active = c.id === curveId
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCurveId(c.id)
                          triggerImpulse(1)
                        }}
                        className={`rounded-full px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium transition-all duration-200 ${
                          active
                            ? 'bg-stone-900 text-[#FAF8F4] shadow-sm'
                            : 'bg-[#F3EFE8] text-stone-700 hover:bg-stone-200/80'
                        }`}
                      >
                        {c.label}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-2.5 text-xs text-stone-500">{curve.note}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-stone-600 mb-2">
                  <span className="uppercase tracking-[0.14em] text-stone-400 font-semibold text-[11px]">
                    2. Tempo de Animação
                  </span>
                  <span className="font-mono tabular-nums text-stone-900 font-semibold">{durationMs} ms</span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={600}
                  step={20}
                  value={durationMs}
                  onChange={(e) => setDurationMs(Number(e.target.value))}
                  aria-label="Tempo de animação em milissegundos"
                  className="w-full min-h-[44px] py-3 accent-stone-900 cursor-pointer"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => triggerImpulse(1)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-[#FAF8F4] shadow-[0_6px_18px_-6px_rgba(28,25,23,0.35)] transition-all duration-200 hover:bg-stone-800 hover:-translate-y-[1px] active:translate-y-0"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Simular Impulso</span>
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  aria-label="Reiniciar simulação"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-stone-200/90 bg-[#FAF8F4] px-4 py-3 text-xs font-medium text-stone-600 hover:text-stone-950 hover:border-stone-300 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Zerar</span>
                </button>
              </div>
            </div>

            {/* Visualizador Ao Vivo (Curva + Comparação Tátil) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Gráfico SVG da Curva */}
              <div className="rounded-[24px] bg-[#F3EFE8]/60 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-2 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
                    <Sparkles className="h-3.5 w-3.5 text-[#C8A268]" aria-hidden="true" />
                    Curva {curve.label}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-stone-500">
                    {velocityPx > 0 ? `${velocityPx} px/s` : `${pulseCount > 0 ? 'Concluído' : 'Pronto'}`}
                  </span>
                </div>
                <svg viewBox="0 0 280 110" className="w-full h-24 overflow-visible" aria-hidden="true">
                  <line x1="14" y1="96" x2="266" y2="96" stroke="#E7E2D8" strokeWidth="1" />
                  <line x1="14" y1="14" x2="14" y2="96" stroke="#E7E2D8" strokeWidth="1" />
                  <path
                    d={svgPath}
                    fill="none"
                    stroke="#C8A268"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle ref={dotRef} cx="14" cy="96" r="5" fill="#1C1917" stroke="#FAF8F4" strokeWidth="2" />
                </svg>
              </div>

              {/* Comparador Interativo com Scroll Real do Mouse */}
              <div
                data-lenis-prevent
                onWheel={(e) => {
                  e.preventDefault()
                  triggerImpulse(e.deltaY >= 0 ? 1 : -1)
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[24px] bg-[#F3EFE8]/60 p-3 cursor-ns-resize select-none"
                title="Gire a roda do mouse aqui dentro para testar"
              >
                <div className="rounded-[18px] bg-white/70 p-3.5 h-36 overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                      Windows Padrão
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-stone-300" aria-hidden="true" />
                  </div>
                  <div ref={rawTrackRef} className="space-y-1.5 font-mono text-[11px] text-stone-400 will-change-transform">
                    {PREVIEW_LINES.map((line) => (
                      <div key={line} className="truncate">{line}</div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[18px] bg-white/95 p-3.5 h-36 overflow-hidden shadow-[0_8px_24px_-12px_rgba(36,30,26,0.12)]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-900">
                      SmoothScroll 120 Hz
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C8A268]" aria-hidden="true" />
                  </div>
                  <div ref={smoothTrackRef} className="space-y-1.5 font-mono text-[11px] text-stone-700 will-change-transform">
                    {PREVIEW_LINES.map((line) => (
                      <div key={line} className="truncate">{line}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ErgonomicCard>
      </div>
    </section>
  )
}
