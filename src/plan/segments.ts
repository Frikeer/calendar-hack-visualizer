import type { Intensity, Range } from './activity'
import type { Activity } from './model'

/** A harder part of a workout named in its title, measured in km or in minutes. */
export type Effort = { intensity: Intensity; km: Range } | { intensity: Intensity; minutes: Range }

export interface WorkoutParts {
  /** Parts at a specific intensity, e.g. `20-25 minutes at LT pace`. */
  efforts: Effort[]
  /** Intensity of the remaining distance (warm-up, recovery jogs, cool-down). */
  baseIntensity: Intensity
}

const NUMBER = String.raw`(\d+(?:\.\d+)?)`
const RANGE = String.raw`${NUMBER}(?:\s*-\s*${NUMBER})?`

const LT_MINUTES = new RegExp(String.raw`${RANGE}\s*min(?:ute)?s?\s+at\s+LT\s+pace`, 'i')
const MP_KM = new RegExp(String.raw`${RANGE}\s*km\s+at\s+marathon\s+pace`, 'i')
const INTERVALS = /(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(km|m)\b/i
const RACE_KM = /(\d+(?:\.\d+)?)\s*k\s*-\s*(\d+(?:\.\d+)?)\s*k\b/i
const HILL_SPRINTS = /(\d+)\s*x\s*(\d+)\s*sec(?:ond)?s?\s+hill\s+sprints/i
const STRIDES = /(\d+)\s*x\s*\d+\s*m\s+strides/i
// A stride takes about 15 seconds at near-maximal effort, whatever its stated distance.
const STRIDE_SECONDS = 15

function toRange(match: RegExpExecArray): Range {
  const min = Number(match[1])
  return { min, max: match[2] ? Number(match[2]) : min }
}

/** Hill sprints and strides: short, near-maximal efforts counted at speed intensity. */
function sprintsAndStrides(title: string): Effort[] {
  const efforts: Effort[] = []
  const sprints = HILL_SPRINTS.exec(title)
  if (sprints) {
    const minutes = (Number(sprints[1]) * Number(sprints[2])) / 60
    efforts.push({ intensity: 'speed', minutes: { min: minutes, max: minutes } })
  }
  const strides = STRIDES.exec(title)
  if (strides) {
    const minutes = (Number(strides[1]) * STRIDE_SECONDS) / 60
    efforts.push({ intensity: 'speed', minutes: { min: minutes, max: minutes } })
  }
  return efforts
}

/**
 * Splits a workout into the efforts its title names and the intensity of the rest of its distance.
 * Quality workouts whose title can't be parsed are treated as entirely at their intensity.
 */
export function workoutParts(activity: Pick<Activity, 'title' | 'type' | 'intensity'>): WorkoutParts {
  const { title, type, intensity } = activity
  // The rest of a quality workout is easy running, unless stated otherwise.
  const parts = (efforts: Effort[], base: Intensity = 'easy'): WorkoutParts =>
    efforts.length > 0 ? { efforts, baseIntensity: base } : { efforts: [], baseIntensity: intensity }

  switch (type) {
    case 'lactate-threshold': {
      const match = LT_MINUTES.exec(title)
      return parts(match ? [{ intensity: 'threshold', minutes: toRange(match) }] : [])
    }
    case 'marathon-pace': {
      const match = MP_KM.exec(title)
      // Marathon-pace runs are long, so the rest is run at endurance pace.
      return parts(match ? [{ intensity: 'marathon-pace', km: toRange(match) }] : [], 'endurance')
    }
    case 'vo2max': {
      const match = INTERVALS.exec(title)
      if (!match) return parts([])
      const km = (Number(match[1]) * Number(match[2])) / (match[3].toLowerCase() === 'm' ? 1000 : 1)
      return parts([{ intensity: 'speed', km: { min: km, max: km } }])
    }
    case 'race': {
      // The goal marathon is run at marathon pace.
      if (/\bmarathon$/i.test(title)) return { efforts: [], baseIntensity: 'marathon-pace' }
      // `8K-15K tune-up race (total 16-21 km)`: the race itself, plus warm-up and cool-down.
      const match = RACE_KM.exec(title)
      return parts(match ? [{ intensity: 'race', km: toRange(match) }] : [])
    }
    default:
      // Easy and endurance runs keep their intensity around any hill sprints or strides.
      return { efforts: sprintsAndStrides(title), baseIntensity: intensity }
  }
}
