import { useEffect } from 'react'

const STORAGE_PREFIX = 'gametops:active-seconds:'
const TICK_SECONDS = 15

export function getActiveSeconds(userId: string): number {
  const value = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`)
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

export function useActivityTime(userId: string | undefined): void {
  useEffect(() => {
    if (!userId) return
    const tick = () => {
      if (document.visibilityState !== 'visible') return
      const next = getActiveSeconds(userId) + TICK_SECONDS
      window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, String(next))
    }
    const timer = window.setInterval(tick, TICK_SECONDS * 1000)
    return () => window.clearInterval(timer)
  }, [userId])
}
