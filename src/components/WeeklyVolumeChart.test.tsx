import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { roundUp } from './scale'
import { WeeklyVolumeChart } from './WeeklyVolumeChart'

describe('WeeklyVolumeChart', () => {
  const html = renderToStaticMarkup(
    <WeeklyVolumeChart plan={loadPlan(examplePlan)} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />,
  )

  it('draws a focusable column per week, described by load and distance', () => {
    expect(html.match(/class="hit"/g)).toHaveLength(18)
    expect(html).toMatch(/aria-label="Week 1: load \d+–\d+, distance 49\.9–57\.9 km"/)
  })

  it('draws load as a track, a low-end bar and a range band for every week', () => {
    for (const part of ['volume-track', 'volume-min', 'volume-range']) {
      expect(html.match(new RegExp(`class="${part}"`, 'g'))).toHaveLength(18)
    }
  })

  it('overlays distance as a line with a marker per week on a km axis', () => {
    expect(html.match(/<polyline class="distance-stroke"/g)).toHaveLength(1)
    expect(html.match(/class="distance-marker"/g)).toHaveLength(18)
    // Week 11 plans up to 95 km (midpoint 89.4), so with two steps the km axis runs to 100.
    expect(html).toContain('>50KM</text>')
    expect(html).toContain('>100KM</text>')
    expect(html).toContain('>W18</text>')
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
