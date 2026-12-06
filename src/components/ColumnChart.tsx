import { useState, type ReactNode } from 'react'
import type { Week } from '../plan/model'
import './ColumnChart.css'

// SVG coordinate space; the chart scales to its container width.
const WIDTH = 1000
const HEIGHT = 260
const MARGIN = { top: 12, right: 8, bottom: 28, left: 44 }
const GRID_STEP_KM = 20

/** Width of a column's bar in SVG units. */
export const BAR_WIDTH = 22

/** Maps km to an SVG y coordinate. */
export type YScale = (km: number) => number

interface Props {
  title: string
  legend: ReactNode
  /** Accessible description of the whole chart. */
  ariaLabel: string
  weeks: Week[]
  /** Largest value to plot; the axis rounds up to the next gridline. */
  maxKm: number
  /** Draws a week's marks centred on `cx`. */
  renderColumn: (week: Week, cx: number, y: YScale) => ReactNode
  renderTooltip: (week: Week) => ReactNode
  /** Text alternative for a week's column. */
  describe: (week: Week) => string
}

/** One column per training week on a shared km axis, with hover and keyboard tooltips. */
export function ColumnChart({ title, legend, ariaLabel, weeks, maxKm, renderColumn, renderTooltip, describe }: Props) {
  const [active, setActive] = useState<number>()

  const topKm = Math.max(GRID_STEP_KM, Math.ceil(maxKm / GRID_STEP_KM) * GRID_STEP_KM)
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const band = plotWidth / weeks.length
  const x = (i: number) => MARGIN.left + band * (i + 0.5)
  const y: YScale = (km) => MARGIN.top + plotHeight * (1 - km / topKm)
  const gridLines = Array.from({ length: topKm / GRID_STEP_KM + 1 }, (_, i) => i * GRID_STEP_KM)

  return (
    <figure className="column-chart">
      <figcaption>
        <span className="column-chart-title">{title}</span>
        <span className="chart-legend">{legend}</span>
      </figcaption>
      <div className="column-chart-plot">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={ariaLabel}>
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
              {renderColumn(week, x(i), y)}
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
        {active !== undefined && (
          <div className="chart-tooltip" style={{ left: `${(x(active) / WIDTH) * 100}%` }} role="status">
            {renderTooltip(weeks[active])}
          </div>
        )}
      </div>
    </figure>
  )
}
