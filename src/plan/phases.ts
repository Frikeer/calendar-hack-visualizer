import type { Week } from './model'

/** A run of consecutive weeks in one training phase; `first` and `last` are week indices. */
export interface PhaseGroup {
  label: string
  first: number
  last: number
}

/** Runs of consecutive weeks in the same training phase; weeks without a phase are left out. */
export function phaseGroups(weeks: Week[]): PhaseGroup[] {
  const groups: PhaseGroup[] = []
  weeks.forEach((week, i) => {
    const previous = groups.at(-1)
    if (!week.phase) return
    if (previous && previous.label === week.phase && previous.last === i - 1) previous.last = i
    else groups.push({ label: week.phase, first: i, last: i })
  })
  return groups
}
