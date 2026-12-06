import type { Range } from './plan/activity'

function round(km: number): number {
  return Math.round(km * 10) / 10
}

/** `13–14 km`, or `10 km` when min and max are equal. */
export function formatKm(range: Range): string {
  const min = round(range.min)
  const max = round(range.max)
  return min === max ? `${min} km` : `${min}–${max} km`
}

/** `Jan 25` for an ISO date. */
export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

/** `Mon` for an ISO date. */
export function formatWeekday(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
}
