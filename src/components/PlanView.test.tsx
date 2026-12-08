import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DEFAULT_PACES } from '../settings'
import { PlanView } from './PlanView'

describe('PlanView', () => {
  const html = renderToStaticMarkup(<PlanView plan={loadPlan(examplePlan)} paces={DEFAULT_PACES} />)

  it('renders a volume row and a day row per week, plus the header', () => {
    expect(html.match(/<tr>/g)).toHaveLength(1 + 18)
    expect(html.match(/<tr class="week-volume-row">/g)).toHaveLength(18)
    expect(html).toContain('Week 18')
  })

  it('shows weekdays, activities and totals', () => {
    expect(html).toContain('<th>Mon</th>')
    expect(html).toContain('LT 13-14 km with 20-25 minutes at LT pace')
    expect(html).toContain('50–57 km')
    expect(html).toContain('plan 49.9–57.9 km')
  })

  it('plots a point per day with an activity', () => {
    // 143 events minus 18 weeks leaves 125 days with an activity.
    expect(html.match(/class="daily-volume-dot"/g)).toHaveLength(125)
    expect(html.match(/class="daily-volume"/g)).toHaveLength(18)
  })

  it('shows estimated time per running day and per week', () => {
    // Recovery 6-8 km at the default easy pace of 5:45/km: 34.5–46 min.
    expect(html).toContain('<div class="activity-time">0:35–0:46 h</div>')
    // 125 days with an activity, minus 38 rest days.
    expect(html.match(/class="activity-time"/g)).toHaveLength(87)
    expect(html.match(/class="week-time"/g)).toHaveLength(18)
  })
})
