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
 * Estimated duration of an activity in minutes, or undefined when its distance is unknown.
 * Efforts named in the title run at their own pace and the rest of the distance at the base pace.
 * The minimum pairs every lower bound and the maximum every upper bound.
 */
export function activityDuration(activity: Activity, paces: Paces): Range | undefined {
  const distance = activity.distanceKm
  if (!distance) return undefined
  const { efforts, baseIntensity } = workoutParts(activity)

  const duration = (bound: 'min' | 'max') => {
    let minutes = 0
    let effortKm = 0
    for (const effort of efforts) {
      const pace = paceFor(effort.intensity, paces)
      if ('km' in effort) {
        minutes += (effort.km[bound] * pace) / 60
        effortKm += effort.km[bound]
      } else {
        minutes += effort.minutes[bound]
        effortKm += (effort.minutes[bound] * 60) / pace
      }
    }
    const remainingKm = Math.max(0, distance[bound] - effortKm)
    return minutes + (remainingKm * paceFor(baseIntensity, paces)) / 60
  }

  return { min: duration('min'), max: duration('max') }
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
