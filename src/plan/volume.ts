import type { Intensity, Range } from './activity'
import type { Week } from './model'

/** Summed distance per intensity for a week; intensities without distance are left out. */
export function volumeByIntensity(week: Week): Partial<Record<Intensity, Range>> {
  const volume: Partial<Record<Intensity, Range>> = {}
  for (const activity of week.days) {
    if (!activity?.distanceKm || activity.distanceKm.max === 0) continue
    const total = (volume[activity.intensity] ??= { min: 0, max: 0 })
    total.min += activity.distanceKm.min
    total.max += activity.distanceKm.max
  }
  return volume
}

export function midpoint(range: Range): number {
  return (range.min + range.max) / 2
}
