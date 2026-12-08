import { addDays, daysBetween } from '../dates'
import type { RawEvent } from '../ics/parse'
import {
  classifyActivity,
  intensityOf,
  parseDistance,
  parseWeekDistance,
  parseWeekPhase,
  type ActivityType,
  type Intensity,
  type Range,
} from './activity'

export interface Activity {
  uid: string
  date: string
  title: string
  type: ActivityType
  intensity: Intensity
  /** Undefined when the title has no recognisable distance. */
  distanceKm?: Range
}

export interface Week {
  /** 1-based position in the plan. */
  number: number
  /** `Week N` by position; Calendar Hack's own week numbers are ignored, since a plan may not start at its week 1. */
  label: string
  /** First day of the week (ISO date). */
  start: string
  /** The 7 days from `start`; undefined where the plan has no activity. */
  days: (Activity | undefined)[]
  /** Weekly volume stated by Calendar Hack, if any. */
  plannedKm?: Range
  /** Training phase, e.g. `Endurance`, when the week title names one. */
  phase?: string
  /** Sum of the daily distances. */
  totalKm: Range
}

export interface Plan {
  weeks: Week[]
}

const DAYS_PER_WEEK = 7

/**
 * Groups Calendar Hack events into weeks: 7-day events are weeks, 1-day events are
 * the daily activities placed in the week that contains them.
 */
export function buildPlan(events: RawEvent[]): Plan {
  const weekEvents: RawEvent[] = []
  const dayEvents: RawEvent[] = []
  for (const event of events) {
    const span = daysBetween(event.start, event.end)
    if (span === DAYS_PER_WEEK) weekEvents.push(event)
    else if (span === 1) dayEvents.push(event)
    else throw new Error(`Unexpected ${span}-day event "${event.summary}" on ${event.start}`)
  }
  if (weekEvents.length === 0) throw new Error('No training weeks found')

  weekEvents.sort((a, b) => a.start.localeCompare(b.start))
  const weeks: Week[] = weekEvents.map((event, i) => ({
    number: i + 1,
    label: `Week ${i + 1}`,
    start: event.start,
    days: Array<Activity | undefined>(DAYS_PER_WEEK).fill(undefined),
    plannedKm: parseWeekDistance(event.summary),
    phase: parseWeekPhase(event.summary),
    totalKm: { min: 0, max: 0 },
  }))

  for (const event of dayEvents) {
    const week = weeks.find((w) => event.start >= w.start && event.start < addDays(w.start, DAYS_PER_WEEK))
    if (!week) throw new Error(`Activity "${event.summary}" on ${event.start} is outside every training week`)
    const day = daysBetween(week.start, event.start)
    if (week.days[day]) throw new Error(`More than one activity on ${event.start}`)
    const type = classifyActivity(event.summary)
    const activity: Activity = {
      uid: event.uid,
      date: event.start,
      title: event.summary,
      type,
      intensity: intensityOf(type),
      distanceKm: parseDistance(event.summary),
    }
    week.days[day] = activity
    week.totalKm.min += activity.distanceKm?.min ?? 0
    week.totalKm.max += activity.distanceKm?.max ?? 0
  }

  return { weeks }
}
