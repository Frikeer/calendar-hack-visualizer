import { describe, expect, it } from 'vitest'
import { classifyActivity, intensityOf, parseDistance, parseWeekPhase, sumRanges, titleWithoutDistance } from './activity'

describe('classifyActivity', () => {
  it.each([
    ['Rest or cross-train', 'rest'],
    ['Rest', 'rest'],
    ['Recovery 6-8 km', 'recovery'],
    ['Recovery + speed 6-8 km with 6 x 100 m strides', 'recovery'],
    ['Gen-aerobic 13-16 km', 'general-aerobic'],
    ['Med-long run 18-19 km', 'medium-long'],
    ['Long run 31-34 km', 'long'],
    ['LT 13-14 km with 20-25 minutes at LT pace', 'lactate-threshold'],
    ['VO₂max 13-14 km with 5 x 1 km at 5K race pace; jog 50-90% interval', 'vo2max'],
    ['Marathon-pace run 19-23 km with 13 km at marathon pace', 'marathon-pace'],
    ['Dress rehearsal 8-10 km with 3 km at marathon pace', 'marathon-pace'],
    ['8K-15K tune-up race (total 16-21 km)', 'race'],
    ['Goal Marathon', 'race'],
    ['Something new', 'other'],
  ])('%s → %s', (title, type) => {
    expect(classifyActivity(title)).toBe(type)
  })
})

describe('parseDistance', () => {
  it.each([
    ['Recovery 6-8 km', { min: 6, max: 8 }],
    ['LT 13-14 km with 20-25 minutes at LT pace', { min: 13, max: 14 }],
    ['VO₂max 13-14 km with 5 x 1 km at 5K race pace', { min: 13, max: 14 }],
    ['Marathon-pace run 27-29 km with 23 km at marathon pace', { min: 27, max: 29 }],
    ['8K-15K tune-up race (total 16-21 km)', { min: 16, max: 21 }],
    ['Easy 10 km', { min: 10, max: 10 }],
    ['Easy 7.5 km', { min: 7.5, max: 7.5 }],
    ['Rest or cross-train', { min: 0, max: 0 }],
    ['Goal Marathon', { min: 42.2, max: 42.2 }],
  ])('%s', (title, range) => {
    expect(parseDistance(title)).toEqual(range)
  })

  it('returns undefined when there is no distance', () => {
    expect(parseDistance('Something new')).toBeUndefined()
  })
})

describe('titleWithoutDistance', () => {
  it.each([
    ['Gen-aerobic 14-16 km', 'Gen-aerobic'],
    ['LT 13-14 km with 20-25 minutes at LT pace', 'LT with 20-25 minutes at LT pace'],
    ['Marathon-pace run 27-29 km with 23 km at marathon pace', 'Marathon-pace run with 23 km at marathon pace'],
    ['8K-15K tune-up race (total 16-21 km)', '8K-15K tune-up race'],
    ['Recovery + speed 6-8 km with 6 x 100 m strides', 'Recovery + speed with 6 x 100 m strides'],
    ['Rest or cross-train', 'Rest or cross-train'],
    ['Goal Marathon', 'Goal Marathon'],
  ])('%s → %s', (title, shown) => {
    expect(titleWithoutDistance(title)).toBe(shown)
  })
})

describe('sumRanges', () => {
  it('adds lower and upper bounds separately, and is zero for nothing', () => {
    expect(sumRanges([{ min: 6, max: 8 }, { min: 13, max: 16 }])).toEqual({ min: 19, max: 24 })
    expect(sumRanges([])).toEqual({ min: 0, max: 0 })
  })
})

describe('parseWeekPhase', () => {
  it('reads the phase after the distance', () => {
    expect(parseWeekPhase('Training Week 2 Distance: 49.9-57.9 km Phase: Endurance')).toBe('Endurance')
    expect(parseWeekPhase('Final Training Week! Distance: 67.9-76.0 km Phase: Race prep ')).toBe('Race prep')
    expect(parseWeekPhase('Training Week 2 Distance: 49.9-57.9 km')).toBeUndefined()
  })
})

describe('intensityOf', () => {
  it.each([
    ['recovery', 'easy'],
    ['general-aerobic', 'easy'],
    ['medium-long', 'endurance'],
    ['long', 'endurance'],
    ['marathon-pace', 'marathon-pace'],
    ['lactate-threshold', 'threshold'],
    ['vo2max', 'speed'],
    ['race', 'race'],
    ['rest', 'rest'],
  ] as const)('%s → %s', (type, intensity) => {
    expect(intensityOf(type)).toBe(intensity)
  })
})
