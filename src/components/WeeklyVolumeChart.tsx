import { formatDate, formatKm } from '../format'
import type { Plan, Week } from '../plan/model'
import { ColumnChart } from './ColumnChart'
import './WeeklyVolumeChart.css'

// Share of each week's band taken by its column.
const COLUMN_SHARE = 0.55

/** The planned range when Calendar Hack gives one, otherwise the sum of the daily workouts. */
function weekRange(week: Week) {
  return week.plannedKm ?? week.totalKm
}

export function WeeklyVolumeChart({ plan }: { plan: Plan }) {
  const { weeks } = plan
  const maxKm = Math.max(...weeks.map((w) => weekRange(w).max))

  return (
    <ColumnChart
      title="Weekly volume"
      variant="track"
      legend={
        <>
          <span>
            <span className="key key-min" /> Planned, low end
          </span>
          <span>
            <span className="key key-range" /> Up to high end
          </span>
        </>
      }
      ariaLabel="Planned weekly volume in km per training week"
      weeks={weeks}
      maxKm={maxKm}
      renderColumn={(week, cx, y, { topKm, band }) => {
        const width = band * COLUMN_SHARE
        const left = cx - width / 2
        const { min, max } = weekRange(week)
        return (
          <>
            <rect className="volume-track" x={left} y={y(topKm)} width={width} height={y(0) - y(topKm)} />
            <rect className="volume-range" x={left} y={y(max)} width={width} height={y(min) - y(max)} />
            <rect className="volume-min" x={left} y={y(min)} width={width} height={y(0) - y(min)} />
          </>
        )
      }}
      renderTooltip={(week) => (
        <>
          <div className="muted">
            {week.label} · {formatDate(week.start)}
          </div>
          {week.plannedKm && (
            <div>
              <strong>{formatKm(week.plannedKm)}</strong> <span className="muted">planned</span>
            </div>
          )}
          <div>
            <strong>{formatKm(week.totalKm)}</strong> <span className="muted">sum of workouts</span>
          </div>
        </>
      )}
      describe={describe}
    />
  )
}

function describe(week: Week): string {
  const planned = week.plannedKm ? `, planned ${formatKm(week.plannedKm)}` : ''
  return `${week.label}${planned}, sum of workouts ${formatKm(week.totalKm)}`
}
