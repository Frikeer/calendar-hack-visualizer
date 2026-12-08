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

  it('draws the planned and summed range for every week', () => {
    expect(html.match(/class="planned"/g)).toHaveLength(18)
    expect(html.match(/class="summed"/g)).toHaveLength(18)
  })

  it('scales the axis to the largest week', () => {
    // Week 12 plans up to 95 km, so the axis runs to 100 km.
    expect(html).toContain('>100</text>')
    expect(html).not.toContain('>120</text>')
  })
})
