import { formatDate, formatKm } from '../format'
import type { ActivityType, Range } from '../plan/activity'
import type { Plan, Week } from '../plan/model'
import { midpoint, volumeByType } from '../plan/volume'
import { ACTIVITY_TYPE_ORDER, ACTIVITY_TYPES } from './activityTypes'
import { BAR_WIDTH, ColumnChart, type YScale } from './ColumnChart'
import './VolumeByTypeChart.css'

// Surface-coloured gap between stacked segments, and corner radius of the top segment.
const GAP = 2
const RADIUS = 4

/** Types with distance in a week, in stacking order (bottom first). */
function stackedVolume(week: Week): [ActivityType, Range][] {
  const volume = volumeByType(week)
  return ACTIVITY_TYPE_ORDER.flatMap((type) => (volume[type] ? [[type, volume[type]] as [ActivityType, Range]] : []))
}

/**
 * Weekly distance split by workout type. Each segment is the midpoint of its type's km range,
 * so the stack's height is the midpoint of the week's summed range.
 */
export function VolumeByTypeChart({ plan }: { plan: Plan }) {
  const { weeks } = plan
  const presentTypes = new Set(weeks.flatMap((w) => stackedVolume(w).map(([type]) => type)))
  const legendTypes = ACTIVITY_TYPE_ORDER.filter((type) => presentTypes.has(type))

  return (
    <ColumnChart
      title="Volume by workout type"
      legend={legendTypes.map((type) => (
        <span key={type}>
          <span className="key" style={{ background: ACTIVITY_TYPES[type].color }} /> {ACTIVITY_TYPES[type].label}
        </span>
      ))}
      ariaLabel="Weekly volume in km per workout type"
      weeks={weeks}
      maxKm={Math.max(...weeks.map((w) => midpoint(w.totalKm)))}
      renderColumn={(week, cx, y) => <Stack segments={stackedVolume(week)} cx={cx} y={y} />}
      renderTooltip={(week) => (
        <>
          <div className="muted">
            {week.label} · {formatDate(week.start)}
          </div>
          {stackedVolume(week)
            .reverse()
            .map(([type, range]) => (
              <div key={type} className="tooltip-row">
                <span className="key" style={{ background: ACTIVITY_TYPES[type].color }} />
                <strong>{formatKm(range)}</strong> <span className="muted">{ACTIVITY_TYPES[type].label}</span>
              </div>
            ))}
          <div className="tooltip-total">
            <strong>{formatKm(week.totalKm)}</strong> <span className="muted">total</span>
          </div>
        </>
      )}
      describe={(week) =>
        `${week.label}: ${stackedVolume(week)
          .map(([type, range]) => `${ACTIVITY_TYPES[type].label} ${formatKm(range)}`)
          .join(', ') || 'no running'}`
      }
    />
  )
}

function Stack({ segments, cx, y }: { segments: [ActivityType, Range][]; cx: number; y: YScale }) {
  const left = cx - BAR_WIDTH / 2
  // Cumulative km at the top of each segment.
  const tops = segments.map((_, i) => segments.slice(0, i + 1).reduce((sum, [, range]) => sum + midpoint(range), 0))
  return (
    <g className="stack">
      {segments.map(([type], i) => {
        const bottom = y(i === 0 ? 0 : tops[i - 1])
        const isTop = i === segments.length - 1
        const top = y(tops[i]) + (isTop ? 0 : GAP)
        const fill = ACTIVITY_TYPES[type].color
        if (bottom - top <= 0) return null
        return isTop ? (
          <path key={type} d={roundedTopRect(left, top, BAR_WIDTH, bottom - top, RADIUS)} style={{ fill }} />
        ) : (
          <rect key={type} x={left} y={top} width={BAR_WIDTH} height={bottom - top} style={{ fill }} />
        )
      })}
    </g>
  )
}

/** A rectangle with rounded top corners and a square base. */
function roundedTopRect(x: number, y: number, width: number, height: number, radius: number): string {
  const r = Math.min(radius, height, width / 2)
  return [
    `M${x},${y + height}`,
    `V${y + r}`,
    `Q${x},${y} ${x + r},${y}`,
    `H${x + width - r}`,
    `Q${x + width},${y} ${x + width},${y + r}`,
    `V${y + height}`,
    'Z',
  ].join(' ')
}
