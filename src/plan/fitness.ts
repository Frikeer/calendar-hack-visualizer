import { addDays } from '../dates'
import { midpoint } from './activity'
import type { Paces } from './duration'
import type { Activity, Plan } from './model'
import { activityLoad, type LoadWeights } from './trainingLoad'

// Days over which fitness and fatigue average the daily load (the usual 42 and 7).
const FITNESS_DAYS = 42
const FATIGUE_DAYS = 7

export interface FitnessDay {
  date: string
  /** Training load of the day: the midpoint of its range. */
  load: number
  /** Fitness and fatigue at the end of the day. */
  fitness: number
  fatigue: number
  /** Form that morning: the previous day's fitness minus fatigue. Positive means fresh. */
  form: number
}

/**
 * Fitness, fatigue and form for every day of the plan. Fitness and fatigue are exponentially
 * weighted averages of the daily load over 42 and 7 days. Form uses the previous day's values, so a
 * hard session doesn't lower the form shown for that same day (e.g. race day).
 *
 * Both start at the first week's average daily load, as if you had trained like that before the
 * plan; a plan opening at 50+ km a week assumes you already run about that much.
 * shortcut: assumes the weeks follow each other without gaps, as Calendar Hack's do.
 */
export function fitnessByDay(plan: Plan, paces: Paces, weights: LoadWeights): FitnessDay[] {
  const dayLoad = (activity: Activity | undefined) =>
    activity ? midpoint(activityLoad(activity, paces, weights) ?? { min: 0, max: 0 }) : 0
  const firstWeek = plan.weeks[0].days.map(dayLoad)
  let fitness = firstWeek.reduce((sum, load) => sum + load, 0) / firstWeek.length
  let fatigue = fitness
  return plan.weeks.flatMap((week) =>
    week.days.map((activity, day) => {
      const load = dayLoad(activity)
      const form = fitness - fatigue
      fitness += (load - fitness) / FITNESS_DAYS
      fatigue += (load - fatigue) / FATIGUE_DAYS
      return { date: addDays(week.start, day), load, fitness, fatigue, form }
    }),
  )
}
