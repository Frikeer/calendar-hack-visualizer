import type { ActivityType } from '../plan/activity'

/**
 * Display name and colour for each activity type, in legend and stacking order (easiest first).
 * The colours are CSS variables defined in `index.css`. The eight running types use a validated
 * categorical palette whose order keeps neighbouring colours distinguishable, including for
 * colour-blind readers, so keep this order when stacking them.
 */
export const ACTIVITY_TYPES: Record<ActivityType, { label: string; color: string }> = {
  recovery: { label: 'Recovery', color: 'var(--type-recovery)' },
  'general-aerobic': { label: 'General aerobic', color: 'var(--type-general-aerobic)' },
  'medium-long': { label: 'Medium-long', color: 'var(--type-medium-long)' },
  long: { label: 'Long run', color: 'var(--type-long)' },
  'marathon-pace': { label: 'Marathon pace', color: 'var(--type-marathon-pace)' },
  'lactate-threshold': { label: 'Lactate threshold', color: 'var(--type-lactate-threshold)' },
  vo2max: { label: 'VO₂max', color: 'var(--type-vo2max)' },
  race: { label: 'Race', color: 'var(--type-race)' },
  other: { label: 'Other', color: 'var(--type-other)' },
  rest: { label: 'Rest', color: 'var(--type-rest)' },
}

export const ACTIVITY_TYPE_ORDER = Object.keys(ACTIVITY_TYPES) as ActivityType[]
