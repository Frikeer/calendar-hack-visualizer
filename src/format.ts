import type { Range } from './plan/activity'
import type { Week } from './plan/model'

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

/** `5:30` for a pace in seconds per km. */
export function formatPace(secondsPerKm: number): string {
  const minutes = Math.floor(secondsPerKm / 60)
  return `${minutes}:${String(Math.round(secondsPerKm % 60)).padStart(2, '0')}`
}

function hoursMinutes(totalMinutes: number): string {
  const rounded = Math.round(totalMinutes)
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`
}

/** `1:05–1:15 h` for a range of minutes, or `1:05 h` when both ends round to the same minute. */
export function formatDuration(range: Range): string {
  const [min, max] = [hoursMinutes(range.min), hoursMinutes(range.max)]
  return min === max ? `${min} h` : `${min}–${max} h`
}

/** Id of a week's row in the calendar, which the chart's columns link to. */
export function weekAnchor(week: Week): string {
  return `week-${week.number}`
}

/** `Week 3 (Endurance)`, or `Week 3` without a phase: how a week is named in chart descriptions. */
export function weekTitle(week: Week): string {
  return week.phase ? `${week.label} (${week.phase})` : week.label
}
