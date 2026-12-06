import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from './load'
import { midpoint, volumeByType } from './volume'

describe('volumeByType', () => {
  const { weeks } = loadPlan(examplePlan)

  it('sums distance per activity type', () => {
    expect(volumeByType(weeks[1])).toEqual({
      'lactate-threshold': { min: 13, max: 14 },
      'general-aerobic': { min: 13, max: 16 },
      recovery: { min: 6, max: 8 },
      'medium-long': { min: 18, max: 19 },
    })
  })

  it('adds up to the week total', () => {
    for (const week of weeks) {
      const ranges = Object.values(volumeByType(week))
      expect(ranges.reduce((sum, r) => sum + r.min, 0)).toBeCloseTo(week.totalKm.min)
      expect(ranges.reduce((sum, r) => sum + r.max, 0)).toBeCloseTo(week.totalKm.max)
    }
  })

  it('leaves out rest days', () => {
    expect(volumeByType(weeks[0])).toEqual({})
  })
})

describe('midpoint', () => {
  it('averages a range', () => {
    expect(midpoint({ min: 13, max: 16 })).toBe(14.5)
  })
})
