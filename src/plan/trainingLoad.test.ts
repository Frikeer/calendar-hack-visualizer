import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { classifyActivity, intensityOf, parseDistance } from './activity'
import { activityMinutes, type Paces } from './duration'
import { loadPlan } from './load'
import type { Activity } from './model'
import { activityLoad, weekLoad, type LoadWeights } from './trainingLoad'

const PACES: Paces = { easy: 360, endurance: 330, 'marathon-pace': 300, threshold: 270, speed: 240, race: 255 }
const WEIGHTS: LoadWeights = { easy: 1, endurance: 2, 'marathon-pace': 3, threshold: 4, speed: 5, race: 5 }

function activity(title: string): Activity {
  const type = classifyActivity(title)
  return { uid: title, date: '2027-01-25', title, type, intensity: intensityOf(type), distanceKm: parseDistance(title) }
}

describe('activityMinutes', () => {
  it('splits a workout into minutes per intensity', () => {
    // 23 km at 5:00 and 4-6 km at endurance pace (5:30).
    expect(activityMinutes(activity('Marathon-pace run 27-29 km with 23 km at marathon pace'), PACES)).toEqual({
      'marathon-pace': { min: 115, max: 115 },
      endurance: { min: 22, max: 33 },
    })
  })
})

describe('activityLoad', () => {
  it('weights minutes by intensity', () => {
    expect(activityLoad(activity('Recovery 6-8 km'), PACES, WEIGHTS)).toEqual({ min: 36, max: 48 })
    // 20 min × 4 at threshold, plus (13 - 20/4.5) km × 6 min/km × 1 easy.
    expect(activityLoad(activity('LT 13-14 km with 20-25 minutes at LT pace'), PACES, WEIGHTS)!.min).toBeCloseTo(
      80 + (13 - 20 / 4.5) * 6,
    )
  })

  it('adds hill sprints and strides at speed weight', () => {
    // 1 min of sprints + 2 min of strides at speed (×5), and the remaining distance easy (×1).
    const load = activityLoad(
      activity('Gen-aerobic + speed 13-14 km with 6 x 10 sec hill sprints + 8 X 100 m strides'),
      PACES,
      WEIGHTS,
    )!
    expect(load.min).toBeCloseTo(3 * 5 + (13 - 3 / 4) * 6)
  })

  it('gives rest no load and unknown distance no value', () => {
    expect(activityLoad(activity('Rest or cross-train'), PACES, WEIGHTS)).toEqual({ min: 0, max: 0 })
    expect(activityLoad(activity('Something new'), PACES, WEIGHTS)).toBeUndefined()
  })
})

describe('weekLoad', () => {
  it('sums the week and is higher than its plain minutes', () => {
    const [week1] = loadPlan(examplePlan).weeks
    const load = weekLoad(week1, PACES, WEIGHTS)
    const flat = weekLoad(week1, PACES, { easy: 1, endurance: 1, 'marathon-pace': 1, threshold: 1, speed: 1, race: 1 })
    expect(load.min).toBeGreaterThan(flat.min)
    expect(load.min).toBeLessThan(load.max)
  })
})
