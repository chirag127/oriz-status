import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

/*
 * The watchlist store must degrade gracefully when Firebase env is absent.
 * We force the no-config path with stubEnv (rather than depending on ambient
 * .env state on the dev machine / CI), then assert firestoreReady() is false
 * and load/save become safe no-ops instead of throwing or hitting the network.
 */
describe('watchlist store (Firebase env forced absent)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('PUBLIC_FIREBASE_API_KEY', '')
    vi.stubEnv('PUBLIC_FIREBASE_PROJECT_ID', '')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reports not-ready without PUBLIC_FIREBASE_* config', async () => {
    const { firestoreReady } = await import('../src/lib/watchlist')
    expect(firestoreReady()).toBe(false)
  })

  it('loadWatchlist returns an empty array instead of throwing', async () => {
    const { loadWatchlist } = await import('../src/lib/watchlist')
    await expect(loadWatchlist('user_123')).resolves.toEqual([])
  })

  it('saveWatchlist resolves as a no-op instead of throwing', async () => {
    const { saveWatchlist } = await import('../src/lib/watchlist')
    await expect(saveWatchlist('user_123', ['me', 'blog'])).resolves.toBeUndefined()
  })
})

describe('live watchlist status response', () => {
  it.each([null, undefined, 42, 'bad', [], {}, { services: null }, { services: {} }])('rejects malformed envelopes: %j', async (data) => {
    const { parseLiveStatus } = await import('../src/lib/watchlist')
    expect(parseLiveStatus(data)).toBeNull()
  })

  it('preserves valid states and zero latency', async () => {
    const { parseLiveStatus } = await import('../src/lib/watchlist')
    expect(parseLiveStatus({ services: [
      { slug: 'a', status: 'up', ms: 0 },
      { slug: 'b', status: 'degraded', ms: 125.5 },
      { slug: 'c', status: 'down', ms: null },
      { slug: 'd', status: 'unknown', ms: 4 },
    ] })).toEqual({
      a: { status: 'up', ms: 0 }, b: { status: 'degraded', ms: 125.5 },
      c: { status: 'down', ms: null }, d: { status: 'unknown', ms: 4 },
    })
  })

  it('skips malformed entries and normalizes invalid values', async () => {
    const { parseLiveStatus } = await import('../src/lib/watchlist')
    expect(parseLiveStatus({ services: [null, 1, {}, { slug: '' }, { slug: 4 },
      { slug: 'a', status: 'invalid', ms: '12' }, { slug: 'b', ms: -1 },
      { slug: 'c', ms: Infinity }, { slug: 'd', ms: NaN },
    ] })).toEqual({ a: { status: 'unknown', ms: null }, b: { status: 'unknown', ms: null },
      c: { status: 'unknown', ms: null }, d: { status: 'unknown', ms: null } })
  })

  it('accepts empty snapshots and treats special slugs as own keys', async () => {
    const { parseLiveStatus } = await import('../src/lib/watchlist')
    expect(parseLiveStatus({ services: [] })).toEqual({})
    const live = parseLiveStatus({ services: [{ slug: '__proto__', status: 'up', ms: 1 }] })!
    expect(Object.getPrototypeOf(live)).toBeNull()
    expect(Object.hasOwn(live, '__proto__')).toBe(true)
    expect(live.__proto__).toEqual({ status: 'up', ms: 1 })
  })
})
