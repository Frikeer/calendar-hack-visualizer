import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { classifyActivity, intensityOf, parseDistance } from './activity'
import { activityDuration, weekDuration, weekEasyShare, type Paces } from './duration'
import { loadPlan } from './load'
import type { Activity } from './model'

// Round numbers keep the expected values easy to check by hand.
const PACES: Paces = {
  easy: 360, // 6:00 /km
  endurance: 330, // 5:30
  'marathon-pace': 300, // 5:00
  threshold: 270, // 4:30
  speed: 240, // 4:00
  race: 255, // 4:15
}

function activity(title: string): Activity {
  const type = classifyActivity(title)
  return { date: '2027-01-25', title, type, intensity: intensityOf(type), distanceKm: parseDistance(title) }
}

describe('activityDuration', () => {
  it('runs a single-intensity workout at its pace', () => {
    expect(activityDuration(activity('Recovery 6-8 km'), PACES)).toEqual({ min: 36, max: 48 })
    expect(activityDuration(activity('Long run 30 km'), PACES)).toEqual({ min: 165, max: 165 })
  })

  it('adds threshold minutes to the remaining distance at easy pace', () => {
    // 20 min at 4:30/km covers 4.44 km; the other 8.56 km at 6:00/km take 51.33 min.
    const duration = activityDuration(activity('LT 13-14 km with 20-25 minutes at LT pace'), PACES)!
    expect(duration.min).toBeCloseTo(20 + (13 - 20 / 4.5) * 6)
    expect(duration.max).toBeCloseTo(25 + (14 - 25 / 4.5) * 6)
  })

  it('adds km at marathon pace to the remaining distance at endurance pace', () => {
    // 23 km at 5:00 plus 4-6 km at 5:30.
    expect(activityDuration(activity('Marathon-pace run 27-29 km with 23 km at marathon pace'), PACES)).toEqual({
      min: 115 + 22,
      max: 115 + 33,
    })
  })

  it('runs the goal marathon at marathon pace', () => {
    expect(activityDuration(activity('Goal Marathon'), PACES)!.min).toBeCloseTo(211)
  })

  it('counts rest as no time and unknown distance as undefined', () => {
    expect(activityDuration(activity('Rest or cross-train'), PACES)).toEqual({ min: 0, max: 0 })
    expect(activityDuration(activity('Something new'), PACES)).toBeUndefined()
  })
})

describe('weekDuration', () => {
  it('sums the week', () => {
    const [week1] = loadPlan(examplePlan).weeks
    const total = weekDuration(week1, PACES)
    const sum = week1.days.reduce((acc, d) => acc + (d ? activityDuration(d, PACES)?.min ?? 0 : 0), 0)
    expect(total.min).toBeCloseTo(sum)
    expect(total.min).toBeLessThan(total.max)
  })
})

describe('weekEasyShare', () => {
  it('is the share of time at easy and endurance intensity', () => {
    const [week1] = loadPlan(examplePlan).weeks
    const share = weekEasyShare(week1, PACES)!
    // Week 1's only quality is 20-25 minutes at LT pace out of about 4.5-5 hours.
    expect(share).toBeGreaterThan(0.9)
    expect(share).toBeLessThan(1)
  })

  it('is undefined for a week without running', () => {
    const [week1] = loadPlan(examplePlan).weeks
    expect(weekEasyShare({ ...week1, days: Array(7).fill(undefined) }, PACES)).toBeUndefined()
  })
})
