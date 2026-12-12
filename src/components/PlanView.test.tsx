import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DEFAULT_PACES } from '../settings'
import { PlanView } from './PlanView'

describe('PlanView', () => {
  const html = renderToStaticMarkup(<PlanView plan={loadPlan(examplePlan)} paces={DEFAULT_PACES} />)

  it('renders one row per week plus the header, without a Total column', () => {
    expect(html.match(/<tr>/g)).toHaveLength(1)
    // Each week row has an id the charts link to.
    expect(html.match(/<tr id="week-\d+">/g)).toHaveLength(18)
    expect(html).not.toContain('<th>Total</th>')
  })

  it('shows the week totals under the week name and start date', () => {
    expect(html).toContain(
      '<th scope="row" class="week-label"><div>Week 1</div><div class="muted">Jan 25</div><div class="week-summary"><div class="week-km">50–57 km</div>',
    )
  })

  it('groups weeks by phase with a heading and shades every other phase', () => {
    expect(html.match(/<tbody/g)).toHaveLength(7)
    expect(html.match(/<tr class="phase-heading">/g)).toHaveLength(7)
    expect(html).toContain('Endurance <span class="muted">Weeks 1–5</span>')
    expect(html).toContain('Recovery <span class="muted">Week 6</span>')
    expect(html).toContain('Taper <span class="muted">Weeks 16–18</span>')
    // Recovery, Recovery and Race prep, as in the weekly chart.
    expect(html.match(/<tbody class="phase-shaded">/g)).toHaveLength(3)
  })

  it('puts weeks without a phase in a plain section', () => {
    const plan = loadPlan(examplePlan)
    const weeks = plan.weeks.map((w, i) => (i < 2 ? { ...w, phase: undefined } : w))
    const plain = renderToStaticMarkup(<PlanView plan={{ weeks }} paces={DEFAULT_PACES} />)
    expect(plain).toContain('<tbody><tr id="week-1"><th scope="row" class="week-label"><div>Week 1</div>')
    expect(plain).toContain('Endurance <span class="muted">Weeks 3–5</span>')
    expect(html).toContain('Week 18')
  })

  it('shows weekdays, activities and totals', () => {
    expect(html).toContain('<th>Mon</th>')
    // The distance is shown once, in bold, not also in the workout name; hovering shows the full title.
    expect(html).toContain('<div class="activity-title">LT with 20-25 minutes at LT pace</div><div class="activity-distance">13–14 km</div>')
    expect(html).toContain('title="Threshold: LT 13-14 km with 20-25 minutes at LT pace"')
    expect(html).toContain('50–57 km')
    expect(html).not.toContain('49.9')
  })

  it('shows estimated time per running day and per week', () => {
    // Recovery 6-8 km at the default easy pace of 5:45/km: 34.5–46 min.
    expect(html).toContain('<div class="activity-time">0:35–0:46 h</div>')
    // 125 days with an activity, minus 38 rest days.
    expect(html.match(/class="activity-time"/g)).toHaveLength(87)
    expect(html.match(/class="week-time"/g)).toHaveLength(18)
  })

  it('shows the share of each week spent easy', () => {
    expect(html.match(/<div class="week-easy muted">\d+% easy<\/div>/g)).toHaveLength(18)
  })
})
