'use client'

import { FadeUp } from '@/components/motion/FadeUp'
import { fetchLatestRelease, formatDownloadCount } from '@/lib/github'
import { useGitHubDownloads } from '@/lib/useGitHubDownloads'
import { useGitHubStars } from '@/lib/useGitHubStars'
import { Download, Star, Tag } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n/dict'
import { useState, useEffect, useMemo } from 'react'

interface StatsProps {
  dict: { stats?: Dictionary['stats'] }
}

function StatCard({
  icon: Icon,
  value,
  label,
  loading,
}: {
  icon: typeof Star
  value: string
  label: string
  loading?: boolean
}) {
  return (
    <div data-stat={label} className="flex flex-1 items-center justify-center gap-4 px-6 py-4 sm:py-2">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EFE8] border border-stone-200/70">
        <Icon className="h-4 w-4 text-stone-700" aria-hidden="true" />
      </span>
      <div className="text-left">
        {loading ? (
          <div className="h-8 w-20 rounded bg-stone-200/70 animate-pulse" />
        ) : (
          <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-stone-900">{value}</span>
        )}
        <span className="block text-xs sm:text-sm text-stone-500">{label}</span>
      </div>
    </div>
  )
}

export function Stats({ dict }: StatsProps) {
  const s = dict?.stats ?? {
    title: '',
    githubStars: '',
    downloads: '',
    version: '',
    fallback: { stars: '-', downloads: '-', version: '-' },
  }
  const fb = useMemo(() => s.fallback ?? { stars: '-', downloads: '-', version: '-' }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const liveStars = useGitHubStars()
  const liveDownloads = useGitHubDownloads()
  const [version, setVersion] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchLatestRelease()
      .then((rel) => {
        if (!active) return
        setVersion(rel.tag_name)
      })
      .catch(() => {
        if (!active) return
        setVersion(null)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="w-full px-4 py-12 sm:px-6 sm:py-16 lg:px-8 xl:px-10 2xl:px-14 2xl:py-24 3xl:px-20 3xl:py-28 4xl:px-24">
      <div className="mx-auto w-full max-w-cinema">
        <FadeUp>
          <div className="rounded-[28px] border border-stone-200/80 bg-white/85 backdrop-blur-md px-4 py-5 2xl:px-8 2xl:py-7 shadow-[0_10px_32px_-16px_rgba(28,25,23,0.08)] flex flex-col sm:flex-row items-stretch justify-between divide-y sm:divide-y-0 sm:divide-x divide-stone-200/80">
            <StatCard
              icon={Star}
              value={liveStars !== null ? formatDownloadCount(liveStars) : fb.stars ?? '1.2k'}
              label={s.githubStars ?? 'Estrelas no GitHub'}
              loading={liveStars === null}
            />
            <StatCard
              icon={Download}
              value={liveDownloads.value !== null ? formatDownloadCount(liveDownloads.value) : fb.downloads ?? '15k+'}
              label={s.downloads ?? 'Downloads'}
              loading={liveDownloads.loading}
            />
            <StatCard
              icon={Tag}
              value={version ?? fb.version ?? 'v1.36.0'}
              label={s.version ?? 'Versão'}
              loading={false}
            />
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
