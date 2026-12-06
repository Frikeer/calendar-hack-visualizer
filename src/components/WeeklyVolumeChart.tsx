import { formatDate, formatKm } from '../format'
import type { Range } from '../plan/activity'
import type { Plan, Week } from '../plan/model'
import { BAR_WIDTH, ColumnChart, type YScale } from './ColumnChart'
import './WeeklyVolumeChart.css'

const CAP_WIDTH = 10

export function WeeklyVolumeChart({ plan }: { plan: Plan }) {
  const { weeks } = plan
  const maxKm = Math.max(...weeks.map((w) => Math.max(w.totalKm.max, w.plannedKm?.max ?? 0)))

  return (
    <ColumnChart
      title="Weekly volume"
      legend={
        <>
          <span>
            <span className="key key-planned" /> Planned range
          </span>
          <span>
            <span className="key key-summed" /> Sum of daily workouts
          </span>
        </>
      }
      ariaLabel="Weekly volume in km per training week"
      weeks={weeks}
      maxKm={maxKm}
      renderColumn={(week, cx, y) => (
        <>
          {week.plannedKm && <RangeBar range={week.plannedKm} cx={cx} y={y} />}
          <SummedRange range={week.totalKm} cx={cx} y={y} />
        </>
      )}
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

function RangeBar({ range, cx, y }: { range: Range; cx: number; y: YScale }) {
  const top = y(range.max)
  return <rect className="planned" x={cx - BAR_WIDTH / 2} y={top} width={BAR_WIDTH} height={Math.max(y(range.min) - top, 2)} rx={4} />
}

function SummedRange({ range, cx, y }: { range: Range; cx: number; y: YScale }) {
  const [top, bottom] = [y(range.max), y(range.min)]
  return (
    <g className="summed">
      <line x1={cx} x2={cx} y1={top} y2={bottom} />
      <line x1={cx - CAP_WIDTH / 2} x2={cx + CAP_WIDTH / 2} y1={top} y2={top} />
      <line x1={cx - CAP_WIDTH / 2} x2={cx + CAP_WIDTH / 2} y1={bottom} y2={bottom} />
    </g>
  )
}

function describe(week: Week): string {
  const planned = week.plannedKm ? `, planned ${formatKm(week.plannedKm)}` : ''
  return `${week.label}${planned}, sum of workouts ${formatKm(week.totalKm)}`
}
