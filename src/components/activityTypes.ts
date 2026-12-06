import type { ActivityType } from '../plan/activity'

/** Display name and colour for each activity type, in legend order. */
export const ACTIVITY_TYPES: Record<ActivityType, { label: string; color: string }> = {
  rest: { label: 'Rest', color: '#8a8794' },
  recovery: { label: 'Recovery', color: '#2a9d8f' },
  'general-aerobic': { label: 'General aerobic', color: '#3b82f6' },
  'medium-long': { label: 'Medium-long', color: '#6366f1' },
  long: { label: 'Long run', color: '#8b5cf6' },
  'marathon-pace': { label: 'Marathon pace', color: '#d4a017' },
  'lactate-threshold': { label: 'Lactate threshold', color: '#f97316' },
  vo2max: { label: 'VO₂max', color: '#e11d48' },
  race: { label: 'Race', color: '#db2777' },
  other: { label: 'Other', color: '#64748b' },
}
