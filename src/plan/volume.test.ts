import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from './load'
import { midpoint, volumeByIntensity } from './volume'

describe('volumeByIntensity', () => {
  const { weeks } = loadPlan(examplePlan)

  it('sums distance per intensity', () => {
    // Week 2: LT 13-14, gen-aerobic 13-16, recovery 6-8, med-long 18-19.
    expect(volumeByIntensity(weeks[1])).toEqual({
      threshold: { min: 13, max: 14 },
      easy: { min: 19, max: 24 },
      endurance: { min: 18, max: 19 },
    })
  })

  it('adds up to the week total', () => {
    for (const week of weeks) {
      const ranges = Object.values(volumeByIntensity(week))
      expect(ranges.reduce((sum, r) => sum + r.min, 0)).toBeCloseTo(week.totalKm.min)
      expect(ranges.reduce((sum, r) => sum + r.max, 0)).toBeCloseTo(week.totalKm.max)
    }
  })

  it('leaves out rest days', () => {
    expect(volumeByIntensity(weeks[0])).toEqual({})
  })
})

describe('midpoint', () => {
  it('averages a range', () => {
    expect(midpoint({ min: 13, max: 16 })).toBe(14.5)
  })
})
