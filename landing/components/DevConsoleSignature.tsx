'use client'

/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import { useEffect } from 'react'

export function DevConsoleSignature() {
  useEffect(() => {
    // Evita execução duplicada em re-render / strict mode
    if (
      typeof window === 'undefined' ||
      (window as unknown as { __AUTHOR_SIGNATURE_PRINTED__?: boolean }).__AUTHOR_SIGNATURE_PRINTED__
    ) {
      return
    }

    try {
      ;(window as unknown as { __AUTHOR_SIGNATURE_PRINTED__?: boolean }).__AUTHOR_SIGNATURE_PRINTED__ = true

      // CAMADA 2: Fingerprint em Runtime
      if (!Object.prototype.hasOwnProperty.call(window, '__AUTHOR_FINGERPRINT__')) {
        Object.defineProperty(window, '__AUTHOR_FINGERPRINT__', {
          value: Object.freeze({
            author: 'Victor Cardoso',
            github: 'https://github.com/VictorCardosoOl',
            linkedin: 'https://linkedin.com/in/victorccunha',
            whatsapp: '+55 (11) 97744-0146',
            signatureHash: 'vc_f7d89e2a_cunyha_77440146',
            brand: 'BRASIL █ ARTE',
          }),
          writable: false,
          configurable: false,
        })
      }

      // CAMADA 1: Easter Egg no Console do Navegador (Client-side)
      const diamondBlue = [
        'font-family: monospace',
        'font-size: 11px',
        'line-height: 1.15',
        'color: #1a36b0',
        'font-weight: 900',
        'text-shadow: 0 0 1px rgba(26,54,176,0.3)',
      ].join(';')

      const circleBlack = [
        'font-family: monospace',
        'font-size: 11px',
        'line-height: 1.15',
        'background: #050505',
        'color: #050505',
        'font-weight: 900',
      ].join(';')

      const diamondTop = [
        '                                  ███████                                 ',
        '                            ███████████████████                           ',
        '                      ███████████████████████████████                     ',
      ].join('\n')

      const diamondBottom = [
        '                      ███████████████████████████████                     ',
        '                            ███████████████████                           ',
        '                                  ███████                                 ',
      ].join('\n')

      const diamondFmt = [
        `%c\n${diamondTop}`,
        '%c               █████████████████%c███████████%c█████████████████              ',
        '%c         ████████████████████%c█████████████████%c████████████████████        ',
        '%c   █████████████████████████%c███████████████████%c█████████████████████████  ',
        '%c   █████████████████████████%c███████████████████%c█████████████████████████  ',
        '%c         ████████████████████%c█████████████████%c████████████████████        ',
        '%c               █████████████████%c███████████%c█████████████████              ',
        `%c${diamondBottom}`,
      ].join('\n')

      console.log(
        diamondFmt,
        diamondBlue,
        diamondBlue, circleBlack, diamondBlue,
        diamondBlue, circleBlack, diamondBlue,
        diamondBlue, circleBlack, diamondBlue,
        diamondBlue, circleBlack, diamondBlue,
        diamondBlue, circleBlack, diamondBlue,
        diamondBlue, circleBlack, diamondBlue,
        diamondBlue
      )

      const typoTheme = [
        'font-family: monospace',
        'font-size: 11px',
        'line-height: 1.2',
        'color: #1a36b0',
        'font-weight: 900',
      ].join(';')

      const typoRows = [
        '  ██████╗ ██████╗  █████╗ ███████╗██╗██╗       ████    █████╗ ██████╗ ████████╗███████╗',
        '  ██╔══██╗██╔══██╗██╔══██╗██╔════╝██║██║       ████   ██╔══██╗██╔══██╗╚══██╔══╝██╔════╝',
        '  ██████╔╝██████╔╝███████║███████╗██║██║       ████   ███████║██████╔╝   ██║   █████╗  ',
        '  ██╔══██╗██╔══██╗██╔══██║╚════██║██║██║       ████   ██╔══██║██╔══██╗   ██║   ██╔══╝  ',
        '  ██████╔╝██║  ██║██║  ██║███████║██║███████╗  ████   ██║  ██║██║  ██║   ██║   ███████╗',
        '  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝╚══════╝  ████   ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ╚══════╝',
      ]

      console.log(`%c${typoRows.join('\n')}\n`, typoTheme)

      // Painel Técnico do Desenvolvedor
      const headerStyle = [
        'background: #050505',
        'color: #ffffff',
        'padding: 8px 16px',
        'font-size: 13px',
        'font-weight: bold',
        'border-left: 4px solid #1a36b0',
        'border-radius: 4px',
        'font-family: system-ui, sans-serif',
      ].join(';')

      const quoteStyle = [
        'font-style: italic',
        'color: #64748b',
        'font-size: 11px',
        'margin: 6px 0',
        'font-family: system-ui, sans-serif',
      ].join(';')

      const badgeLabelStyle = [
        'background: #1e293b',
        'color: #94a3b8',
        'padding: 2px 6px',
        'font-weight: bold',
        'font-size: 10px',
        'border-radius: 3px 0 0 3px',
        'font-family: monospace',
      ].join(';')

      const badgeValueStyle = (color = '#38bdf8') =>
        [
          'background: #0f172a',
          `color: ${color}`,
          'padding: 2px 8px',
          'font-size: 10px',
          'border-radius: 0 3px 3px 0',
          'border-left: 1px solid #334155',
          'font-family: monospace',
        ].join(';')

      console.log('%c👁️ BRASIL █ ARTE ── ARQUITETURA & CÓDIGO', headerStyle)
      console.log('%c"Da agulha à tela, do pixel à arquitetura."', quoteStyle)
      console.log('%c AUTOR    %c Victor Cardoso', badgeLabelStyle, badgeValueStyle('#f8fafc'))
      console.log('%c GITHUB   %c https://github.com/VictorCardosoOl', badgeLabelStyle, badgeValueStyle('#38bdf8'))
      console.log('%c LINKEDIN %c https://linkedin.com/in/victorccunha', badgeLabelStyle, badgeValueStyle('#60a5fa'))
      console.log('%c WHATSAPP %c +55 (11) 97744-0146', badgeLabelStyle, badgeValueStyle('#4ade80'))
      console.log(
        '%c STACK    %c Next.js 15, React 18, TypeScript, Tailwind CSS, Three.js, GSAP, Lenis, Rust/Tauri v2',
        badgeLabelStyle,
        badgeValueStyle('#facc15')
      )
      console.log('%c AUTH     %c vc_f7d89e2a_cunyha_77440146', badgeLabelStyle, badgeValueStyle('#c084fc'))
      console.log('\n')
    } catch {
      // Ignora silenciosamente se o console estiver bloqueado
    }
  }, [])

  return null
}
