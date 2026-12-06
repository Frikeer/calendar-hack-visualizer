import type { CSSProperties } from 'react'
import { formatKm } from '../format'
import type { Week } from '../plan/model'
import { midpoint } from '../plan/volume'
import { INTENSITIES } from './intensities'
import './DailyVolumeLine.css'

const DAYS = 7
// Keeps the line and its dots inside the strip at 0 km and at the maximum.
const PADDING = 8

/** x position (0–100) of a day's centre. */
const dayX = (day: number) => ((day + 0.5) / DAYS) * 100

/**
 * A line graph of each day's distance across a week, drawn above the week's day cells.
 * The line follows the midpoint of each day's range, with the range as a shaded band.
 * Days without an activity break the line.
 */
export function DailyVolumeLine({ week, maxKm }: { week: Week; maxKm: number }) {
  const dayY = (km: number) => 100 - PADDING - (km / maxKm) * (100 - 2 * PADDING)
  const points = week.days.map((activity, day) =>
    activity ? { day, activity, range: activity.distanceKm ?? { min: 0, max: 0 } } : undefined,
  )

  // Runs of consecutive days with an activity; the line breaks between runs.
  const runs: NonNullable<(typeof points)[number]>[][] = []
  let run: (typeof runs)[number] = []
  for (const point of points) {
    if (point) {
      run.push(point)
    } else if (run.length > 0) {
      runs.push(run)
      run = []
    }
  }
  if (run.length > 0) runs.push(run)

  return (
    <div className="daily-volume" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {runs.map((run) => (
            <g key={run[0].day}>
              <polygon
                className="daily-volume-band"
                points={[
                  ...run.map((p) => `${dayX(p.day)},${dayY(p.range.max)}`),
                  ...run.toReversed().map((p) => `${dayX(p.day)},${dayY(p.range.min)}`),
                ].join(' ')}
              />
              <polyline
                className="daily-volume-line"
                points={run.map((p) => `${dayX(p.day)},${dayY(midpoint(p.range))}`).join(' ')}
              />
            </g>
          ))}
      </svg>
      {points.map(
        (p) =>
          p && (
            <span
              key={p.day}
              className="daily-volume-dot"
              title={`${INTENSITIES[p.activity.intensity].label}: ${formatKm(p.range)}`}
              style={
                {
                  left: `${dayX(p.day)}%`,
                  top: `${dayY(midpoint(p.range))}%`,
                  '--intensity-color': INTENSITIES[p.activity.intensity].color,
                } as CSSProperties
              }
            />
          ),
      )}
    </div>
  )
}
