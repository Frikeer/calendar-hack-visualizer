import { formatDate, formatKm } from '../format'
import type { Intensity, Range } from '../plan/activity'
import type { Plan, Week } from '../plan/model'
import { midpoint, volumeByIntensity } from '../plan/volume'
import { INTENSITIES, INTENSITY_ORDER } from './intensities'
import { BAR_WIDTH, ColumnChart, type YScale } from './ColumnChart'
import './VolumeByIntensityChart.css'

// Surface-coloured gap between stacked segments, and corner radius of the top segment.
const GAP = 2
const RADIUS = 4

/** Intensities with distance in a week, in stacking order (bottom first). */
function stackedVolume(week: Week): [Intensity, Range][] {
  const volume = volumeByIntensity(week)
  return INTENSITY_ORDER.flatMap((intensity) => (volume[intensity] ? [[intensity, volume[intensity]] as [Intensity, Range]] : []))
}

/**
 * Weekly distance split by intensity. Each segment is the midpoint of its intensity's km range,
 * so the stack's height is the midpoint of the week's summed range.
 */
export function VolumeByIntensityChart({ plan }: { plan: Plan }) {
  const { weeks } = plan
  const presentIntensities = new Set(weeks.flatMap((w) => stackedVolume(w).map(([intensity]) => intensity)))
  const legendIntensities = INTENSITY_ORDER.filter((intensity) => presentIntensities.has(intensity))

  return (
    <ColumnChart
      title="Volume by intensity"
      legend={legendIntensities.map((intensity) => (
        <span key={intensity}>
          <span className="key" style={{ background: INTENSITIES[intensity].color }} /> {INTENSITIES[intensity].label}
        </span>
      ))}
      ariaLabel="Weekly volume in km per intensity"
      weeks={weeks}
      maxValue={Math.max(...weeks.map((w) => midpoint(w.totalKm)))}
      renderColumn={(week, cx, y) => <Stack segments={stackedVolume(week)} cx={cx} y={y} />}
      renderTooltip={(week) => (
        <>
          <div className="muted">
            {week.label} · {formatDate(week.start)}
          </div>
          {stackedVolume(week)
            .reverse()
            .map(([intensity, range]) => (
              <div key={intensity} className="tooltip-row">
                <span className="key" style={{ background: INTENSITIES[intensity].color }} />
                <strong>{formatKm(range)}</strong> <span className="muted">{INTENSITIES[intensity].label}</span>
              </div>
            ))}
          <div className="tooltip-total">
            <strong>{formatKm(week.totalKm)}</strong> <span className="muted">total</span>
          </div>
        </>
      )}
      describe={(week) =>
        `${week.label}: ${stackedVolume(week)
          .map(([intensity, range]) => `${INTENSITIES[intensity].label} ${formatKm(range)}`)
          .join(', ') || 'no running'}`
      }
    />
  )
}

function Stack({ segments, cx, y }: { segments: [Intensity, Range][]; cx: number; y: YScale }) {
  const left = cx - BAR_WIDTH / 2
  // Cumulative km at the top of each segment.
  const tops = segments.map((_, i) => segments.slice(0, i + 1).reduce((sum, [, range]) => sum + midpoint(range), 0))
  return (
    <g className="stack">
      {segments.map(([intensity], i) => {
        const bottom = y(i === 0 ? 0 : tops[i - 1])
        const isTop = i === segments.length - 1
        const top = y(tops[i]) + (isTop ? 0 : GAP)
        const fill = INTENSITIES[intensity].color
        if (bottom - top <= 0) return null
        return isTop ? (
          <path key={intensity} d={roundedTopRect(left, top, BAR_WIDTH, bottom - top, RADIUS)} style={{ fill }} />
        ) : (
          <rect key={intensity} x={left} y={top} width={BAR_WIDTH} height={bottom - top} style={{ fill }} />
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
