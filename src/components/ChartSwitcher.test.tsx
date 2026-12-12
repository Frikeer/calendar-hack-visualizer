import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ChartSwitcher } from './ChartSwitcher'

describe('ChartSwitcher', () => {
  it('marks the shown chart as pressed and renders it', () => {
    const html = renderToStaticMarkup(
      <ChartSwitcher view="intensity" onChange={() => {}}>
        <p>chart</p>
      </ChartSwitcher>,
    )
    expect(html).toContain('<button type="button" aria-pressed="false">Load &amp; distance</button>')
    expect(html).toContain('<button type="button" aria-pressed="true">Volume by intensity</button>')
    expect(html).toContain('<button type="button" aria-pressed="false">Fitness &amp; form</button>')
    expect(html).toContain('<p>chart</p>')
  })
})
