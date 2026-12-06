import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { PlanView } from './PlanView'

describe('PlanView', () => {
  const html = renderToStaticMarkup(<PlanView plan={loadPlan(examplePlan)} />)

  it('renders one row per week plus the header', () => {
    expect(html.match(/<tr>/g)).toHaveLength(20)
    expect(html).toContain('Final Training Week!')
  })

  it('shows weekdays, activities and totals', () => {
    expect(html).toContain('<th>Mon</th>')
    expect(html).toContain('LT 13-14 km with 20-25 minutes at LT pace')
    expect(html).toContain('50–57 km')
    expect(html).toContain('plan 49.9–57.9 km')
  })

  it('draws a volume bar for each day with distance, scaled to the longest day', () => {
    // 145 events minus 19 weeks, minus 39 rest days, leaves 87 running days.
    expect(html.match(/class="day-volume-bar"/g)).toHaveLength(87)
    expect(html.match(/class="day-volume"/g)).toHaveLength(19 * 7)
    // The goal marathon (42.2 km) is the longest day.
    expect(html).toContain('height:100%;--min-share:100%')
  })
})
