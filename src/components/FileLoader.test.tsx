// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { FileLoader } from './FileLoader'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.innerHTML = ''
})

async function renderLoader() {
  const onLoad = vi.fn()
  const onError = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  await act(async () => createRoot(container).render(<FileLoader onLoad={onLoad} onError={onError} />))
  return { input: container.querySelector<HTMLInputElement>('input[type="file"]')!, onLoad, onError }
}

/** Simulates picking `file` in the file input. */
async function pick(input: HTMLInputElement, file: File) {
  Object.defineProperty(input, 'files', { value: [file], configurable: true })
  await act(async () => {
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

it('loads a picked file and clears the input so the same file can be picked again', async () => {
  const { input, onLoad } = await renderLoader()
  // A file input's value is the picked file's path; browsers only fire `change` again once it's cleared.
  let value = 'C:\\fakepath\\plan.ics'
  Object.defineProperty(input, 'value', {
    get: () => value,
    set: (v: string) => {
      value = v
    },
    configurable: true,
  })
  await pick(input, new File(['BEGIN:VCALENDAR'], 'plan.ics'))
  expect(onLoad).toHaveBeenCalledWith('BEGIN:VCALENDAR', 'plan.ics')
  expect(value).toBe('')
})

it('reports a file the browser cannot read', async () => {
  const { input, onLoad, onError } = await renderLoader()
  const file = new File([''], 'moved.ics')
  file.text = () => Promise.reject(new Error('NotFoundError'))
  await pick(input, file)
  expect(onLoad).not.toHaveBeenCalled()
  expect(onError).toHaveBeenCalledWith('Could not read moved.ics: NotFoundError')
})
