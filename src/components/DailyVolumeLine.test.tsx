import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DailyVolumeLine } from './DailyVolumeLine'

describe('DailyVolumeLine', () => {
  const { weeks } = loadPlan(examplePlan)

  it('draws one unbroken line for a full week', () => {
    const html = renderToStaticMarkup(<DailyVolumeLine week={weeks[1]} maxKm={40} />)
    expect(html.match(/<polyline/g)).toHaveLength(1)
    expect(html.match(/class="daily-volume-dot"/g)).toHaveLength(7)
    expect(html).toContain('title="Lactate threshold: 13–14 km"')
    expect(html).toContain('title="Rest: 0 km"')
  })

  it('breaks the line on days without an activity', () => {
    // The final week has no activity on Sunday; week 1 only has Sunday.
    const final = renderToStaticMarkup(<DailyVolumeLine week={weeks.at(-1)!} maxKm={40} />)
    expect(final.match(/<polyline/g)).toHaveLength(1)
    expect(final.match(/class="daily-volume-dot"/g)).toHaveLength(6)

    const first = renderToStaticMarkup(<DailyVolumeLine week={weeks[0]} maxKm={40} />)
    expect(first.match(/<polyline/g)).toHaveLength(1)
    expect(first.match(/class="daily-volume-dot"/g)).toHaveLength(1)
  })
})
