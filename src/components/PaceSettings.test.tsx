import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { PaceSettings } from './PaceSettings'

describe('PaceSettings', () => {
  it('shows a pace and a load weight input per paced intensity', () => {
    const html = renderToStaticMarkup(
      <PaceSettings
        paces={{ ...DEFAULT_PACES, easy: 365 }}
        weights={{ ...DEFAULT_LOAD_WEIGHTS, threshold: 4.5 }}
        onPacesChange={() => {}}
        onWeightsChange={() => {}}
      />,
    )
    expect(html.match(/<input/g)).toHaveLength(12)
    expect(html).toContain('value="6:05"')
    expect(html).toContain('value="4.5"')
    expect(html).toContain('aria-label="Threshold pace in minutes and seconds per km"')
    expect(html).toContain('aria-label="Threshold load weight"')
  })
})
