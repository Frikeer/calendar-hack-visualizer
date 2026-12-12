import { midpoint, sumRanges, type Intensity, type Range } from './activity'
import type { Activity, Week } from './model'
import { workoutParts } from './segments'

/** Intensities with their own pace; `other` runs at easy pace and `rest` has no distance. */
export type PacedIntensity = Exclude<Intensity, 'other' | 'rest'>

/** Pace per intensity in seconds per km. */
export type Paces = Record<PacedIntensity, number>

function paceFor(intensity: Intensity, paces: Paces): number {
  return intensity === 'other' || intensity === 'rest' ? paces.easy : paces[intensity]
}

/**
 * Estimated km at each intensity for an activity, or undefined when its distance is unknown.
 * Efforts named in the title (`20-25 minutes at LT pace`, `5 x 1 km`) count at their own intensity,
 * with timed efforts converted to km at that intensity's pace; the rest of the distance is at the
 * base intensity. The minimum pairs every lower bound and the maximum every upper bound.
 */
export function activityKm(activity: Activity, paces: Paces): Partial<Record<Intensity, Range>> | undefined {
  const distance = activity.distanceKm
  if (!distance) return undefined
  const { efforts, baseIntensity } = workoutParts(activity)
  const km: Partial<Record<Intensity, Range>> = {}

  for (const bound of ['min', 'max'] as const) {
    const add = (intensity: Intensity, value: number) => {
      const range = (km[intensity] ??= { min: 0, max: 0 })
      range[bound] += value
    }
    let effortKm = 0
    for (const effort of efforts) {
      const effortDistance =
        'km' in effort ? effort.km[bound] : (effort.minutes[bound] * 60) / paceFor(effort.intensity, paces)
      add(effort.intensity, effortDistance)
      effortKm += effortDistance
    }
    add(baseIntensity, Math.max(0, distance[bound] - effortKm))
  }
  return km
}

/** Estimated minutes at each intensity for an activity: its km at each intensity, run at that pace. */
export function activityMinutes(activity: Activity, paces: Paces): Partial<Record<Intensity, Range>> | undefined {
  const km = activityKm(activity, paces)
  if (!km) return undefined
  return Object.fromEntries(
    (Object.entries(km) as [Intensity, Range][]).map(([intensity, { min, max }]) => {
      const pace = paceFor(intensity, paces)
      return [intensity, { min: (min * pace) / 60, max: (max * pace) / 60 }]
    }),
  )
}

/** Estimated duration of an activity in minutes, or undefined when its distance is unknown. */
export function activityDuration(activity: Activity, paces: Paces): Range | undefined {
  const minutes = activityMinutes(activity, paces)
  return minutes && sumRanges(Object.values(minutes))
}

/** Total estimated duration of a week in minutes. */
export function weekDuration(week: Week, paces: Paces): Range {
  return sumRanges(week.days.flatMap((activity) => (activity && activityDuration(activity, paces)) ?? []))
}

/**
 * Share of a week's estimated time spent at low intensity (easy and endurance, plus unrecognised
 * workouts, which run at easy pace), from the midpoint of each range. Undefined for a week without running.
 */
export function weekEasyShare(week: Week, paces: Paces): number | undefined {
  let easy = 0
  let total = 0
  for (const activity of week.days) {
    const minutes = activity && activityMinutes(activity, paces)
    if (!minutes) continue
    for (const [intensity, range] of Object.entries(minutes) as [Intensity, Range][]) {
      total += midpoint(range)
      if (intensity === 'easy' || intensity === 'endurance' || intensity === 'other') easy += midpoint(range)
    }
  }
  return total > 0 ? easy / total : undefined
}
