import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DEFAULT_PACES } from '../paces'
import { PaceSettings } from './PaceSettings'

describe('PaceSettings', () => {
  it('shows a min:sec input per paced intensity', () => {
    const html = renderToStaticMarkup(<PaceSettings paces={{ ...DEFAULT_PACES, easy: 365 }} onChange={() => {}} />)
    expect(html.match(/<input/g)).toHaveLength(6)
    expect(html).toContain('value="6:05"')
    expect(html).toContain('aria-label="Threshold pace in minutes and seconds per km"')
  })
})
