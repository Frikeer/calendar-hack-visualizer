import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { FitnessChart } from './FitnessChart'

describe('FitnessChart', () => {
  const html = renderToStaticMarkup(
    <FitnessChart plan={loadPlan(examplePlan)} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />,
  )

  it('draws fitness, fatigue and form as daily lines without columns', () => {
    for (const line of ['fitness-line', 'fatigue-line', 'form-line']) {
      expect(html.match(new RegExp(`<polyline class="${line}" points="([^"]+)"`))![1].split(' ')).toHaveLength(18 * 7)
    }
    expect(html).not.toContain('column-track')
    // Form goes below zero, so the chart draws a zero line.
    expect(html).toContain('class="zero-line"')
  })

  it('shows the form on race day and keeps the phases and week links', () => {
    expect(html).toMatch(/Form on May 29: <strong>\+\d+<\/strong>/)
    expect(html.match(/class="group-band"/g)).toHaveLength(7)
    expect(html).toContain('<a class="hit" href="#week-18"')
    expect(html).toMatch(/aria-label="Week 1 \(Endurance\): end of week fitness \d+, fatigue \d+, form [+-]?\d+"/)
  })
})
