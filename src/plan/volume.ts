import type { ActivityType, Range } from './activity'
import type { Week } from './model'

/** Summed distance per activity type for a week; types without distance are left out. */
export function volumeByType(week: Week): Partial<Record<ActivityType, Range>> {
  const volume: Partial<Record<ActivityType, Range>> = {}
  for (const activity of week.days) {
    if (!activity?.distanceKm || activity.distanceKm.max === 0) continue
    const total = (volume[activity.type] ??= { min: 0, max: 0 })
    total.min += activity.distanceKm.min
    total.max += activity.distanceKm.max
  }
  return volume
}

export function midpoint(range: Range): number {
  return (range.min + range.max) / 2
}
