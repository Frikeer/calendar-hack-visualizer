import { addDays } from '../dates'

/** A VEVENT as read from an iCal file. Dates are ISO `YYYY-MM-DD` strings; `end` is exclusive. */
export interface RawEvent {
  summary: string
  start: string
  end: string
}

/** Joins folded lines (RFC 5545 §3.1): a line starting with a space or tab continues the previous one. */
function unfold(text: string): string[] {
  return text.replace(/\r\n|\r/g, '\n').replace(/\n[ \t]/g, '').split('\n')
}

function unescapeText(value: string): string {
  return value.replace(/\\([\\;,nN])/g, (_, c: string) => (c === 'n' || c === 'N' ? '\n' : c))
}

/** Reads the date part of a DATE (`20270118`) or DATE-TIME (`20270118T120000Z`) value. */
function parseDate(value: string): string {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(value)
  if (!m) throw new Error(`Invalid date: ${value}`)
  return `${m[1]}-${m[2]}-${m[3]}`
}

export function parseIcs(text: string): RawEvent[] {
  const events: RawEvent[] = []
  let props: Map<string, string> | null = null
  // Depth of components nested in the current event, such as VALARM reminders, whose lines are skipped.
  let nested = 0

  for (const line of unfold(text)) {
    if (line === 'BEGIN:VEVENT') {
      props = new Map()
    } else if (line === 'END:VEVENT') {
      if (!props) throw new Error('END:VEVENT without BEGIN:VEVENT')
      const start = props.get('DTSTART')
      if (!start) throw new Error('VEVENT without DTSTART')
      const startDate = parseDate(start)
      const end = props.get('DTEND')
      events.push({
        summary: unescapeText(props.get('SUMMARY') ?? ''),
        start: startDate,
        // An all-day event without DTEND lasts one day.
        end: end ? parseDate(end) : addDays(startDate, 1),
      })
      props = null
    } else if (props) {
      if (line.startsWith('BEGIN:')) {
        nested++
        continue
      }
      if (nested > 0) {
        if (line.startsWith('END:')) nested--
        continue
      }
      const colon = line.indexOf(':')
      if (colon === -1) continue
      // Drop parameters such as `;VALUE=DATE` from the property name.
      const name = line.slice(0, colon).split(';')[0].toUpperCase()
      props.set(name, line.slice(colon + 1))
    }
  }

  if (events.length === 0) throw new Error('No events found in iCal file')
  return events
}
