'use client'

import { useEffect, useRef, useState } from 'react'
import { Globe, MousePointer2, Monitor, Settings, Power } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { getTrayLabels, type Locale } from '@/lib/i18n/tray-labels'

type TrayState = 'running' | 'quitting' | 'closed'

interface TrayPreviewProps {
  locale: Locale
}

export function TrayPreview({ locale }: TrayPreviewProps) {
  const labels = getTrayLabels(locale)
  const [enabled, setEnabled] = useState(true)
  const [autostart, setAutostart] = useState(true)
  const [pulseSettings, setPulseSettings] = useState(false)
  const [state, setState] = useState<TrayState>('running')
  const quitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!pulseSettings) return
    const t = setTimeout(() => setPulseSettings(false), 300)
    return () => clearTimeout(t)
  }, [pulseSettings])

  useEffect(() => {
    return () => {
      if (quitTimerRef.current) clearTimeout(quitTimerRef.current)
    }
  }, [])

  const handleQuit = () => {
    if (state !== 'running') return
    setEnabled(false)
    setAutostart(false)
    setState('quitting')
    if (quitTimerRef.current) clearTimeout(quitTimerRef.current)
    quitTimerRef.current = setTimeout(() => {
      setState('closed')
      quitTimerRef.current = null
    }, 5000)
  }

  const handleReopen = () => {
    setState('running')
    setEnabled(true)
    setAutostart(true)
  }

  const statusOn = enabled && state === 'running'
  const dotClass =
    state === 'quitting'
      ? 'tray-status-dot-quitting'
      : statusOn
      ? 'tray-status-dot-on'
      : 'tray-status-dot-off'
  const textClass = statusOn ? 'tray-status-text-on' : 'tray-status-text-off'
  const statusText = statusOn ? labels.status_on : labels.status_off

  const isQuitting = state === 'quitting'
  const isClosed = state === 'closed'

  return (
    <div
      role="region"
      aria-label="Prévia da bandeja do sistema"
      data-testid="tray-preview-card"
      className="tray-panel-root w-full max-w-[340px] sm:max-w-[360px] mx-auto p-4 sm:p-5 rounded-2xl shadow-xl border border-border/80 bg-card text-card-foreground select-none transition-all duration-200"
    >
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dotClass} transition-colors`} />
          <span className="font-semibold text-sm">{labels.header}</span>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full bg-muted ${textClass}`}>
          {statusText}
        </span>
      </div>

      <div className="py-3 space-y-3">
        <div className="flex items-center justify-between min-h-[44px] py-1">
          <span className="text-sm font-medium">{labels.smooth_scrolling}</span>
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            disabled={isQuitting || isClosed}
            aria-label={labels.smooth_scrolling}
          />
        </div>

        <div className="flex items-center justify-between min-h-[44px] py-1">
          <span className="text-sm font-medium">{labels.start_with_windows}</span>
          <Switch
            checked={autostart}
            onCheckedChange={setAutostart}
            disabled={isQuitting || isClosed}
            aria-label={labels.start_with_windows}
          />
        </div>

        <div className="pt-2 border-t border-border/50 space-y-1">
          <button
            type="button"
            onClick={() => setPulseSettings(true)}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg hover:bg-muted transition-colors text-left min-h-[44px]"
          >
            <Settings className="h-4 w-4 text-muted-foreground" />
            <span>{labels.open_settings}</span>
          </button>

          <button
            type="button"
            onClick={handleQuit}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg text-destructive hover:bg-destructive/10 transition-colors text-left min-h-[44px]"
          >
            <Power className="h-4 w-4" />
            <span>{labels.quit}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
