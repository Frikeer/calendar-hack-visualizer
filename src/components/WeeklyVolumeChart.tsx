import { useState } from 'react'
import { formatDate, formatKm } from '../format'
import type { Range } from '../plan/activity'
import type { Plan, Week } from '../plan/model'
import './WeeklyVolumeChart.css'

// SVG coordinate space; the chart scales to its container width.
const WIDTH = 1000
const HEIGHT = 260
const MARGIN = { top: 12, right: 8, bottom: 28, left: 44 }
const BAR_WIDTH = 22
const CAP_WIDTH = 10
const GRID_STEP_KM = 20

export function WeeklyVolumeChart({ plan }: { plan: Plan }) {
  const [active, setActive] = useState<number>()
  const { weeks } = plan

  const maxKm = Math.max(...weeks.map((w) => Math.max(w.totalKm.max, w.plannedKm?.max ?? 0)))
  const topKm = Math.max(GRID_STEP_KM, Math.ceil(maxKm / GRID_STEP_KM) * GRID_STEP_KM)
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const band = plotWidth / weeks.length
  const x = (i: number) => MARGIN.left + band * (i + 0.5)
  const y = (km: number) => MARGIN.top + plotHeight * (1 - km / topKm)
  const gridLines = Array.from({ length: topKm / GRID_STEP_KM + 1 }, (_, i) => i * GRID_STEP_KM)
  const activeWeek = active === undefined ? undefined : weeks[active]

  return (
    <figure className="volume-chart">
      <figcaption>
        <span className="volume-chart-title">Weekly volume</span>
        <span className="volume-chart-legend">
          <span>
            <span className="key key-planned" /> Planned range
          </span>
          <span>
            <span className="key key-summed" /> Sum of daily workouts
          </span>
        </span>
      </figcaption>
      <div className="volume-chart-plot">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label="Weekly volume in km per training week">
          {gridLines.map((km) => (
            <g key={km}>
              <line className="grid" x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(km)} y2={y(km)} />
              <text className="axis-label" x={MARGIN.left - 8} y={y(km)} textAnchor="end" dominantBaseline="middle">
                {km}
              </text>
            </g>
          ))}
          <text className="axis-label" x={MARGIN.left - 8} y={HEIGHT - 6} textAnchor="end">
            km
          </text>
          {weeks.map((week, i) => (
            <g key={week.start} className={i === active ? 'week active' : 'week'}>
              {week.plannedKm && <RangeBar range={week.plannedKm} cx={x(i)} y={y} />}
              <SummedRange range={week.totalKm} cx={x(i)} y={y} />
              <text className="axis-label" x={x(i)} y={HEIGHT - 8} textAnchor="middle">
                {week.number}
              </text>
              <rect
                className="hit"
                x={x(i) - band / 2}
                y={MARGIN.top}
                width={band}
                height={plotHeight}
                tabIndex={0}
                aria-label={describe(week)}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(undefined)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(undefined)}
              />
            </g>
          ))}
        </svg>
        {activeWeek && active !== undefined && (
          <Tooltip week={activeWeek} leftPercent={(x(active) / WIDTH) * 100} />
        )}
      </div>
    </figure>
  )
}

function RangeBar({ range, cx, y }: { range: Range; cx: number; y: (km: number) => number }) {
  const top = y(range.max)
  return <rect className="planned" x={cx - BAR_WIDTH / 2} y={top} width={BAR_WIDTH} height={Math.max(y(range.min) - top, 2)} rx={4} />
}

function SummedRange({ range, cx, y }: { range: Range; cx: number; y: (km: number) => number }) {
  const [top, bottom] = [y(range.max), y(range.min)]
  return (
    <g className="summed">
      <line x1={cx} x2={cx} y1={top} y2={bottom} />
      <line x1={cx - CAP_WIDTH / 2} x2={cx + CAP_WIDTH / 2} y1={top} y2={top} />
      <line x1={cx - CAP_WIDTH / 2} x2={cx + CAP_WIDTH / 2} y1={bottom} y2={bottom} />
    </g>
  )
}

function Tooltip({ week, leftPercent }: { week: Week; leftPercent: number }) {
  return (
    <div className="volume-tooltip" style={{ left: `${leftPercent}%` }} role="status">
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
    </div>
  )
}

function describe(week: Week): string {
  const planned = week.plannedKm ? `, planned ${formatKm(week.plannedKm)}` : ''
  return `${week.label}${planned}, sum of workouts ${formatKm(week.totalKm)}`
}
