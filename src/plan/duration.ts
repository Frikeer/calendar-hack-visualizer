import type { Intensity, Range } from './activity'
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
 * Estimated minutes at each intensity for an activity, or undefined when its distance is unknown.
 * Efforts named in the title run at their own pace and the rest of the distance at the base pace.
 * The minimum pairs every lower bound and the maximum every upper bound.
 */
export function activityMinutes(activity: Activity, paces: Paces): Partial<Record<Intensity, Range>> | undefined {
  const distance = activity.distanceKm
  if (!distance) return undefined
  const { efforts, baseIntensity } = workoutParts(activity)
  const minutes: Partial<Record<Intensity, Range>> = {}

  for (const bound of ['min', 'max'] as const) {
    const add = (intensity: Intensity, value: number) => {
      const range = (minutes[intensity] ??= { min: 0, max: 0 })
      range[bound] += value
    }
    let effortKm = 0
    for (const effort of efforts) {
      const pace = paceFor(effort.intensity, paces)
      if ('km' in effort) {
        add(effort.intensity, (effort.km[bound] * pace) / 60)
        effortKm += effort.km[bound]
      } else {
        add(effort.intensity, effort.minutes[bound])
        effortKm += (effort.minutes[bound] * 60) / pace
      }
    }
    const remainingKm = Math.max(0, distance[bound] - effortKm)
    add(baseIntensity, (remainingKm * paceFor(baseIntensity, paces)) / 60)
  }
  return minutes
}

/** Estimated duration of an activity in minutes, or undefined when its distance is unknown. */
export function activityDuration(activity: Activity, paces: Paces): Range | undefined {
  const minutes = activityMinutes(activity, paces)
  if (!minutes) return undefined
  const total = { min: 0, max: 0 }
  for (const range of Object.values(minutes)) {
    total.min += range.min
    total.max += range.max
  }
  return total
}

/** Total estimated duration of a week in minutes. */
export function weekDuration(week: Week, paces: Paces): Range {
  const total = { min: 0, max: 0 }
  for (const activity of week.days) {
    const duration = activity && activityDuration(activity, paces)
    if (!duration) continue
    total.min += duration.min
    total.max += duration.max
  }
  return total
}
