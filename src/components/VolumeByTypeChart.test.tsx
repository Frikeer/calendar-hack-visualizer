import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { buildPlan } from '../plan/model'
import { VolumeByTypeChart } from './VolumeByTypeChart'

describe('VolumeByTypeChart', () => {
  const html = renderToStaticMarkup(<VolumeByTypeChart plan={loadPlan(examplePlan)} />)

  it('describes each week by workout type', () => {
    expect(html.match(/class="hit"/g)).toHaveLength(18)
    expect(html).toContain(
      'aria-label="Week 1: Recovery 6–8 km, General aerobic 13–16 km, Medium-long 18–19 km, Lactate threshold 13–14 km"',
    )
  })

  it('describes a week with only rest', () => {
    const restWeek = buildPlan([
      { uid: 'w', summary: 'Training Week 1', description: '', start: '2027-01-18', end: '2027-01-25' },
      { uid: 'r', summary: 'Rest', description: '', start: '2027-01-24', end: '2027-01-25' },
    ])
    expect(renderToStaticMarkup(<VolumeByTypeChart plan={restWeek} />)).toContain('aria-label="Week 1: no running"')
  })

  it('lists only the workout types in the plan, without rest', () => {
    expect(html).toContain('VO₂max')
    expect(html).toContain('Race')
    expect(html).not.toMatch(/> Rest</)
    expect(html).not.toMatch(/> Other</)
  })
})
