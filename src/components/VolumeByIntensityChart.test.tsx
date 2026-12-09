import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { buildPlan } from '../plan/model'
import { DEFAULT_PACES } from '../settings'
import { VolumeByIntensityChart } from './VolumeByIntensityChart'

describe('VolumeByIntensityChart', () => {
  const html = renderToStaticMarkup(<VolumeByIntensityChart plan={loadPlan(examplePlan)} paces={DEFAULT_PACES} />)

  it('describes each week by intensity', () => {
    expect(html.match(/class="hit"/g)).toHaveLength(18)
    // Only the 20-25 minutes at LT pace count as threshold (4:20/km by default); the rest of the LT run is easy.
    expect(html).toContain('aria-label="Week 1 (Endurance): Easy 27.4–32.2 km, Endurance 18–19 km, Threshold 4.6–5.8 km"')
  })

  it('describes a week with only rest', () => {
    const restWeek = buildPlan([
      { summary: 'Training Week 1', start: '2027-01-18', end: '2027-01-25' },
      { summary: 'Rest', start: '2027-01-24', end: '2027-01-25' },
    ])
    expect(renderToStaticMarkup(<VolumeByIntensityChart plan={restWeek} paces={DEFAULT_PACES} />)).toContain('aria-label="Week 1: no running"')
  })

  it('lists only the intensities in the plan, without rest', () => {
    for (const label of ['Easy', 'Endurance', 'Marathon pace', 'Threshold', 'Speed', 'Race']) {
      expect(html).toContain(`> ${label}</span>`)
    }
    expect(html).not.toMatch(/> Rest</)
    expect(html).not.toMatch(/> Other</)
  })

  it('uses the same design as the load chart: phases, KM ticks, W labels and tracks', () => {
    expect(html.match(/class="group-band"/g)).toHaveLength(7)
    expect(html.match(/class="group-shade"/g)).toHaveLength(3)
    expect(html).toContain('>ENDURANCE</text>')
    expect(html).toContain('>0KM</text>')
    expect(html).toContain('>100KM</text>')
    expect(html).toContain('>W18</text>')
    expect(html.match(/class="column-track"/g)).toHaveLength(18)
    expect(html).toContain('class="axis"')
    expect(html).not.toContain('class="grid"')
  })
})
