import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_LOAD_WEIGHTS,
  DEFAULT_PACES,
  loadChartView,
  loadLoadWeights,
  loadPaces,
  parsePace,
  parseWeight,
  saveChartView,
  saveLoadWeights,
  savePaces,
} from './settings'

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

describe('parseWeight', () => {
  it('reads whole and decimal weights from 0 to 20', () => {
    expect(parseWeight('4')).toBe(4)
    expect(parseWeight(' 2.5 ')).toBe(2.5)
    expect(parseWeight('0')).toBe(0)
  })

  it('rejects anything else', () => {
    for (const text of ['', '-1', 'abc', '2,5', '21']) {
      expect(parseWeight(text)).toBeUndefined()
    }
  })
})

describe('stored settings', () => {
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

  it('stores load weights separately from paces', () => {
    const store = stubStorage()
    saveLoadWeights({ ...DEFAULT_LOAD_WEIGHTS, threshold: 4.5 })
    expect(loadLoadWeights()).toEqual({ ...DEFAULT_LOAD_WEIGHTS, threshold: 4.5 })
    expect(loadPaces()).toEqual(DEFAULT_PACES)
    expect(Object.keys(store)).toEqual(['loadWeights'])
  })

  it('remembers the chosen chart, defaulting to load', () => {
    stubStorage()
    expect(loadChartView()).toBe('load')
    saveChartView('intensity')
    expect(loadChartView()).toBe('intensity')

    stubStorage({ chartView: 'something else' })
    expect(loadChartView()).toBe('load')

    vi.stubGlobal('localStorage', undefined)
    expect(loadChartView()).toBe('load')
    expect(() => saveChartView('load')).not.toThrow()
  })
})
