'use client'

import { useEffect, useState } from 'react'
import { readSessionCache, sumReleaseDownloads, writeSessionCache, type Release } from './github'

const REPO = 'VictorCardosoOl/ScrollSuave'
const STORAGE_KEY = 'gh-downloads-v1'
const TTL_MS = 60 * 60 * 1000

interface GitHubDownloadsState {
  value: number | null
  loading: boolean
}

export function useGitHubDownloads(): GitHubDownloadsState {
  const [state, setState] = useState<GitHubDownloadsState>({ value: null, loading: true })

  useEffect(() => {
    const cached = readSessionCache<number>(STORAGE_KEY, TTL_MS)
    if (cached !== null) {
      setState({ value: cached, loading: false })
      return
    }

    const controller = new AbortController()
    fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
      .then((releases) => {
        const value = Array.isArray(releases) ? sumReleaseDownloads(releases as Release[]) : null
        setState({ value, loading: false })
        if (value !== null) writeSessionCache(STORAGE_KEY, value)
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn('[useGitHubDownloads] Failed to fetch downloads:', err)
          }
          setState({ value: null, loading: false })
        }
      })

    return () => controller.abort()
  }, [])

  return state
}
