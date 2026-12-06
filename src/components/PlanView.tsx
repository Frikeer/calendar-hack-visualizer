import type { CSSProperties } from 'react'
import { addDays } from '../dates'
import { formatDate, formatKm, formatWeekday } from '../format'
import type { Activity, Plan, Week } from '../plan/model'
import { ACTIVITY_TYPES } from './activityTypes'
import './PlanView.css'

export function PlanView({ plan }: { plan: Plan }) {
  const firstStart = plan.weeks[0].start
  const weekdays = Array.from({ length: 7 }, (_, i) => formatWeekday(addDays(firstStart, i)))
  // Shared scale for the daily volume bars, so days compare across the whole plan.
  const maxDailyKm = Math.max(...plan.weeks.flatMap((w) => w.days.map((d) => d?.distanceKm?.max ?? 0)))

  return (
    <section>
      <Legend />
      <p className="plan-note muted">
        Bars above each day show its distance on a shared scale; the lighter top is the upper end of the range.
      </p>
      <div className="plan-scroll">
        <table className="plan">
          <thead>
            <tr>
              <th>Week</th>
              {weekdays.map((day) => (
                <th key={day}>{day}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {plan.weeks.map((week) => (
              <WeekRow key={week.start} week={week} maxDailyKm={maxDailyKm} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function WeekRow({ week, maxDailyKm }: { week: Week; maxDailyKm: number }) {
  return (
    <tr>
      <th scope="row" className="week-label">
        <div>{week.label}</div>
        <div className="muted">{formatDate(week.start)}</div>
      </th>
      {week.days.map((activity, i) => (
        <td key={i}>
          <DayVolume activity={activity} maxKm={maxDailyKm} />
          {activity ? <ActivityCell activity={activity} /> : <span className="muted">{formatDate(addDays(week.start, i))}</span>}
        </td>
      ))}
      <td className="week-total">
        <div>{formatKm(week.totalKm)}</div>
        {week.plannedKm && <div className="muted">plan {formatKm(week.plannedKm)}</div>}
      </td>
    </tr>
  )
}

function ActivityCell({ activity }: { activity: Activity }) {
  const { label, color } = ACTIVITY_TYPES[activity.type]
  return (
    <div className="activity" style={{ '--type-color': color } as CSSProperties} title={`${label}: ${activity.title}`}>
      <div className="activity-date muted">{formatDate(activity.date)}</div>
      <div className="activity-title">{activity.title}</div>
      {activity.distanceKm && activity.distanceKm.max > 0 && (
        <div className="activity-distance">{formatKm(activity.distanceKm)}</div>
      )}
    </div>
  )
}

/** A small column showing a day's distance: solid up to the minimum, lighter up to the maximum. */
function DayVolume({ activity, maxKm }: { activity: Activity | undefined; maxKm: number }) {
  const range = activity?.distanceKm
  return (
    <div className="day-volume" aria-hidden="true">
      {activity && range && range.max > 0 && maxKm > 0 && (
        <div
          className="day-volume-bar"
          style={
            {
              '--type-color': ACTIVITY_TYPES[activity.type].color,
              height: `${(range.max / maxKm) * 100}%`,
              '--min-share': `${(range.min / range.max) * 100}%`,
            } as CSSProperties
          }
        />
      )}
    </div>
  )
}

function Legend() {
  return (
    <ul className="legend">
      {Object.entries(ACTIVITY_TYPES).map(([type, { label, color }]) => (
        <li key={type}>
          <span className="swatch" style={{ background: color }} />
          {label}
        </li>
      ))}
    </ul>
  )
}
