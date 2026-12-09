import type { Intensity, Range } from './activity'
import { activityKm, type Paces } from './duration'
import type { Week } from './model'

/**
 * Summed distance per intensity for a week, with each workout split into its parts
 * (e.g. the km of `20 minutes at LT pace` as threshold, the rest as easy). Intensities without
 * distance are left out.
 */
export function volumeByIntensity(week: Week, paces: Paces): Partial<Record<Intensity, Range>> {
  const volume: Partial<Record<Intensity, Range>> = {}
  for (const activity of week.days) {
    const km = activity && activityKm(activity, paces)
    if (!km) continue
    for (const [intensity, range] of Object.entries(km) as [Intensity, Range][]) {
      if (range.max === 0) continue
      const total = (volume[intensity] ??= { min: 0, max: 0 })
      total.min += range.min
      total.max += range.max
    }
  }
  return volume
}

export function midpoint(range: Range): number {
  return (range.min + range.max) / 2
}
