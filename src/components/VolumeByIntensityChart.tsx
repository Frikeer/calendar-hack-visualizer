import { formatDate, formatKm } from '../format'
import { midpoint, type Intensity, type Range } from '../plan/activity'
import type { Paces } from '../plan/duration'
import type { Plan, Week } from '../plan/model'
import { phaseGroups } from '../plan/phases'
import { volumeByIntensity } from '../plan/volume'
import { INTENSITIES, INTENSITY_ORDER } from './intensities'
import { EasyShare } from './PlanView'
import { ColumnChart, type ColumnLayout, type YScale } from './ColumnChart'
import './VolumeByIntensityChart.css'

// Surface-coloured gap between stacked segments.
const GAP = 2

/** Intensities with distance in a week, in stacking order (bottom first). */
function stackedVolume(week: Week, paces: Paces): [Intensity, Range][] {
  const volume = volumeByIntensity(week, paces)
  return INTENSITY_ORDER.flatMap((intensity) => (volume[intensity] ? [[intensity, volume[intensity]] as [Intensity, Range]] : []))
}

/**
 * Weekly distance split by intensity, with each workout split into its parts (warm-up and recovery
 * running count as easy, not at the workout's main intensity). Each segment is the midpoint of its
 * intensity's km range, so the stack's height is the midpoint of the week's summed range.
 */
export function VolumeByIntensityChart({ plan, paces }: { plan: Plan; paces: Paces }) {
  const { weeks } = plan
  const presentIntensities = new Set(weeks.flatMap((w) => stackedVolume(w, paces).map(([intensity]) => intensity)))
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
      formatTick={(km) => `${km}KM`}
      groups={phaseGroups(weeks)}
      renderColumn={(week, y, layout) => <Stack segments={stackedVolume(week, paces)} y={y} layout={layout} />}
      renderTooltip={(week) => (
        <>
          <div className="muted">
            {week.label} · {formatDate(week.start)}
            {week.phase && ` · ${week.phase}`}
          </div>
          {stackedVolume(week, paces)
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
          <EasyShare week={week} paces={paces} />
        </>
      )}
      describe={(week) =>
        `${week.label}${week.phase ? ` (${week.phase})` : ''}: ${stackedVolume(week, paces)
          .map(([intensity, range]) => `${INTENSITIES[intensity].label} ${formatKm(range)}`)
          .join(', ') || 'no running'}`
      }
    />
  )
}

function Stack({ segments, y, layout }: { segments: [Intensity, Range][]; y: YScale; layout: ColumnLayout }) {
  // Cumulative km at the top of each segment.
  const tops = segments.map((_, i) => segments.slice(0, i + 1).reduce((sum, [, range]) => sum + midpoint(range), 0))
  return (
    <g className="stack">
      {segments.map(([intensity], i) => {
        const bottom = y(i === 0 ? 0 : tops[i - 1])
        const top = y(tops[i]) + (i === segments.length - 1 ? 0 : GAP)
        if (bottom - top <= 0) return null
        return (
          <rect
            key={intensity}
            x={layout.left}
            y={top}
            width={layout.width}
            height={bottom - top}
            style={{ fill: INTENSITIES[intensity].color }}
          />
        )
      })}
    </g>
  )
}
