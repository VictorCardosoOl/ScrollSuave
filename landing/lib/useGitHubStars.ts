'use client'

import { useEffect, useState } from 'react'
import { readSessionCache, writeSessionCache } from './github'

const REPO = 'VictorCardosoOl/ScrollSuave'
const STORAGE_KEY = 'gh-stars-v4'
const TTL_MS = 60 * 60 * 1000

export function useGitHubStars(): number | null {
  const [stars, setStars] = useState<number | null>(null)

  useEffect(() => {
    const cached = readSessionCache<number>(STORAGE_KEY, TTL_MS)
    if (cached !== null) {
      setStars(cached)
      return
    }

    const controller = new AbortController()
    fetch(`https://api.github.com/repos/${REPO}`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => {
        const value = typeof d?.stargazers_count === 'number' ? d.stargazers_count : null
        if (value !== null) {
          setStars(value)
          writeSessionCache(STORAGE_KEY, value)
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && process.env.NODE_ENV !== 'production') {
          console.warn('[useGitHubStars] Failed to fetch stars:', err)
        }
      })

    return () => controller.abort()
  }, [])

  return stars
}
