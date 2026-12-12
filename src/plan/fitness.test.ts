import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { fitnessByDay } from './fitness'
import { loadPlan } from './load'
import type { Activity, Plan } from './model'

/** A plan of `weeks` weeks with the same 60-minute easy run every day. */
function steadyPlan(weeks: number): Plan {
  const run = (date: string): Activity => ({
    date,
    title: 'Recovery 10 km',
    type: 'recovery',
    intensity: 'easy',
    distanceKm: { min: 10, max: 10 },
  })
  return {
    weeks: Array.from({ length: weeks }, (_, w) => ({
      number: w + 1,
      label: `Week ${w + 1}`,
      start: '2027-01-04',
      days: Array.from({ length: 7 }, () => run('2027-01-04')),
      totalKm: { min: 70, max: 70 },
    })),
  }
}

describe('fitnessByDay', () => {
  // 10 km at 6:00/km and weight 1 is a load of 60 a day.
  const paces = { ...DEFAULT_PACES, easy: 360 }

  it('starts at the first week daily load, so steady training keeps form at zero', () => {
    const days = fitnessByDay(steadyPlan(4), paces, DEFAULT_LOAD_WEIGHTS)
    for (const day of days) expect(day).toMatchObject({ load: 60, fitness: 60, fatigue: 60, form: 0 })
  })

  it('averages daily load over 42 days for fitness and 7 for fatigue', () => {
    const plan = steadyPlan(2)
    // A rest day in week 2: both fall towards zero, fatigue six times faster.
    plan.weeks[1].days[0] = { ...plan.weeks[1].days[0]!, title: 'Rest', type: 'rest', intensity: 'rest', distanceKm: { min: 0, max: 0 } }
    const days = fitnessByDay(plan, paces, DEFAULT_LOAD_WEIGHTS)
    expect(days[7]).toMatchObject({ load: 0, form: 0 })
    expect(days[7].fitness).toBeCloseTo(60 - 60 / 42)
    expect(days[7].fatigue).toBeCloseTo(60 - 60 / 7)
    // Form is the next morning's: yesterday's fitness minus fatigue, so the rest day freshens you.
    expect(days[8].form).toBeCloseTo(60 / 7 - 60 / 42)
  })

  it('covers every day of the example plan and leaves you fresh for the marathon', () => {
    const days = fitnessByDay(loadPlan(examplePlan), DEFAULT_PACES, DEFAULT_LOAD_WEIGHTS)
    expect(days).toHaveLength(18 * 7)
    const raceDay = days.find((d) => d.date === '2027-05-29')!
    // The taper should bring form above zero by race morning.
    expect(raceDay.form).toBeGreaterThan(0)
  })
})
