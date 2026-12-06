import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import type { RawEvent } from '../ics/parse'
import { parseIcs } from '../ics/parse'
import { buildPlan } from './model'

describe('buildPlan', () => {
  const plan = buildPlan(parseIcs(examplePlan))

  it('groups the example plan into weeks', () => {
    expect(plan.weeks).toHaveLength(19)
    expect(plan.weeks.map((w) => w.number)).toEqual(Array.from({ length: 19 }, (_, i) => i + 1))
    expect(plan.weeks.at(-1)?.label).toBe('Final Training Week!')
  })

  it('places every activity in a week', () => {
    const activities = plan.weeks.flatMap((w) => w.days.filter((d) => d !== undefined))
    expect(activities).toHaveLength(145 - 19)
  })

  it('handles the partial first week', () => {
    const [week1] = plan.weeks
    expect(week1).toMatchObject({ label: 'Training Week 1', start: '2027-01-18', plannedKm: undefined })
    expect(week1.days.slice(0, 6)).toEqual(Array(6).fill(undefined))
    expect(week1.days[6]).toMatchObject({ date: '2027-01-24', type: 'rest' })
  })

  it('reads planned and summed volume', () => {
    const week2 = plan.weeks[1]
    expect(week2.label).toBe('Training Week 2')
    expect(week2.plannedKm).toEqual({ min: 49.9, max: 57.9 })
    expect(week2.totalKm).toEqual({ min: 50, max: 57 })
    expect(week2.days[0]).toMatchObject({
      date: '2027-01-25',
      title: 'LT 13-14 km with 20-25 minutes at LT pace',
      type: 'lactate-threshold',
      intensity: 'threshold',
      distanceKm: { min: 13, max: 14 },
    })
  })

  it('puts the goal marathon on the last day of the plan', () => {
    const final = plan.weeks.at(-1)!
    expect(final.days[5]).toMatchObject({ date: '2027-05-29', type: 'race', distanceKm: { min: 42.2, max: 42.2 } })
    expect(final.days[6]).toBeUndefined()
  })

  it('rejects activities outside every week', () => {
    const events: RawEvent[] = [
      event('Training Week 1', '2027-01-18', '2027-01-25'),
      event('Recovery 6-8 km', '2027-01-25', '2027-01-26'),
    ]
    expect(() => buildPlan(events)).toThrow('outside every training week')
  })

  it('rejects a calendar without weeks', () => {
    expect(() => buildPlan([event('Recovery 6-8 km', '2027-01-25', '2027-01-26')])).toThrow('No training weeks')
  })
})

function event(summary: string, start: string, end: string): RawEvent {
  return { uid: summary, summary, description: summary, start, end }
}
