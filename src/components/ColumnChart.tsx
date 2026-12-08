import { useState, type ReactNode } from 'react'
import type { Week } from '../plan/model'
import './ColumnChart.css'

// SVG coordinate space; the chart scales to its container width.
const WIDTH = 1000
const HEIGHT = 260

/**
 * `grid`: horizontal gridlines with plain numeric labels.
 * `track`: no gridlines, a single vertical axis line, bold `50KM` / `W1` labels, and wider
 * columns drawn over a faint track that runs to the top of the axis.
 */
export type ChartVariant = 'grid' | 'track'

const LAYOUT: Record<ChartVariant, { margin: { top: number; right: number; bottom: number; left: number }; stepKm: number }> = {
  grid: { margin: { top: 12, right: 8, bottom: 28, left: 44 }, stepKm: 20 },
  track: { margin: { top: 12, right: 8, bottom: 34, left: 76 }, stepKm: 50 },
}

/** Width of a column's bar in SVG units. */
export const BAR_WIDTH = 22

/** Maps km to an SVG y coordinate. */
export type YScale = (km: number) => number

/** Extra layout details passed to `renderColumn`. */
export interface ColumnLayout {
  /** Top of the axis in km. */
  topKm: number
  /** Width available to each week. */
  band: number
}

interface Props {
  title: string
  legend: ReactNode
  /** Accessible description of the whole chart. */
  ariaLabel: string
  weeks: Week[]
  /** Largest value to plot; the axis rounds up to the next tick. */
  maxKm: number
  variant?: ChartVariant
  /** Draws a week's marks centred on `cx`. */
  renderColumn: (week: Week, cx: number, y: YScale, layout: ColumnLayout) => ReactNode
  renderTooltip: (week: Week) => ReactNode
  /** Text alternative for a week's column. */
  describe: (week: Week) => string
}

/** One column per training week on a shared km axis, with hover and keyboard tooltips. */
export function ColumnChart({
  title,
  legend,
  ariaLabel,
  weeks,
  maxKm,
  variant = 'grid',
  renderColumn,
  renderTooltip,
  describe,
}: Props) {
  const [active, setActive] = useState<number>()

  const { margin, stepKm } = LAYOUT[variant]
  const isTrack = variant === 'track'
  const topKm = Math.max(stepKm, Math.ceil(maxKm / stepKm) * stepKm)
  const plotWidth = WIDTH - margin.left - margin.right
  const plotHeight = HEIGHT - margin.top - margin.bottom
  const band = plotWidth / weeks.length
  const x = (i: number) => margin.left + band * (i + 0.5)
  const y: YScale = (km) => margin.top + plotHeight * (1 - km / topKm)
  const ticks = Array.from({ length: topKm / stepKm + 1 }, (_, i) => i * stepKm)

  return (
    <figure className={`column-chart ${variant}`}>
      <figcaption>
        <span className="column-chart-title">{title}</span>
        <span className="chart-legend">{legend}</span>
      </figcaption>
      <div className="column-chart-plot">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={ariaLabel}>
          {ticks.map((km) => (
            <g key={km}>
              {!isTrack && <line className="grid" x1={margin.left} x2={WIDTH - margin.right} y1={y(km)} y2={y(km)} />}
              <text
                className="axis-label"
                x={margin.left - (isTrack ? 16 : 8)}
                y={y(km)}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {isTrack ? `${km}KM` : km}
              </text>
            </g>
          ))}
          {isTrack ? (
            <line className="axis" x1={margin.left - 6} x2={margin.left - 6} y1={y(topKm)} y2={y(0)} />
          ) : (
            <text className="axis-label" x={margin.left - 8} y={HEIGHT - 6} textAnchor="end">
              km
            </text>
          )}
          {weeks.map((week, i) => (
            <g key={week.start} className={i === active ? 'week active' : 'week'}>
              {renderColumn(week, x(i), y, { topKm, band })}
              <text className="axis-label" x={x(i)} y={HEIGHT - 8} textAnchor="middle">
                {isTrack ? `W${week.number}` : week.number}
              </text>
              <rect
                className="hit"
                x={x(i) - band / 2}
                y={margin.top}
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
