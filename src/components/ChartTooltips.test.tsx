// @vitest-environment happy-dom
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it } from 'vitest'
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
  expect(tooltip.textContent).toContain('fitness (42d)')
  expect(tooltip.textContent).toContain('fatigue (7d)')
  expect(tooltip.textContent).toContain('form (fitness − fatigue: + fresh, − tired)')
})

it('keeps the Volume by intensity tooltip keyed per intensity', async () => {
  const tooltip = await tooltipOf(<VolumeByIntensityChart plan={plan} paces={DEFAULT_PACES} />)
  expect(tooltip.querySelectorAll('.tooltip-row .key')).toHaveLength(3)
})
