'use client'

import { useState } from 'react'
import { DownloadCTA } from '@/components/DownloadCTA'
import { Copy, Check, Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import type { Dictionary } from '@/lib/i18n/dict'

const WINGET_COMMAND = 'winget install SmoothScroll'

interface InstallProps {
  dict: { install?: Dictionary['install'] }
}

export function Install({ dict }: InstallProps) {
  const [copied, setCopied] = useState(false)

  const copyWinget = async () => {
    try {
      await navigator.clipboard.writeText(WINGET_COMMAND)
      setCopied(true)
      toast.success('Copiado para a área de transferência')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Erro ao copiar')
    }
  }

  const i = dict?.install ?? {
    title: 'Pronto para sentir a diferença?',
    subtitle: 'Gratuito, código aberto, sem anúncios.',
    cta: 'Baixar para Windows',
  }

  return (
    <section id="install" className="scroll-mt-24 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-[clamp(5rem,8vw,8rem)] 2xl:py-36 3xl:py-44 4xl:py-52">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B89258] mb-3">
          Instalação
        </p>
        <h2
          data-parallax="-24"
          data-scroll-velocity
          className="mb-4 max-w-3xl mx-auto text-[clamp(1.85rem,4.5vw,3rem)] font-bold tracking-tight text-stone-900 will-change-transform"
        >
          {i.title}
        </h2>
        <p className="mb-9 max-w-2xl mx-auto text-base sm:text-lg text-stone-600">
          {i.subtitle}
        </p>

        <div className="mb-8">
          <DownloadCTA
            label={i.cta ?? 'Baixar para Windows'}
            variant="brand"
            size="xl"
            className="w-full sm:w-auto"
          />
        </div>

        {/* Pílula translúcida direta para winget */}
        <div className="inline-flex max-w-full items-center gap-2 sm:gap-3 rounded-2xl sm:rounded-full bg-white/70 backdrop-blur-xl pl-4 pr-2 sm:pl-5 sm:pr-2.5 py-1.5 shadow-[0_14px_36px_-18px_rgba(36,30,26,0.12)] ring-1 ring-stone-900/[0.05]">
          <Terminal className="h-3.5 w-3.5 text-stone-500 shrink-0" aria-hidden="true" />
          <code className="font-mono text-xs sm:text-sm text-stone-800 break-all sm:break-normal min-w-0 text-left">{WINGET_COMMAND}</code>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyWinget}
            className="h-11 w-11 shrink-0 p-0 rounded-full text-stone-500 hover:text-stone-950"
            aria-label="Copiar comando winget"
          >
            {copied ? <Check className="h-4 w-4 text-[#B89258]" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </section>
  )
}
