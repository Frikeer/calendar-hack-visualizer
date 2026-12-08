import { useId } from 'react'
import { formatDate, formatDuration, formatKm } from '../format'
import type { Range } from '../plan/activity'
import { weekDuration, type Paces } from '../plan/duration'
import type { Plan, Week } from '../plan/model'
import { phaseGroups } from '../plan/phases'
import { weekLoad, type LoadWeights } from '../plan/trainingLoad'
import { midpoint } from '../plan/volume'
import { ColumnChart, type YScale } from './ColumnChart'
import './WeeklyVolumeChart.css'

// Share of each week's band taken by its column.
const COLUMN_SHARE = 0.55

/** The planned distance when Calendar Hack gives one, otherwise the sum of the daily workouts. */
function weekDistance(week: Week): Range {
  return week.plannedKm ?? week.totalKm
}

function formatLoad(range: Range): string {
  const [min, max] = [Math.round(range.min), Math.round(range.max)]
  return min === max ? `${min}` : `${min}–${max}`
}

interface Props {
  plan: Plan
  paces: Paces
  weights: LoadWeights
}

/**
 * Weekly training load as columns (solid to the low end, lighter to the high end, faint track above),
 * with weekly distance as a line on its own axis, drawn like Strava's distance graph: the line and
 * markers over the columns, its fading area behind them.
 */
export function WeeklyVolumeChart({ plan, paces, weights }: Props) {
  const { weeks } = plan
  const gradientId = useId()
  const loads = weeks.map((week) => weekLoad(week, paces, weights))
  const distances = weeks.map((week) => midpoint(weekDistance(week)))

  return (
    <ColumnChart
      title="Weekly load and distance"
      variant="track"
      legend={
        <>
          <span>
            <span className="key key-min" /> Load, low end
          </span>
          <span>
            <span className="key key-range" /> Up to high end
          </span>
          <span>
            <span className="key key-distance" /> Distance
          </span>
        </>
      }
      ariaLabel="Weekly training load as columns and planned weekly distance as a line"
      weeks={weeks}
      maxValue={Math.max(...loads.map((load) => load.max))}
      groups={phaseGroups(weeks)}
      secondaryAxis={{ maxValue: Math.max(...distances), formatTick: (km) => `${km}KM` }}
      renderColumn={(week, cx, y, { top, band }) => {
        const width = band * COLUMN_SHARE
        const left = cx - width / 2
        const { min, max } = loads[week.number - 1]
        return (
          <>
            <rect className="volume-track" x={left} y={y(top)} width={width} height={y(0) - y(top)} />
            <rect className="volume-range" x={left} y={y(max)} width={width} height={y(min) - y(max)} />
            <rect className="volume-min" x={left} y={y(min)} width={width} height={y(0) - y(min)} />
          </>
        )
      }}
      renderUnderlay={(xs, y) => <DistanceArea xs={xs} values={distances} y={y} gradientId={gradientId} />}
      renderOverlay={(xs, y, active) => <DistanceLine xs={xs} values={distances} y={y} active={active} />}
      renderTooltip={(week) => (
        <>
          <div className="muted">
            {week.label} · {formatDate(week.start)}
            {week.phase && ` · ${week.phase}`}
          </div>
          <div>
            <strong>{formatLoad(loads[week.number - 1])}</strong> <span className="muted">load</span>
          </div>
          <div>
            <strong>{formatKm(weekDistance(week))}</strong>{' '}
            <span className="muted">{week.plannedKm ? 'planned' : 'sum of workouts'}</span>
          </div>
          <div>
            <strong>{formatDuration(weekDuration(week, paces))}</strong> <span className="muted">estimated time</span>
          </div>
        </>
      )}
      describe={(week) =>
        `${week.label}${week.phase ? ` (${week.phase})` : ''}: load ${formatLoad(loads[week.number - 1])}, distance ${formatKm(weekDistance(week))}`
      }
    />
  )
}

interface SeriesProps {
  xs: number[]
  values: number[]
  y: YScale
}

/** The fading orange area under the distance line, drawn behind the load columns. */
function DistanceArea({ xs, values, y, gradientId }: SeriesProps & { gradientId: string }) {
  const points = xs.map((x, i) => `${x},${y(values[i])}`)
  return (
    <g className="distance-line">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" className="distance-area-top" />
          <stop offset="100%" className="distance-area-bottom" />
        </linearGradient>
      </defs>
      <path d={`M${xs[0]},${y(0)} L${points.join(' L')} L${xs.at(-1)},${y(0)} Z`} fill={`url(#${gradientId})`} />
    </g>
  )
}

/** Strava-style distance line: an orange line with white-centred markers. */
function DistanceLine({ xs, values, y, active }: SeriesProps & { active: number | undefined }) {
  return (
    <g className="distance-line">
      <polyline className="distance-stroke" points={xs.map((x, i) => `${x},${y(values[i])}`).join(' ')} />
      {xs.map((x, i) => (
        <circle
          key={i}
          className={i === active ? 'distance-marker active' : 'distance-marker'}
          cx={x}
          cy={y(values[i])}
          r={i === active ? 6 : 4.5}
        />
      ))}
    </g>
  )
}
