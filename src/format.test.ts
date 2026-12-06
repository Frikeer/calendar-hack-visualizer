import { describe, expect, it } from 'vitest'
import { formatDate, formatKm, formatWeekday } from './format'

describe('formatKm', () => {
  it('formats ranges and single distances', () => {
    expect(formatKm({ min: 13, max: 14 })).toBe('13–14 km')
    expect(formatKm({ min: 42.2, max: 42.2 })).toBe('42.2 km')
  })

  it('rounds floating point sums to one decimal', () => {
    expect(formatKm({ min: 67.19999999, max: 76.20000001 })).toBe('67.2–76.2 km')
  })
})

describe('dates', () => {
  it('formats ISO dates without shifting time zones', () => {
    expect(formatDate('2027-01-25')).toBe('Jan 25')
    expect(formatWeekday('2027-01-25')).toBe('Mon')
  })
})
