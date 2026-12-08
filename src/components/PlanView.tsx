import type { CSSProperties } from 'react'
import { addDays } from '../dates'
import { formatDate, formatDuration, formatKm, formatWeekday } from '../format'
import { activityDuration, weekDuration, type Paces } from '../plan/duration'
import type { Activity, Plan, Week } from '../plan/model'
import { INTENSITIES } from './intensities'
import { DailyVolumeLine } from './DailyVolumeLine'
import './PlanView.css'

export function PlanView({ plan, paces }: { plan: Plan; paces: Paces }) {
  const firstStart = plan.weeks[0].start
  const weekdays = Array.from({ length: 7 }, (_, i) => formatWeekday(addDays(firstStart, i)))
  // Shared scale for the daily volume lines, so days compare across the whole plan.
  const maxDailyKm = Math.max(...plan.weeks.flatMap((w) => w.days.map((d) => d?.distanceKm?.max ?? 0)))

  return (
    <section>
      <Legend />
      <p className="plan-note muted">
        The line above each week shows the distance of each day on a shared scale; the shaded band is the range.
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
              <WeekRow key={week.start} week={week} maxDailyKm={maxDailyKm} paces={paces} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function WeekRow({ week, maxDailyKm, paces }: { week: Week; maxDailyKm: number; paces: Paces }) {
  return (
    <>
      <tr className="week-volume-row">
        <th scope="row" rowSpan={2} className="week-label">
          <div>{week.label}</div>
          <div className="muted">{formatDate(week.start)}</div>
        </th>
        <td colSpan={7}>
          <DailyVolumeLine week={week} maxKm={maxDailyKm} />
        </td>
        <td rowSpan={2} className="week-total">
          <div>{formatKm(week.totalKm)}</div>
          <div className="week-time">{formatDuration(weekDuration(week, paces))}</div>
          {week.plannedKm && <div className="muted">plan {formatKm(week.plannedKm)}</div>}
        </td>
      </tr>
      <tr>
        {week.days.map((activity, i) => (
          <td key={i}>
            {activity ? <ActivityCell activity={activity} paces={paces} /> : <span className="muted">{formatDate(addDays(week.start, i))}</span>}
          </td>
        ))}
      </tr>
    </>
  )
}

function ActivityCell({ activity, paces }: { activity: Activity; paces: Paces }) {
  const { label, color } = INTENSITIES[activity.intensity]
  const duration = activityDuration(activity, paces)
  return (
    <div className="activity" style={{ '--intensity-color': color } as CSSProperties} title={`${label}: ${activity.title}`}>
      <div className="activity-date muted">{formatDate(activity.date)}</div>
      <div className="activity-title">{activity.title}</div>
      {activity.distanceKm && activity.distanceKm.max > 0 && (
        <div className="activity-distance">{formatKm(activity.distanceKm)}</div>
      )}
      {duration && duration.max > 0 && <div className="activity-time">{formatDuration(duration)}</div>}
    </div>
  )
}

function Legend() {
  return (
    <ul className="legend">
      {Object.entries(INTENSITIES).map(([intensity, { label, color }]) => (
        <li key={intensity}>
          <span className="swatch" style={{ background: color }} />
          {label}
        </li>
      ))}
    </ul>
  )
}
