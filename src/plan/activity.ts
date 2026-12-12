export type ActivityType =
  | 'rest'
  | 'recovery'
  | 'general-aerobic'
  | 'medium-long'
  | 'long'
  | 'lactate-threshold'
  | 'vo2max'
  | 'marathon-pace'
  | 'race'
  | 'other'

/** A range of km (or minutes, for durations); a single value has `min === max`. */
export interface Range {
  min: number
  max: number
}

const MARATHON_KM = 42.2

// Checked in order; the first matching prefix wins.
const TYPE_PATTERNS: [RegExp, ActivityType][] = [
  [/^rest\b/i, 'rest'],
  [/^recovery\b/i, 'recovery'],
  [/^gen-aerobic\b/i, 'general-aerobic'],
  [/^med-long\b/i, 'medium-long'],
  [/^long run\b/i, 'long'],
  [/^lt\b/i, 'lactate-threshold'],
  [/^vo[₂2]max\b/i, 'vo2max'],
  [/^marathon-pace\b|^dress rehearsal\b/i, 'marathon-pace'],
  [/\brace\b|\bmarathon$/i, 'race'],
]

export function classifyActivity(title: string): ActivityType {
  return TYPE_PATTERNS.find(([pattern]) => pattern.test(title))?.[1] ?? 'other'
}

export function midpoint(range: Range): number {
  return (range.min + range.max) / 2
}

/** Adds up ranges, lower bounds with lower bounds and upper with upper. */
export function sumRanges(ranges: Iterable<Range>): Range {
  const total = { min: 0, max: 0 }
  for (const range of ranges) {
    total.min += range.min
    total.max += range.max
  }
  return total
}

const NUMBER = String.raw`(\d+(?:\.\d+)?)`
/** Regex source for `13` or `13-14`; use with `toRange`. */
export const NUMBER_RANGE = String.raw`${NUMBER}(?:\s*-\s*${NUMBER})?`
const DISTANCE = new RegExp(String.raw`${NUMBER_RANGE}\s*km\b`, 'i')
const TOTAL_DISTANCE = new RegExp(String.raw`\(total\s+${DISTANCE.source}\)`, 'i')

/** Range from a regex match where group 1 is the min and the optional group 2 the max. */
export function toRange(match: RegExpExecArray): Range {
  const min = Number(match[1])
  return { min, max: match[2] ? Number(match[2]) : min }
}

/**
 * Total distance of an activity, read from its title.
 * The total appears first (`LT 13-14 km with …`), unless given explicitly as `(total a-b km)`.
 */
export function parseDistance(title: string): Range | undefined {
  const match = TOTAL_DISTANCE.exec(title) ?? DISTANCE.exec(title)
  if (match) return toRange(match)
  if (classifyActivity(title) === 'rest') return { min: 0, max: 0 }
  if (/\bmarathon$/i.test(title)) return { min: MARATHON_KM, max: MARATHON_KM }
  return undefined
}

/**
 * The title without the total distance that `parseDistance` reads from it, for showing next to
 * that distance: `Gen-aerobic 14-16 km` → `Gen-aerobic`, `8K-15K tune-up race (total 16-21 km)` →
 * `8K-15K tune-up race`. Other distances (`with 23 km at marathon pace`) are kept.
 */
export function titleWithoutDistance(title: string): string {
  const match = TOTAL_DISTANCE.exec(title) ?? DISTANCE.exec(title)
  if (!match) return title
  return (title.slice(0, match.index) + title.slice(match.index + match[0].length)).replace(/\s+/g, ' ').trim()
}

/**
 * Training phase from a week title ending in `Phase: <name>`, e.g. `… Distance: 49.9-57.9 km Phase: Endurance`.
 * Calendar Hack doesn't write phases; they're added to the file by hand.
 */
export function parseWeekPhase(title: string): string | undefined {
  return /\bphase:\s*(.+?)\s*$/i.exec(title)?.[1]
}

/** Intensity groups used for display; several workout types share one. */
export type Intensity = 'easy' | 'endurance' | 'marathon-pace' | 'threshold' | 'speed' | 'race' | 'other' | 'rest'

const INTENSITY_BY_TYPE: Record<ActivityType, Intensity> = {
  recovery: 'easy',
  'general-aerobic': 'easy',
  'medium-long': 'endurance',
  long: 'endurance',
  'marathon-pace': 'marathon-pace',
  'lactate-threshold': 'threshold',
  vo2max: 'speed',
  race: 'race',
  other: 'other',
  rest: 'rest',
}

export function intensityOf(type: ActivityType): Intensity {
  return INTENSITY_BY_TYPE[type]
}
