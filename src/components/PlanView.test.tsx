import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { PlanView } from './PlanView'

describe('PlanView', () => {
  const html = renderToStaticMarkup(<PlanView plan={loadPlan(examplePlan)} />)

  it('renders a volume row and a day row per week, plus the header', () => {
    expect(html.match(/<tr>/g)).toHaveLength(1 + 19)
    expect(html.match(/<tr class="week-volume-row">/g)).toHaveLength(19)
    expect(html).toContain('Final Training Week!')
  })

  it('shows weekdays, activities and totals', () => {
    expect(html).toContain('<th>Mon</th>')
    expect(html).toContain('LT 13-14 km with 20-25 minutes at LT pace')
    expect(html).toContain('50–57 km')
    expect(html).toContain('plan 49.9–57.9 km')
  })

  it('plots a point per day with an activity', () => {
    // 145 events minus 19 weeks leaves 126 days with an activity.
    expect(html.match(/class="daily-volume-dot"/g)).toHaveLength(126)
    expect(html.match(/class="daily-volume"/g)).toHaveLength(19)
  })
})
