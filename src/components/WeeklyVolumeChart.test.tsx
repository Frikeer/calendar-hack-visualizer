import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { WeeklyVolumeChart } from './WeeklyVolumeChart'

describe('WeeklyVolumeChart', () => {
  const html = renderToStaticMarkup(<WeeklyVolumeChart plan={loadPlan(examplePlan)} />)

  it('draws a focusable column per week', () => {
    expect(html.match(/class="hit"/g)).toHaveLength(18)
    expect(html).toContain('aria-label="Week 1, planned 49.9–57.9 km, sum of workouts 50–57 km"')
  })

  it('draws a track, a low-end bar and a range band for every week', () => {
    for (const part of ['volume-track', 'volume-min', 'volume-range']) {
      expect(html.match(new RegExp(`class="${part}"`, 'g'))).toHaveLength(18)
    }
  })

  it('labels the axis in 50 km steps up to the largest week, and weeks as W1, W2, …', () => {
    // Week 11 plans up to 95 km, so the axis runs to 100 km.
    expect(html).toContain('>0KM</text>')
    expect(html).toContain('>50KM</text>')
    expect(html).toContain('>100KM</text>')
    expect(html).not.toContain('>150KM</text>')
    expect(html).toContain('>W1</text>')
    expect(html).toContain('>W18</text>')
    expect(html).not.toContain('>W19</text>')
    expect(html).not.toContain('class="grid"')
  })
})
