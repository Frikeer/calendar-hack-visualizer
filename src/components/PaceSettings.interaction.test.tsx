// @vitest-environment happy-dom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it } from 'vitest'
import type { LoadWeights } from '../plan/trainingLoad'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES } from '../settings'
import { PaceSettings } from './PaceSettings'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let saved: LoadWeights | undefined

function Harness() {
  const [weights, setWeights] = useState(DEFAULT_LOAD_WEIGHTS)
  return (
    <PaceSettings
      paces={DEFAULT_PACES}
      weights={weights}
      onPacesChange={() => {}}
      onWeightsChange={(next) => {
        saved = next
        setWeights(next)
      }}
    />
  )
}

/** Types into a React-controlled input the way a browser would. */
function type(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

afterEach(() => {
  document.body.innerHTML = ''
})

it('keeps the same input while a multi-character weight is typed', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  await act(async () => createRoot(container).render(<Harness />))

  const input = container.querySelector<HTMLInputElement>('input[aria-label="Threshold load weight"]')!
  for (const text of ['2', '2.', '2.5']) await act(async () => type(input, text))

  // The first keystroke is already a valid weight; the input must not be replaced when it saves.
  expect(input.isConnected).toBe(true)
  expect(input.value).toBe('2.5')
  expect(saved?.threshold).toBe(2.5)
})
