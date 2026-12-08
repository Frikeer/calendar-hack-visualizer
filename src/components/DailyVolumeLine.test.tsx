import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { buildPlan } from '../plan/model'
import { DailyVolumeLine } from './DailyVolumeLine'

describe('DailyVolumeLine', () => {
  const { weeks } = loadPlan(examplePlan)

  it('draws one unbroken line for a full week', () => {
    const html = renderToStaticMarkup(<DailyVolumeLine week={weeks[0]} maxKm={40} />)
    expect(html.match(/<polyline/g)).toHaveLength(1)
    expect(html.match(/class="daily-volume-dot"/g)).toHaveLength(7)
    expect(html).toContain('title="Threshold: 13–14 km"')
    expect(html).toContain('title="Rest: 0 km"')
  })

  it('breaks the line on days without an activity', () => {
    // The final week has no activity on Sunday.
    const final = renderToStaticMarkup(<DailyVolumeLine week={weeks.at(-1)!} maxKm={40} />)
    expect(final.match(/<polyline/g)).toHaveLength(1)
    expect(final.match(/class="daily-volume-dot"/g)).toHaveLength(6)

    // A partial week with only Sunday.
    const [partial] = buildPlan([
      { uid: 'w', summary: 'Training Week 1', description: '', start: '2027-01-18', end: '2027-01-25' },
      { uid: 'r', summary: 'Rest', description: '', start: '2027-01-24', end: '2027-01-25' },
    ]).weeks
    const first = renderToStaticMarkup(<DailyVolumeLine week={partial} maxKm={40} />)
    expect(first.match(/<polyline/g)).toHaveLength(1)
    expect(first.match(/class="daily-volume-dot"/g)).toHaveLength(1)
  })
})
