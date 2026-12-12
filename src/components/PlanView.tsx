import type { CSSProperties } from 'react'
import { addDays } from '../dates'
import { formatDate, formatDuration, formatKm, formatWeekday, weekAnchor } from '../format'
import { activityDuration, weekDuration, weekEasyShare, type Paces } from '../plan/duration'
import { titleWithoutDistance } from '../plan/activity'
import type { Activity, Plan, Week } from '../plan/model'
import { phaseGroups, type PhaseGroup } from '../plan/phases'
import { INTENSITIES } from './intensities'
import './PlanView.css'

export function PlanView({ plan, paces }: { plan: Plan; paces: Paces }) {
  const firstStart = plan.weeks[0].start
  const weekdays = Array.from({ length: 7 }, (_, i) => formatWeekday(addDays(firstStart, i)))

  return (
    <section>
      <div className="plan-scroll">
        <table className="plan">
          <thead>
            <tr>
              <th>Week</th>
              {weekdays.map((day) => (
                <th key={day}>{day}</th>
              ))}
            </tr>
          </thead>
          {sections(plan.weeks).map(({ group, shaded, weeks }) => (
            <tbody key={weeks[0].start} className={shaded ? 'phase-shaded' : undefined}>
              {group && <PhaseHeading group={group} />}
              {weeks.map((week) => (
                <WeekRow key={week.start} week={week} paces={paces} />
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  )
}

interface Section {
  /** The phase these weeks belong to; undefined for weeks without one. */
  group?: PhaseGroup
  /** Every other phase is shaded, matching the weekly chart. */
  shaded: boolean
  weeks: Week[]
}

/** Splits the weeks into one section per phase, plus sections for any runs of weeks without a phase. */
function sections(weeks: Week[]): Section[] {
  const groups = phaseGroups(weeks)
  const result: Section[] = []
  let i = 0
  while (i < weeks.length) {
    const index = groups.findIndex((g) => g.first === i)
    if (index >= 0) {
      const group = groups[index]
      result.push({ group, shaded: index % 2 === 1, weeks: weeks.slice(i, group.last + 1) })
      i = group.last + 1
    } else {
      let end = i + 1
      while (end < weeks.length && !groups.some((g) => g.first === end)) end++
      result.push({ shaded: false, weeks: weeks.slice(i, end) })
      i = end
    }
  }
  return result
}

function PhaseHeading({ group }: { group: PhaseGroup }) {
  const weeks = group.first === group.last ? `Week ${group.first + 1}` : `Weeks ${group.first + 1}–${group.last + 1}`
  return (
    <tr className="phase-heading">
      <th colSpan={8} scope="rowgroup">
        {group.label} <span className="muted">{weeks}</span>
      </th>
    </tr>
  )
}

function WeekRow({ week, paces }: { week: Week; paces: Paces }) {
  return (
    <tr id={weekAnchor(week)}>
      <th scope="row" className="week-label">
        <div>{week.label}</div>
        <div className="muted">{formatDate(week.start)}</div>
        <div className="week-summary">
          <div className="week-km">{formatKm(week.totalKm)}</div>
          <div className="week-time">{formatDuration(weekDuration(week, paces))}</div>
          <EasyShare week={week} paces={paces} />
        </div>
      </th>
      {week.days.map((activity, i) => (
        <td key={i}>
          {activity ? <ActivityCell activity={activity} paces={paces} /> : <span className="muted">{formatDate(addDays(week.start, i))}</span>}
        </td>
      ))}
    </tr>
  )
}

/** `82% easy`: the share of the week's time at easy and endurance intensity. */
export function EasyShare({ week, paces }: { week: Week; paces: Paces }) {
  const share = weekEasyShare(week, paces)
  return share === undefined ? null : <div className="week-easy muted">{Math.round(share * 100)}% easy</div>
}

function ActivityCell({ activity, paces }: { activity: Activity; paces: Paces }) {
  const { label, color } = INTENSITIES[activity.intensity]
  const duration = activityDuration(activity, paces)
  return (
    <div className="activity" style={{ '--intensity-color': color } as CSSProperties} title={`${label}: ${activity.title}`}>
      <div className="activity-date muted">{formatDate(activity.date)}</div>
      <div className="activity-title">{titleWithoutDistance(activity.title)}</div>
      {activity.distanceKm && activity.distanceKm.max > 0 && (
        <div className="activity-distance">{formatKm(activity.distanceKm)}</div>
      )}
      {duration && duration.max > 0 && <div className="activity-time">{formatDuration(duration)}</div>}
    </div>
  )
}
