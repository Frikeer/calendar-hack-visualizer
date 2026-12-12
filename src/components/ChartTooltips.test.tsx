// @vitest-environment happy-dom
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import examplePlan from '../../example/plan.ics?raw'
import { loadPlan } from '../plan/load'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { FitnessChart } from './FitnessChart'
import { VolumeByIntensityChart } from './VolumeByIntensityChart'
import { WeeklyVolumeChart } from './WeeklyVolumeChart'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.innerHTML = ''
})

const plan = loadPlan(examplePlan)

/** Renders a chart, focuses week 1 and returns its tooltip. */
async function tooltipOf(chart: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  await act(async () => createRoot(container).render(chart))
  await act(async () => container.querySelector<HTMLElement>('a.hit')!.focus())
  return container.querySelector('.chart-tooltip')!
}

/** The legend key classes of a tooltip's keyed rows, in order. */
const rowKeys = (tooltip: Element) =>
  [...tooltip.querySelectorAll('.tooltip-row .key')].map((key) => key.className.replace('key', '').trim())

it('keys the Load & distance tooltip like its legend, leaving time unkeyed', async () => {
  const tooltip = await tooltipOf(<WeeklyVolumeChart plan={plan} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />)
  expect(rowKeys(tooltip)).toEqual(['key-min', 'key-distance'])
  expect(tooltip.querySelector('.tooltip-total')!.textContent).toContain('estimated time')
})

it('keys the Fitness & form tooltip like its legend', async () => {
  const tooltip = await tooltipOf(<FitnessChart plan={plan} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />)
  expect(rowKeys(tooltip)).toEqual(['key-fitness', 'key-fatigue', 'key-form'])
  // The hovered week is marked on all three lines.
  const markers = [...document.querySelectorAll('.fitness-lines .marker')].map((m) => m.getAttribute('class'))
  expect(markers).toEqual(['marker fitness-marker', 'marker fatigue-marker', 'marker form-marker'])
  // Focused with the keyboard, it shows the last day of the week.
  expect(tooltip.textContent).toContain('Week 1 · Sun Jan 31')
  expect(tooltip.textContent).toContain('fitness (42d)')
  expect(tooltip.textContent).toContain('fatigue (7d)')
  expect(tooltip.textContent).toContain('form (fitness − fatigue: + fresh, − tired)')
})

it('keeps the Volume by intensity tooltip keyed per intensity', async () => {
  const tooltip = await tooltipOf(<VolumeByIntensityChart plan={plan} paces={DEFAULT_PACES} />)
  expect(tooltip.querySelectorAll('.tooltip-row .key')).toHaveLength(3)
})

describe('tooltip position', () => {
  // happy-dom has no layout: give the plot and tooltip fixed sizes.
  const sizes = { plot: { width: 1000, height: 300 }, tooltip: { width: 200, height: 80 } }
  const sizeOf = (el: HTMLElement) =>
    el.classList.contains('chart-tooltip') ? sizes.tooltip : el.classList.contains('column-chart-plot') ? sizes.plot : undefined

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return sizeOf(this)?.width ?? 0
    })
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return sizeOf(this)?.height ?? 0
    })
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return sizeOf(this)?.width ?? 0
    })
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return sizeOf(this)?.height ?? 0
    })
  })
  afterEach(() => vi.restoreAllMocks())

  async function hover(clientX: number, clientY: number) {
    const container = document.createElement('div')
    document.body.append(container)
    await act(async () =>
      createRoot(container).render(<WeeklyVolumeChart plan={plan} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />),
    )
    const hit = container.querySelectorAll('a.hit')[clientX > 500 ? 17 : 0]
    await act(async () => {
      hit.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX, clientY }))
    })
    return container.querySelector<HTMLElement>('.chart-tooltip')!.style
  }

  it('sits to the right of the cursor, vertically centred on it', async () => {
    const style = await hover(100, 150)
    expect(style.left).toBe('114px')
    expect(style.top).toBe('110px')
  })

  it('flips to the left of the cursor near the right edge, and stays inside the plot vertically', async () => {
    const style = await hover(900, 10)
    expect(style.left).toBe(`${900 - 14 - 200}px`)
    expect(style.top).toBe('0px')
  })

  it('follows the cursor day by day in Fitness & form', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    await act(async () =>
      createRoot(container).render(<FitnessChart plan={plan} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />),
    )
    // Plot and viewBox are both 1000 wide here; week 1 spans x 76 to about 123, a seventh per day.
    const band = (1000 - 76 - 72) / 18
    const hoverDay = async (day: number) => {
      await act(async () => {
        container
          .querySelector('a.hit')!
          .dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 76 + band * ((day + 0.5) / 7), clientY: 100 }))
      })
      return container.querySelector('.chart-tooltip')!.textContent
    }
    expect(await hoverDay(2)).toContain('Week 1 · Wed Jan 27')
    expect(await hoverDay(5)).toContain('Week 1 · Sat Jan 30')
    // The markers sit on the hovered day: the third and sixth of the week's seven points.
    const markerX = Number(container.querySelector('.form-marker')!.getAttribute('cx'))
    expect(markerX).toBeCloseTo(76 + band * (5.5 / 7))
  })

})

describe('clicks and taps', () => {
  async function renderChart() {
    const container = document.createElement('div')
    document.body.append(container)
    await act(async () =>
      createRoot(container).render(<WeeklyVolumeChart plan={plan} paces={DEFAULT_PACES} weights={DEFAULT_LOAD_WEIGHTS} />),
    )
    return { container, link: container.querySelectorAll<HTMLElement>('a.hit')[4] }
  }

  /** Presses and clicks the link the way a browser does; returns whether the jump was cancelled. */
  async function press(link: HTMLElement, pointerType: string) {
    let click!: MouseEvent
    await act(async () => {
      link.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType }))
      link.focus()
      click = new MouseEvent('click', { bubbles: true, cancelable: true })
      link.dispatchEvent(click)
    })
    return click.defaultPrevented
  }

  it('does not leave the tooltip open after clicking a week with the mouse', async () => {
    const { container, link } = await renderChart()
    expect(await press(link, 'mouse')).toBe(false)
    expect(container.querySelector('.chart-tooltip')).toBeNull()
  })

  it('shows the tooltip on the first tap and jumps on the second', async () => {
    const { container, link } = await renderChart()
    expect(await press(link, 'touch')).toBe(true)
    expect(container.querySelector('.chart-tooltip')!.textContent).toContain('Week 5')
    expect(await press(link, 'touch')).toBe(false)
  })
})
