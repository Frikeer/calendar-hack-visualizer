import type { Intensity } from '../plan/activity'

/**
 * Display name and colour for each intensity, in legend and stacking order (easiest first).
 * The colours are CSS variables defined in `index.css` and run as a heat scale from cool to hot:
 * Easy blue, Endurance green, Marathon pace yellow, Threshold orange, Speed red, Race deep red.
 * This was chosen over a colour-blind-validated palette: Marathon pace / Threshold / Speed can be
 * hard to tell apart with red-green colour blindness, so labels (legend, tooltips) must stay.
 */
export const INTENSITIES: Record<Intensity, { label: string; color: string }> = {
  easy: { label: 'Easy', color: 'var(--intensity-easy)' },
  endurance: { label: 'Endurance', color: 'var(--intensity-endurance)' },
  'marathon-pace': { label: 'Marathon pace', color: 'var(--intensity-marathon-pace)' },
  threshold: { label: 'Threshold', color: 'var(--intensity-threshold)' },
  speed: { label: 'Speed', color: 'var(--intensity-speed)' },
  race: { label: 'Race', color: 'var(--intensity-race)' },
  other: { label: 'Other', color: 'var(--intensity-other)' },
  rest: { label: 'Rest', color: 'var(--intensity-rest)' },
}

export const INTENSITY_ORDER = Object.keys(INTENSITIES) as Intensity[]
