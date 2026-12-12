import { useId } from 'react'
import { formatDate, formatWeekday, weekTitle } from '../format'
import type { Paces } from '../plan/duration'
import { fitnessByDay, type FitnessDay } from '../plan/fitness'
import type { Plan } from '../plan/model'
import { phaseGroups } from '../plan/phases'
import type { LoadWeights } from '../plan/trainingLoad'
import { ColumnChart, type YScale } from './ColumnChart'
import { TooltipHeader, TooltipRow } from './Tooltip'
import './FitnessChart.css'

const DAYS_PER_WEEK = 7

function signed(value: number): string {
  const rounded = Math.round(value)
  return rounded > 0 ? `+${rounded}` : `${rounded}`
}

interface Props {
  plan: Plan
  paces: Paces
  weights: LoadWeights
}

/**
 * Fitness, fatigue and form over the plan, day by day: fitness and fatigue are slow and fast
 * averages of daily training load, form is the difference (positive means fresh).
 */
export function FitnessChart({ plan, paces, weights }: Props) {
  const { weeks } = plan
  const gradientId = useId()
  const days = fitnessByDay(plan, paces, weights)
  const endOfWeek = (weekIndex: number) => days[weekIndex * DAYS_PER_WEEK + DAYS_PER_WEEK - 1]
  // The last day with a workout: the goal race in a Calendar Hack plan.
  const lastActivityDate = weeks.flatMap((w) => w.days).findLast((d) => d && d.distanceKm?.max)?.date
  const raceDay = days.find((d) => d.date === lastActivityDate)

  return (
    <ColumnChart
      title="Fitness & form"
      legend={
        <>
          <span>
            <span className="key key-fitness" /> Fitness
          </span>
          <span>
            <span className="key key-fatigue" /> Fatigue
          </span>
          <span>
            <span className="key key-form" /> Form
          </span>
          {raceDay && (
            <span>
              Form on {formatDate(raceDay.date)}: <strong>{signed(raceDay.form)}</strong>
            </span>
          )}
        </>
      }
      ariaLabel="Fitness, fatigue and form per day over the plan"
      weeks={weeks}
      maxValue={Math.max(...days.map((d) => Math.max(d.fitness, d.fatigue)))}
      minValue={Math.min(0, ...days.map((d) => d.form))}
      groups={phaseGroups(weeks)}
      slotsPerWeek={DAYS_PER_WEEK}
      renderOverlay={(xs, y, active, band, slot) => (
        <FitnessLines
          days={days}
          dayX={(i) => xs[Math.floor(i / DAYS_PER_WEEK)] - band / 2 + ((i % DAYS_PER_WEEK) + 0.5) * (band / DAYS_PER_WEEK)}
          y={y}
          activeDay={active === undefined ? undefined : active * DAYS_PER_WEEK + slot}
          gradientId={gradientId}
        />
      )}
      renderTooltip={(week, slot) => {
        const day = days[(week.number - 1) * DAYS_PER_WEEK + slot]
        return (
          <>
            <TooltipHeader week={week} when={`${formatWeekday(day.date)} ${formatDate(day.date)}`} />
            <TooltipRow keyClass="key-fitness" value={Math.round(day.fitness)} label="fitness (42d)" />
            <TooltipRow keyClass="key-fatigue" value={Math.round(day.fatigue)} label="fatigue (7d)" />
            <TooltipRow keyClass="key-form" value={signed(day.form)} label="form (fitness − fatigue: + fresh, − tired)" />
          </>
        )
      }}
      describe={(week) => {
        const day = endOfWeek(week.number - 1)
        return `${weekTitle(week)}: end of week fitness ${Math.round(day.fitness)}, fatigue ${Math.round(day.fatigue)}, form ${signed(day.form)}`
      }}
    />
  )
}

interface LinesProps {
  days: FitnessDay[]
  dayX: (dayIndex: number) => number
  y: YScale
  /** Index of the hovered day, marked on each line. */
  activeDay: number | undefined
  gradientId: string
}

function FitnessLines({ days, dayX, y, activeDay, gradientId }: LinesProps) {
  const points = (value: (day: FitnessDay) => number) => days.map((d, i) => `${dayX(i)},${y(value(d))}`).join(' ')
  const formPoints = points((d) => d.form)
  return (
    <g className="fitness-lines">
      <defs>
        {/* Form shaded towards zero: orange above (fresh), fading below (tired). */}
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y(0) - 60} y2={y(0) + 60}>
          <stop offset="0%" className="form-area-fresh" />
          <stop offset="50%" className="form-area-zero" />
          <stop offset="100%" className="form-area-tired" />
        </linearGradient>
      </defs>
      <path
        className="form-area"
        d={`M${dayX(0)},${y(0)} L${formPoints.replaceAll(' ', ' L')} L${dayX(days.length - 1)},${y(0)} Z`}
        fill={`url(#${gradientId})`}
      />
      <polyline className="fatigue-line" points={points((d) => d.fatigue)} />
      <polyline className="fitness-line" points={points((d) => d.fitness)} />
      <polyline className="form-line" points={formPoints} />
      {/* On hover, mark the day the tooltip shows on each line. */}
      {activeDay !== undefined &&
        (['fitness', 'fatigue', 'form'] as const).map((series) => (
          <circle
            key={series}
            className={`marker ${series}-marker`}
            cx={dayX(activeDay)}
            cy={y(days[activeDay][series])}
            r={5}
          />
        ))}
    </g>
  )
}
