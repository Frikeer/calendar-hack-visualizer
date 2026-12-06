import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { VolumeByIntensityChart } from './VolumeByIntensityChart'

describe('VolumeByIntensityChart', () => {
  const html = renderToStaticMarkup(<VolumeByIntensityChart plan={loadPlan(examplePlan)} />)

  it('describes each week by intensity', () => {
    expect(html.match(/class="hit"/g)).toHaveLength(19)
    expect(html).toContain('aria-label="Training Week 2: Easy 19–24 km, Endurance 18–19 km, Threshold 13–14 km"')
    expect(html).toContain('aria-label="Training Week 1: no running"')
  })

  it('lists only the intensities in the plan, without rest', () => {
    for (const label of ['Easy', 'Endurance', 'Marathon pace', 'Threshold', 'Speed', 'Race']) {
      expect(html).toContain(`> ${label}</span>`)
    }
    expect(html).not.toMatch(/> Rest</)
    expect(html).not.toMatch(/> Other</)
  })
})
