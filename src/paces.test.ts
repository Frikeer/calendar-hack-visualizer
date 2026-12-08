import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PACES, loadPaces, parsePace, savePaces } from './paces'

describe('parsePace', () => {
  it('reads min:sec per km', () => {
    expect(parsePace('5:30')).toBe(330)
    expect(parsePace(' 4:05 ')).toBe(245)
  })

  it('rejects malformed or implausible paces', () => {
    for (const text of ['', '5', '5:3', '5:60', 'abc', '0:59', '25:00']) {
      expect(parsePace(text)).toBeUndefined()
    }
  })
})

describe('loadPaces / savePaces', () => {
  afterEach(() => vi.unstubAllGlobals())

  function stubStorage(initial: Record<string, string> = {}) {
    const store = { ...initial }
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value
      },
    })
    return store
  }

  it('round-trips saved paces', () => {
    stubStorage()
    savePaces({ ...DEFAULT_PACES, easy: 400 })
    expect(loadPaces()).toEqual({ ...DEFAULT_PACES, easy: 400 })
  })

  it('falls back to defaults for missing, invalid or unreadable data', () => {
    stubStorage({ paces: JSON.stringify({ easy: 'fast', threshold: 280 }) })
    expect(loadPaces()).toEqual({ ...DEFAULT_PACES, threshold: 280 })

    stubStorage({ paces: 'not json' })
    expect(loadPaces()).toEqual(DEFAULT_PACES)

    vi.stubGlobal('localStorage', undefined)
    expect(loadPaces()).toEqual(DEFAULT_PACES)
    expect(() => savePaces(DEFAULT_PACES)).not.toThrow()
  })
})
