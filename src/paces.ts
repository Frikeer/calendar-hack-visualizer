import type { Paces } from './plan/duration'

export const DEFAULT_PACES: Paces = {
  easy: 5 * 60 + 45,
  endurance: 5 * 60 + 15,
  'marathon-pace': 4 * 60 + 37,
  threshold: 4 * 60 + 20,
  speed: 4 * 60,
  race: 4 * 60 + 10,
}

const STORAGE_KEY = 'paces'

/** `5:30` (min:sec per km) to seconds; undefined unless it's a plausible running pace. */
export function parsePace(text: string): number | undefined {
  const match = /^\s*(\d{1,2}):([0-5]\d)\s*$/.exec(text)
  if (!match) return undefined
  const seconds = Number(match[1]) * 60 + Number(match[2])
  return seconds >= 120 && seconds <= 20 * 60 ? seconds : undefined
}

/** Paces saved in this browser, falling back to the defaults for anything missing or invalid. */
export function loadPaces(): Paces {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const paces = { ...DEFAULT_PACES }
    if (saved && typeof saved === 'object') {
      for (const key of Object.keys(paces) as (keyof Paces)[]) {
        const value = (saved as Record<string, unknown>)[key]
        if (typeof value === 'number' && value > 0) paces[key] = value
      }
    }
    return paces
  } catch {
    return { ...DEFAULT_PACES }
  }
}

export function savePaces(paces: Paces): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(paces))
  } catch {
    // Storage can be unavailable (private browsing, blocked site data); paces then last for the session.
  }
}
