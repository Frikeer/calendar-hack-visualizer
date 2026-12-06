import { parseIcs } from '../ics/parse'
import { buildPlan, type Plan } from './model'

export function loadPlan(icsText: string): Plan {
  return buildPlan(parseIcs(icsText))
}
