import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import type { RawEvent } from '../ics/parse'
import { parseIcs } from '../ics/parse'
import { buildPlan } from './model'

describe('buildPlan', () => {
  const plan = buildPlan(parseIcs(examplePlan))

  it('groups the example plan into weeks numbered by position', () => {
    expect(plan.weeks).toHaveLength(18)
    expect(plan.weeks.map((w) => w.number)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1))
    // The file's first week is Calendar Hack's "Training Week 2"; its last is "Final Training Week!".
    expect(plan.weeks[0].label).toBe('Week 1')
    expect(plan.weeks.at(-1)?.label).toBe('Week 18')
  })

  it('places every activity in a week', () => {
    const activities = plan.weeks.flatMap((w) => w.days.filter((d) => d !== undefined))
    expect(activities).toHaveLength(143 - 18)
  })

  it('reads the phase of each week', () => {
    const phases = plan.weeks.map((w) => w.phase)
    expect(phases).toEqual([
      ...Array(5).fill('Endurance'),
      'Recovery',
      ...Array(3).fill('Threshold'),
      'Recovery',
      'Threshold',
      ...Array(4).fill('Race prep'),
      ...Array(3).fill('Taper'),
    ])
  })

  it('handles a partial week', () => {
    const [week] = buildPlan([
      event('Training Week 1', '2027-01-18', '2027-01-25'),
      event('Rest or cross-train', '2027-01-24', '2027-01-25'),
    ]).weeks
    expect(week).toMatchObject({ label: 'Week 1', start: '2027-01-18', totalKm: { min: 0, max: 0 } })
    expect(week.days.slice(0, 6)).toEqual(Array(6).fill(undefined))
    expect(week.days[6]).toMatchObject({ date: '2027-01-24', type: 'rest' })
  })

  it('sums the volume of the training days, ignoring the distance in the week title', () => {
    const [week1] = plan.weeks
    // The title says 49.9-57.9 km; the days add up to 50-57 km.
    expect(week1.totalKm).toEqual({ min: 50, max: 57 })
    expect(week1).not.toHaveProperty('plannedKm')
    expect(week1.days[0]).toMatchObject({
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
