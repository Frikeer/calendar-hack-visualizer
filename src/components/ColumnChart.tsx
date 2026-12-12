import { useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import type { Week } from '../plan/model'
import type { PhaseGroup } from '../plan/phases'
import './ColumnChart.css'
import { weekAnchor } from '../format'
import { roundUp } from './scale'

// SVG coordinate space; the chart scales to its container width.
const WIDTH = 1000
const HEIGHT = 260

const MARGIN = { top: 12, right: 8, bottom: 34, left: 76 }
// Share of each week's band taken by its column.
const COLUMN_SHARE = 0.55
// Room on the right for a secondary axis's labels. Reserved even without one, so every chart
// places its weeks (and phases) at the same positions and switching charts doesn't shift them.
const SECONDARY_AXIS_WIDTH = 64
// Height of the strip of group labels above the plot, and the approximate width of one label character.
const GROUP_STRIP_HEIGHT = 30
const GROUP_CHAR_WIDTH = 9
// Gap in px between the cursor and the tooltip.
const TOOLTIP_GAP = 14

/** Maps a value to an SVG y coordinate. */
export type YScale = (value: number) => number

/** Where a week's column goes, passed to `renderColumn`. */
export interface ColumnLayout {
  /** Left edge and width of the column, in SVG units. */
  left: number
  width: number
}

/** A second value axis on the right, for a series overlaid on the columns. Assumes the chart starts at 0. */
export interface SecondaryAxis {
  maxValue: number
  formatTick: (value: number) => string
}

interface Props {
  title: string
  legend: ReactNode
  /** Accessible description of the whole chart. */
  ariaLabel: string
  weeks: Week[]
  /** Largest value to plot; the axis rounds up to the next tick. */
  maxValue: number
  /** Smallest value to plot, when the chart goes below zero (e.g. form); the axis rounds down to a tick. */
  minValue?: number
  formatTick?: (value: number) => string
  secondaryAxis?: SecondaryAxis
  /** Draws a week's marks in its column, over a faint track that runs the height of the axis. No columns when omitted. */
  renderColumn?: (week: Week, y: YScale, layout: ColumnLayout) => ReactNode
  /**
   * Draws a series across all weeks over the columns, on the secondary scale when there is one.
   * `xs` are the week centres and `band` each week's width, for placing daily points.
   */
  renderOverlay?: (xs: number[], y: YScale, active: number | undefined, band: number, slot: number) => ReactNode
  /** Like `renderOverlay`, but drawn behind the columns. */
  renderUnderlay?: (xs: number[], y: YScale) => ReactNode
  /** Labelled runs of weeks drawn as a strip above the plot, with every other run shaded. */
  groups?: PhaseGroup[]
  /**
   * Splits each week into this many hover positions (e.g. 7 for days). The hovered one is passed to
   * `renderTooltip` and `renderOverlay` as `slot`; keyboard focus uses the last. Default 1.
   */
  slotsPerWeek?: number
  renderTooltip: (week: Week, slot: number) => ReactNode
  /** Text alternative for a week's column. */
  describe: (week: Week) => string
}

/**
 * One column per training week on a shared value axis, with hover and keyboard tooltips.
 * The style follows `example/image.png`: no gridlines, a single vertical axis line, bold tick and
 * `W1` week labels, and wide square columns over a faint track.
 */
export function ColumnChart({
  title,
  legend,
  ariaLabel,
  weeks,
  maxValue,
  minValue = 0,
  formatTick = String,
  secondaryAxis,
  renderColumn,
  renderOverlay,
  renderUnderlay,
  groups,
  renderTooltip,
  describe,
  slotsPerWeek = 1,
}: Props) {
  const [active, setActive] = useState<number>()
  const [slot, setSlot] = useState(0)
  const plotRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  // The cursor in px within the plot; unset when a week was reached with the keyboard.
  const pointerRef = useRef<{ x: number; y: number }>(undefined)
  // The kind of pointer that started the current press, so a click's focus and a finger's tap
  // can be told apart from keyboard focus and a mouse click.
  const pressRef = useRef<string>(undefined)

  const stripHeight = groups?.length ? GROUP_STRIP_HEIGHT : 0
  const height = HEIGHT + stripHeight
  const margin = {
    ...MARGIN,
    top: MARGIN.top + stripHeight,
    right: MARGIN.right + SECONDARY_AXIS_WIDTH,
  }
  // Two round steps up to the larger of the top and bottom values, e.g. 0 / 50 / 100, or -80 / 0 / 80 / 160.
  const step = roundUp(Math.max(maxValue, -minValue) / 2)
  const bottom = Math.floor(minValue / step) * step
  const top = Math.max(bottom + step, Math.ceil(maxValue / step) * step)
  const steps = Math.round((top - bottom) / step)
  const ticks = Array.from({ length: steps + 1 }, (_, i) => bottom + i * step)
  // The secondary axis uses the same number of steps so both share tick positions.
  const step2 = secondaryAxis ? roundUp(secondaryAxis.maxValue / steps) : 1
  const top2 = steps * step2

  const plotWidth = WIDTH - margin.left - margin.right
  const plotHeight = height - margin.top - margin.bottom
  const band = plotWidth / weeks.length
  const x = (i: number) => margin.left + band * (i + 0.5)
  const y: YScale = (value) => margin.top + (plotHeight * (top - value)) / (top - bottom)
  const y2: YScale = (value) => margin.top + plotHeight * (1 - value / top2)
  const xs = weeks.map((_, i) => x(i))
  const columnWidth = band * COLUMN_SHARE
  const seriesY = secondaryAxis ? y2 : y

  /**
   * Places the tooltip to the right of the cursor, or to its left when it would run past the right
   * edge, vertically centred on the cursor and kept inside the plot. Without a cursor (keyboard
   * focus) it sits just right of the focused week, halfway up.
   */
  function placeTooltip() {
    const plot = plotRef.current
    const tooltip = tooltipRef.current
    if (!plot || !tooltip || active === undefined) return
    const width = plot.clientWidth
    const height = plot.clientHeight
    const anchor = pointerRef.current ?? { x: ((x(active) + band / 2) / WIDTH) * width, y: height / 2 }
    const right = anchor.x + TOOLTIP_GAP
    const left = right + tooltip.offsetWidth > width ? anchor.x - TOOLTIP_GAP - tooltip.offsetWidth : right
    const top = Math.min(Math.max(anchor.y - tooltip.offsetHeight / 2, 0), height - tooltip.offsetHeight)
    tooltip.style.left = `${Math.max(0, left)}px`
    tooltip.style.top = `${Math.max(0, top)}px`
  }
  // Runs after every render, so a newly shown tooltip is placed before it's painted.
  useLayoutEffect(placeTooltip)

  function trackPointer(event: PointerEvent | MouseEvent, week: number) {
    const plot = plotRef.current!
    const bounds = plot.getBoundingClientRect()
    pointerRef.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    // Which slot of the week the cursor is over, from its position across the week's band.
    const svgX = (pointerRef.current.x / plot.clientWidth) * WIDTH
    const fraction = (svgX - (x(week) - band / 2)) / band
    const hovered = Math.min(slotsPerWeek - 1, Math.max(0, Math.floor(fraction * slotsPerWeek)))
    // A new week or slot re-renders (and places the tooltip); otherwise only the tooltip moves.
    if (week === active && hovered === slot) placeTooltip()
    else {
      setActive(week)
      setSlot(hovered)
    }
  }

  return (
    <figure className="column-chart">
      <figcaption>
        <span className="column-chart-title">{title}</span>
        <span className="chart-legend">{legend}</span>
      </figcaption>
      <div className="column-chart-plot" ref={plotRef}>
        <svg viewBox={`0 0 ${WIDTH} ${height}`} role="group" aria-label={ariaLabel}>
          {/* Every other group gets a shaded background, from its label down to the baseline. */}
          {groups?.map(
            (group, i) =>
              i % 2 === 1 && (
                <rect
                  key={group.first}
                  className="group-shade"
                  x={x(group.first) - band / 2}
                  y={MARGIN.top - 12}
                  width={(group.last - group.first + 1) * band}
                  height={y(bottom) - MARGIN.top + 12}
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
              y={MARGIN.top - 8}
              height={stripHeight - 8}
            />
          ))}
          {ticks.map((value, i) => (
            <g key={value}>
              <text
                className="axis-label"
                x={margin.left - 16}
                y={y(value)}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {formatTick(value)}
              </text>
              {secondaryAxis && (
                <text
                  className="axis-label secondary"
                  x={WIDTH - margin.right + 16}
                  y={y(value)}
                  textAnchor="start"
                  dominantBaseline="middle"
                >
                  {secondaryAxis.formatTick(i * step2)}
                </text>
              )}
            </g>
          ))}
          <line className="axis" x1={margin.left - 6} x2={margin.left - 6} y1={y(top)} y2={y(bottom)} />
          {secondaryAxis && (
            <line className="axis" x1={WIDTH - margin.right + 6} x2={WIDTH - margin.right + 6} y1={y(top)} y2={y(bottom)} />
          )}
          {bottom < 0 && <line className="zero-line" x1={margin.left} x2={WIDTH - margin.right} y1={y(0)} y2={y(0)} />}
          {renderUnderlay && <g className="underlay">{renderUnderlay(xs, seriesY)}</g>}
          {weeks.map((week, i) => (
            <g key={week.start} className={i === active ? 'week active' : 'week'}>
              {renderColumn && (
                <>
                  <rect
                    className="column-track"
                    x={x(i) - columnWidth / 2}
                    y={y(top)}
                    width={columnWidth}
                    height={y(bottom) - y(top)}
                  />
                  {renderColumn(week, y, { left: x(i) - columnWidth / 2, width: columnWidth })}
                </>
              )}
              <text className="axis-label" x={x(i)} y={height - 8} textAnchor="middle">
                W{week.number}
              </text>
            </g>
          ))}
          {renderOverlay && <g className="overlay">{renderOverlay(xs, seriesY, active, band, slot)}</g>}
          {/* Hit areas last, so they sit above the overlay. Each links to its week in the calendar. */}
          {weeks.map((week, i) => (
            <a
              key={week.start}
              className="hit"
              href={`#${weekAnchor(week)}`}
              aria-label={describe(week)}
              // A finger has no hover: its tooltip opens on the tap (see onClick) and stays when it lifts.
              onPointerEnter={(event) => event.pointerType !== 'touch' && trackPointer(event, i)}
              onPointerMove={(event) => event.pointerType !== 'touch' && trackPointer(event, i)}
              onPointerLeave={(event) => {
                if (event.pointerType === 'touch') return
                setActive(undefined)
                // A mouse press dragged off the week never clicks; forget it.
                pressRef.current = undefined
              }}
              onPointerDown={(event) => {
                pressRef.current = event.pointerType
              }}
              onClick={(event) => {
                // The first tap on a week shows its tooltip; tapping it again jumps to the calendar.
                if (pressRef.current === 'touch' && active !== i) {
                  event.preventDefault()
                  trackPointer(event, i)
                }
                pressRef.current = undefined
              }}
              onFocus={() => {
                // Clicking or tapping also focuses the link; only keyboard focus opens the tooltip here.
                if (pressRef.current) return
                pointerRef.current = undefined
                setActive(i)
                setSlot(slotsPerWeek - 1)
              }}
              onBlur={() => setActive(undefined)}
            >
              <rect x={x(i) - band / 2} y={margin.top} width={band} height={plotHeight} />
            </a>
          ))}
        </svg>
        {active !== undefined && (
          <div className="chart-tooltip" ref={tooltipRef} role="status">
            {renderTooltip(weeks[active], slot)}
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
