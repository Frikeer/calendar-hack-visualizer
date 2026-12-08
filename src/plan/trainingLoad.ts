import { sumRanges, type Intensity, type Range } from './activity'
import { activityMinutes, type PacedIntensity, type Paces } from './duration'
import type { Activity, Week } from './model'

/** Load per minute at each intensity (Edwards-style zone weights). */
export type LoadWeights = Record<PacedIntensity, number>

function weightFor(intensity: Intensity, weights: LoadWeights): number {
  if (intensity === 'rest') return 0
  return intensity === 'other' ? weights.easy : weights[intensity]
}

/**
 * Training load of an activity: minutes at each intensity times that intensity's weight,
 * a TRIMP-style score that needs no heart-rate data. Undefined when the distance is unknown.
 */
export function activityLoad(activity: Activity, paces: Paces, weights: LoadWeights): Range | undefined {
  const minutes = activityMinutes(activity, paces)
  if (!minutes) return undefined
  return sumRanges(
    (Object.entries(minutes) as [Intensity, Range][]).map(([intensity, { min, max }]) => {
      const weight = weightFor(intensity, weights)
      return { min: min * weight, max: max * weight }
    }),
  )
}

/** Total training load of a week. */
export function weekLoad(week: Week, paces: Paces, weights: LoadWeights): Range {
  return sumRanges(week.days.flatMap((activity) => (activity && activityLoad(activity, paces, weights)) ?? []))
}
