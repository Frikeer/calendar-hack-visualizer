import { useState, type ReactNode } from 'react'
import type { Week } from '../plan/model'
import './ColumnChart.css'
import { roundUp } from './scale'

// SVG coordinate space; the chart scales to its container width.
const WIDTH = 1000
const HEIGHT = 260

/**
 * `grid`: horizontal gridlines with plain numeric labels.
 * `track`: no gridlines, a single vertical axis line, bold labels and `W1` week labels, and wider
 * columns drawn over a faint track that runs to the top of the axis.
 */
export type ChartVariant = 'grid' | 'track'

const MARGIN: Record<ChartVariant, { top: number; right: number; bottom: number; left: number }> = {
  grid: { top: 12, right: 8, bottom: 28, left: 44 },
  track: { top: 12, right: 8, bottom: 34, left: 76 },
}
// Extra room on the right for a secondary axis's labels.
const SECONDARY_AXIS_WIDTH = 64
// Height of the strip of group labels above the plot, and the approximate width of one label character.
const GROUP_STRIP_HEIGHT = 30
const GROUP_CHAR_WIDTH = 9

/** Width of a column's bar in SVG units. */
export const BAR_WIDTH = 22

/** Maps a value to an SVG y coordinate. */
export type YScale = (value: number) => number

/** Extra layout details passed to `renderColumn`. */
export interface ColumnLayout {
  /** Top of the primary axis. */
  top: number
  /** Width available to each week. */
  band: number
}

/** A second value axis on the right, for a series overlaid on the columns. */
export interface SecondaryAxis {
  maxValue: number
  formatTick: (value: number) => string
}

/** A run of consecutive weeks labelled together above the plot, e.g. a training phase. */
export interface ColumnGroup {
  label: string
  /** Index of the first and last week in the group. */
  first: number
  last: number
}

interface Props {
  title: string
  legend: ReactNode
  /** Accessible description of the whole chart. */
  ariaLabel: string
  weeks: Week[]
  /** Largest value to plot; the axis rounds up to the next tick. */
  maxValue: number
  /** Distance between ticks; by default 20 for `grid` and a round step giving two steps for `track`. */
  tickStep?: number
  formatTick?: (value: number) => string
  variant?: ChartVariant
  secondaryAxis?: SecondaryAxis
  /** Draws a week's marks centred on `cx`. */
  renderColumn: (week: Week, cx: number, y: YScale, layout: ColumnLayout) => ReactNode
  /** Draws a series across all weeks over the columns, on the secondary scale when there is one. */
  renderOverlay?: (xs: number[], y: YScale, active: number | undefined) => ReactNode
  /** Like `renderOverlay`, but drawn behind the columns. */
  renderUnderlay?: (xs: number[], y: YScale) => ReactNode
  /** Labelled runs of weeks drawn as a strip above the plot, with every other run shaded. */
  groups?: ColumnGroup[]
  renderTooltip: (week: Week) => ReactNode
  /** Text alternative for a week's column. */
  describe: (week: Week) => string
}

/** One column per training week on a shared value axis, with hover and keyboard tooltips. */
export function ColumnChart({
  title,
  legend,
  ariaLabel,
  weeks,
  maxValue,
  tickStep,
  formatTick = String,
  variant = 'grid',
  secondaryAxis,
  renderColumn,
  renderOverlay,
  renderUnderlay,
  groups,
  renderTooltip,
  describe,
}: Props) {
  const [active, setActive] = useState<number>()

  const isTrack = variant === 'track'
  const stripHeight = groups?.length ? GROUP_STRIP_HEIGHT : 0
  const height = HEIGHT + stripHeight
  const margin = {
    ...MARGIN[variant],
    top: MARGIN[variant].top + stripHeight,
    right: MARGIN[variant].right + (secondaryAxis ? SECONDARY_AXIS_WIDTH : 0),
  }
  const step = tickStep ?? (isTrack ? roundUp(maxValue / 2) : 20)
  const steps = Math.max(1, Math.ceil(maxValue / step))
  const top = steps * step
  const ticks = Array.from({ length: steps + 1 }, (_, i) => i * step)
  // The secondary axis uses the same number of steps so both share tick positions.
  const step2 = secondaryAxis ? roundUp(secondaryAxis.maxValue / steps) : 1
  const top2 = steps * step2

  const plotWidth = WIDTH - margin.left - margin.right
  const plotHeight = height - margin.top - margin.bottom
  const band = plotWidth / weeks.length
  const x = (i: number) => margin.left + band * (i + 0.5)
  const y: YScale = (value) => margin.top + plotHeight * (1 - value / top)
  const y2: YScale = (value) => margin.top + plotHeight * (1 - value / top2)
  const xs = weeks.map((_, i) => x(i))
  const seriesY = secondaryAxis ? y2 : y

  return (
    <figure className={`column-chart ${variant}`}>
      <figcaption>
        <span className="column-chart-title">{title}</span>
        <span className="chart-legend">{legend}</span>
      </figcaption>
      <div className="column-chart-plot">
        <svg viewBox={`0 0 ${WIDTH} ${height}`} role="group" aria-label={ariaLabel}>
          {/* Every other group gets a shaded background, from its label down to the baseline. */}
          {groups?.map(
            (group, i) =>
              i % 2 === 1 && (
                <rect
                  key={group.first}
                  className="group-shade"
                  x={x(group.first) - band / 2}
                  y={MARGIN[variant].top - 12}
                  width={(group.last - group.first + 1) * band}
                  height={y(0) - MARGIN[variant].top + 12}
                  rx={6}
                />
              ),
          )}
          {groups?.map((group) => (
            <GroupLabel
              key={group.first}
              label={group.label}
              left={x(group.first) - band / 2}
              width={(group.last - group.first + 1) * band}
              y={MARGIN[variant].top - 8}
              height={stripHeight - 8}
            />
          ))}
          {ticks.map((value, i) => (
            <g key={value}>
              {!isTrack && <line className="grid" x1={margin.left} x2={WIDTH - margin.right} y1={y(value)} y2={y(value)} />}
              <text
                className="axis-label"
                x={margin.left - (isTrack ? 16 : 8)}
                y={y(value)}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {formatTick(value)}
              </text>
              {secondaryAxis && (
                <text
                  className="axis-label secondary"
                  x={WIDTH - margin.right + (isTrack ? 16 : 8)}
                  y={y(value)}
                  textAnchor="start"
                  dominantBaseline="middle"
                >
                  {secondaryAxis.formatTick(i * step2)}
                </text>
              )}
            </g>
          ))}
          {isTrack && <line className="axis" x1={margin.left - 6} x2={margin.left - 6} y1={y(top)} y2={y(0)} />}
          {isTrack && secondaryAxis && (
            <line className="axis" x1={WIDTH - margin.right + 6} x2={WIDTH - margin.right + 6} y1={y(top)} y2={y(0)} />
          )}
          {!isTrack && (
            <text className="axis-label" x={margin.left - 8} y={height - 6} textAnchor="end">
              km
            </text>
          )}
          {renderUnderlay && <g className="underlay">{renderUnderlay(xs, seriesY)}</g>}
          {weeks.map((week, i) => (
            <g key={week.start} className={i === active ? 'week active' : 'week'}>
              {renderColumn(week, x(i), y, { top, band })}
              <text className="axis-label" x={x(i)} y={height - 8} textAnchor="middle">
                {isTrack ? `W${week.number}` : week.number}
              </text>
            </g>
          ))}
          {renderOverlay && <g className="overlay">{renderOverlay(xs, seriesY, active)}</g>}
          {/* Hit areas last, so they sit above the overlay. */}
          {weeks.map((week, i) => (
            <rect
              key={week.start}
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

/** A group's band with its label, shortened to three letters when the full label doesn't fit. */
function GroupLabel({ label, left, width, y, height }: { label: string; left: number; width: number; y: number; height: number }) {
  // Keep a gap between neighbouring groups.
  const inner = width - 4
  const fits = (text: string) => text.length * GROUP_CHAR_WIDTH <= inner - 6
  const text = fits(label) ? label : fits(label.slice(0, 3)) ? label.slice(0, 3) : ''
  return (
    <g className="group">
      <title>{label}</title>
      <rect className="group-band" x={left + 2} y={y} width={inner} height={height} rx={3} />
      {text && (
        <text className="group-label" x={left + width / 2} y={y + height / 2} textAnchor="middle" dominantBaseline="central">
          {text.toUpperCase()}
        </text>
      )}
    </g>
  )
}
