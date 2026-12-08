import type { Paces } from './plan/duration'
import type { LoadWeights } from './plan/trainingLoad'

export const DEFAULT_PACES: Paces = {
  easy: 5 * 60 + 45,
  endurance: 5 * 60 + 15,
  'marathon-pace': 4 * 60 + 37,
  threshold: 4 * 60 + 20,
  speed: 4 * 60,
  race: 4 * 60 + 10,
}

export const DEFAULT_LOAD_WEIGHTS: LoadWeights = {
  easy: 1,
  endurance: 2,
  'marathon-pace': 3,
  threshold: 4,
  speed: 5,
  race: 5,
}

/** `5:30` (min:sec per km) to seconds; undefined unless it's a plausible running pace. */
export function parsePace(text: string): number | undefined {
  const match = /^\s*(\d{1,2}):([0-5]\d)\s*$/.exec(text)
  if (!match) return undefined
  const seconds = Number(match[1]) * 60 + Number(match[2])
  return seconds >= 120 && seconds <= 20 * 60 ? seconds : undefined
}

/** A load weight such as `4` or `2.5`; undefined unless it's a number from 0 to 20. */
export function parseWeight(text: string): number | undefined {
  if (!/^\s*\d+(\.\d+)?\s*$/.test(text)) return undefined
  const weight = Number(text)
  return weight <= 20 ? weight : undefined
}

/** A record saved in this browser, falling back to `defaults` for anything missing or invalid. */
function loadRecord<T extends Record<string, number>>(key: string, defaults: T, isValid: (value: number) => boolean): T {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '{}')
    const record = { ...defaults }
    if (saved && typeof saved === 'object') {
      for (const field of Object.keys(record) as (keyof T)[]) {
        const value = (saved as Record<string, unknown>)[field as string]
        if (typeof value === 'number' && isValid(value)) record[field] = value as T[keyof T]
      }
    }
    return record
  } catch {
    return { ...defaults }
  }
}

function saveRecord(key: string, record: Record<string, number>): void {
  try {
    localStorage.setItem(key, JSON.stringify(record))
  } catch {
    // Storage can be unavailable (private browsing, blocked site data); settings then last for the session.
  }
}

export const loadPaces = () => loadRecord('paces', DEFAULT_PACES, (seconds) => seconds > 0)
export const savePaces = (paces: Paces) => saveRecord('paces', paces)

export const loadLoadWeights = () => loadRecord('loadWeights', DEFAULT_LOAD_WEIGHTS, (weight) => weight >= 0)
export const saveLoadWeights = (weights: LoadWeights) => saveRecord('loadWeights', weights)

/** Which chart is shown at the top of the page. */
export type ChartView = 'load' | 'intensity'

export function loadChartView(): ChartView {
  try {
    return localStorage.getItem('chartView') === 'intensity' ? 'intensity' : 'load'
  } catch {
    return 'load'
  }
}

export function saveChartView(view: ChartView): void {
  try {
    localStorage.setItem('chartView', view)
  } catch {
    // Storage unavailable; the choice then lasts for the session.
  }
}
