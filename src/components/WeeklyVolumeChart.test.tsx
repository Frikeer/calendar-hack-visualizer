import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { roundUp } from './scale'
import { phaseGroups } from '../plan/phases'
import { WeeklyVolumeChart } from './WeeklyVolumeChart'

describe('WeeklyVolumeChart', () => {
  const html = renderToStaticMarkup(
    <WeeklyVolumeChart plan={loadPlan(examplePlan)} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />,
  )

  it('draws a focusable column per week, described by load and distance', () => {
    expect(html.match(/class="hit"/g)).toHaveLength(18)
    expect(html).toMatch(/aria-label="Week 1 \(Endurance\): load \d+–\d+, distance 50–57 km"/)
  })

  it('links each week to its row in the calendar', () => {
    expect(html.match(/<a class="hit" href="#week-\d+"/g)).toHaveLength(18)
    expect(html).toContain('<a class="hit" href="#week-1"')
  })

  it('draws load as a track, a low-end bar and a range band for every week', () => {
    for (const part of ['column-track', 'volume-min', 'volume-range']) {
      expect(html.match(new RegExp(`class="${part}"`, 'g'))).toHaveLength(18)
    }
  })

  it('overlays distance as a line with a marker per week on a km axis', () => {
    expect(html.match(/<polyline class="distance-stroke"/g)).toHaveLength(1)
    expect(html.match(/class="distance-marker"/g)).toHaveLength(18)
    // Week 11's days add up to 84-95 km (midpoint 89.5), so with two steps the km axis runs to 100.
    expect(html).toContain('>50KM</text>')
    expect(html).toContain('>100KM</text>')
    expect(html).toContain('>W18</text>')
  })
})

describe('phases', () => {
  const weeks = loadPlan(examplePlan).weeks

  it('groups consecutive weeks in the same phase', () => {
    expect(phaseGroups(weeks)).toEqual([
      { label: 'Endurance', first: 0, last: 4 },
      { label: 'Recovery', first: 5, last: 5 },
      { label: 'Threshold', first: 6, last: 8 },
      { label: 'Recovery', first: 9, last: 9 },
      { label: 'Threshold', first: 10, last: 10 },
      { label: 'Race prep', first: 11, last: 14 },
      { label: 'Taper', first: 15, last: 17 },
    ])
  })

  it('skips weeks without a phase', () => {
    const [first, ...rest] = weeks
    expect(phaseGroups([{ ...first, phase: undefined }, ...rest])[0]).toEqual({ label: 'Endurance', first: 1, last: 4 })
  })

  it('labels each phase above the chart, shortening those too narrow for their name', () => {
    const html = renderToStaticMarkup(
      <WeeklyVolumeChart plan={{ weeks }} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />,
    )
    expect(html.match(/class="group-band"/g)).toHaveLength(7)
    // Every other phase is shaded: Recovery, Recovery, Race prep.
    expect(html.match(/class="group-shade"/g)).toHaveLength(3)
    expect(html).toContain('>ENDURANCE</text>')
    expect(html).toContain('>RACE PREP</text>')
    // Single-week phases are too narrow for the full name; the full name stays in the title.
    expect(html).toContain('>REC</text>')
    expect(html).toContain('<title>Recovery</title>')
  })
})

describe('roundUp', () => {
  it('rounds up to a round number', () => {
    expect(roundUp(44.7)).toBe(50)
    expect(roundUp(550)).toBe(600)
    expect(roundUp(1000)).toBe(1000)
    expect(roundUp(0)).toBe(1)
  })
})
