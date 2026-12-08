import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { parseIcs } from './parse'

describe('parseIcs', () => {
  it('reads all events from the example plan', () => {
    const events = parseIcs(examplePlan)
    expect(events).toHaveLength(143)
    expect(events[0]).toEqual({
      summary: 'Training Week 2 Distance: 49.9-57.9 km Phase: Endurance',
      start: '2027-01-25',
      end: '2027-02-01',
    })
    expect(events.at(-1)).toMatchObject({ summary: 'Goal Marathon', start: '2027-05-29', end: '2027-05-30' })
  })

  it('unescapes text values', () => {
    const vo2max = parseIcs(examplePlan).find((e) => e.summary.startsWith('VO₂max'))
    expect(vo2max?.summary).toContain('race pace; jog')
    expect(vo2max?.summary).not.toContain('\\')

    const [event] = parseIcs(ics('SUMMARY:a\\, b\\; c\\nd \\\\ e'))
    expect(event.summary).toBe('a, b; c\nd \\ e')
  })

  it('ignores reminders nested in an event', () => {
    const text = [
      'BEGIN:VCALENDAR',
      'BEGIN:VEVENT',
      'SUMMARY:Recovery 6-8 km',
      'DTSTART;VALUE=DATE:20270125',
      'BEGIN:VALARM',
      'ACTION:EMAIL',
      'SUMMARY:Alarm notification',
      'END:VALARM',
      'DTEND;VALUE=DATE:20270126',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    expect(parseIcs(text)).toEqual([{ summary: 'Recovery 6-8 km', start: '2027-01-25', end: '2027-01-26' }])
  })

  it('unfolds continuation lines', () => {
    const [event] = parseIcs(ics('SUMMARY:Recovery\r\n  6-8\r\n\t km'))
    expect(event.summary).toBe('Recovery 6-8 km')
  })

  it('defaults to a one-day event when DTEND is missing', () => {
    const text = 'BEGIN:VCALENDAR\nBEGIN:VEVENT\nDTSTART;VALUE=DATE:20271231\nEND:VEVENT\nEND:VCALENDAR'
    expect(parseIcs(text)[0]).toMatchObject({ start: '2027-12-31', end: '2028-01-01' })
  })

  it('rejects input without events', () => {
    expect(() => parseIcs('not a calendar')).toThrow('No events')
  })
})

function ics(summaryLine: string): string {
  return [
    'BEGIN:VCALENDAR',
    'BEGIN:VEVENT',
    'UID:x',
    summaryLine,
    'DTSTART;VALUE=DATE:20270125',
    'DTEND;VALUE=DATE:20270126',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
