import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import type { Paces } from './duration'
import { loadPlan } from './load'
import { midpoint } from './activity'
import { volumeByIntensity } from './volume'

// Threshold at 4:00/km so 20-25 minutes at LT pace is exactly 5-6.25 km.
const PACES: Paces = { easy: 360, endurance: 330, 'marathon-pace': 300, threshold: 240, speed: 240, race: 255 }

describe('volumeByIntensity', () => {
  const { weeks } = loadPlan(examplePlan)

  it('counts only the timed LT block as threshold, and the rest of the LT run as easy', () => {
    // Week 1: LT 13-14 km with 20-25 min at LT pace, gen-aerobic 13-16, recovery 6-8, med-long 18-19, rest days.
    expect(volumeByIntensity(weeks[0], PACES)).toEqual({
      threshold: { min: 5, max: 6.25 },
      easy: { min: 19 + (13 - 5), max: 24 + (14 - 6.25) },
      endurance: { min: 18, max: 19 },
    })
  })

  it('still adds up to the week total', () => {
    for (const week of weeks) {
      const ranges = Object.values(volumeByIntensity(week, PACES))
      expect(ranges.reduce((sum, r) => sum + r.min, 0)).toBeCloseTo(week.totalKm.min)
      expect(ranges.reduce((sum, r) => sum + r.max, 0)).toBeCloseTo(week.totalKm.max)
    }
  })
})

describe('midpoint', () => {
  it('averages a range', () => {
    expect(midpoint({ min: 13, max: 16 })).toBe(14.5)
  })
})
