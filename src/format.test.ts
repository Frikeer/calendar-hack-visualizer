import { describe, expect, it } from 'vitest'
import { formatDate, formatDuration, formatKm, formatPace, formatWeekday } from './format'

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

describe('formatPace', () => {
  it('formats seconds per km as min:sec', () => {
    expect(formatPace(330)).toBe('5:30')
    expect(formatPace(245)).toBe('4:05')
  })
})

describe('formatDuration', () => {
  it('formats minutes as h:mm', () => {
    expect(formatDuration({ min: 65, max: 75.4 })).toBe('1:05–1:15 h')
    expect(formatDuration({ min: 36, max: 36.2 })).toBe('0:36 h')
    expect(formatDuration({ min: 0, max: 0 })).toBe('0:00 h')
  })
})
