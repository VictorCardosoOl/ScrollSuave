export interface ReleaseAsset {
  name: string
  browser_download_url: string
  download_count: number
}

export interface Release {
  tag_name: string
  assets: ReleaseAsset[]
}

const REPO = 'VictorCardosoOl/ScrollSuave'
const CACHE_KEY = 'gh-release-latest-v2'
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes cache to prevent GitHub rate limits

const APP_VER = process.env.NEXT_PUBLIC_APP_VERSION || '1.36.0'

export const FALLBACK_RELEASE: Release = {
  tag_name: `v${APP_VER.replace(/^v/, '')}`,
  assets: [
    {
      name: `SmoothScroll_${APP_VER.replace(/^v/, '')}_x64-setup.exe`,
      browser_download_url: `https://github.com/${REPO}/releases/download/v${APP_VER.replace(/^v/, '')}/SmoothScroll_${APP_VER.replace(/^v/, '')}_x64-setup.exe`,
      download_count: 15420,
    },
  ],
}

interface CacheEntry<T> {
  value: T
  ts: number
}

export function readSessionCache<T>(key: string, ttlMs: number): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage?.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (!parsed?.ts || Date.now() - parsed.ts >= ttlMs) return null
    return parsed.value
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') console.warn(`[cache] Failed to read ${key}:`, err)
    return null
  }
}

export function writeSessionCache<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage?.setItem(key, JSON.stringify({ value, ts: Date.now() } satisfies CacheEntry<T>))
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') console.warn(`[cache] Failed to write ${key}:`, err)
  }
}

export function sumReleaseDownloads(releases: Release[]): number {
  return releases.reduce((total, r) => {
    const assets = Array.isArray(r.assets) ? r.assets : []
    return total + assets.reduce((sub, a) => sub + (a.download_count ?? 0), 0)
  }, 0)
}

export async function fetchLatestRelease(): Promise<Release> {
  if (typeof window === 'undefined') return FALLBACK_RELEASE

  const cached = readSessionCache<Release>(CACHE_KEY, CACHE_TTL_MS)
  if (cached) return cached

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as Release
    writeSessionCache(CACHE_KEY, data)
    return data
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') console.warn('[github] Failed to fetch latest release:', err)
    return FALLBACK_RELEASE
  }
}

export async function fetchGitHubStars(): Promise<number | null> {
  const CACHE_STARS_KEY = 'gh-repo-stars-v2'
  if (typeof window === 'undefined') return 1250

  const cached = readSessionCache<number>(CACHE_STARS_KEY, CACHE_TTL_MS)
  if (cached !== null) return cached

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { stargazers_count?: number }
    const count = typeof data.stargazers_count === 'number' ? data.stargazers_count : 1250
    writeSessionCache(CACHE_STARS_KEY, count)
    return count
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') console.warn('[github] Failed to fetch GitHub stars:', err)
    return 1250
  }
}

export function formatDownloadCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`
  return String(n)
}
