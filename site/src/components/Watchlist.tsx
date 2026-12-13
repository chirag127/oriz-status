/*
 * Watchlist — Clerk-gated personal panel (client:load).
 * PUBLIC board stays ungated; this only lets a signed-in user pin channels
 * they care about, persisted to Firestore keyed by their Clerk id. Live
 * lat/status pulled from the same status-api the board polls.
 */
import { useEffect, useState, useCallback } from 'react'
import { SignedIn, SignedOut, SignInButton, useUser } from '@clerk/clerk-react'
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@chirag127/oriz-shell'
import ClerkProvider from './auth/ClerkProvider'
import { loadWatchlist, saveWatchlist, firestoreReady, parseLiveStatus, type Live } from '~/lib/watchlist'

export interface Channel {
  slug: string
  name: string
  url: string
}

const hasClerk = Boolean(import.meta.env.PUBLIC_CLERK_PUBLISHABLE_KEY)

function fmtMs(ms: number | null): string {
  if (ms == null) return '—'
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`
}

function Panel({ channels, apiBase }: { channels: Channel[]; apiBase: string }) {
  const { user, isLoaded } = useUser()
  const [picked, setPicked] = useState<string[]>([])
  const [live, setLive] = useState<Record<string, Live>>({})

  const uid = user?.id ?? null

  useEffect(() => {
    if (!uid || !firestoreReady()) return
    loadWatchlist(uid).then(setPicked).catch(() => {})
  }, [uid])

  useEffect(() => {
    let alive = true
    const pull = async () => {
      try {
        const res = await fetch(`${apiBase}/api/status`, { cache: 'no-store' })
        if (!res.ok) return
        const map = parseLiveStatus(await res.json())
        if (!alive || !map) return
        setLive(map)
      } catch { /* board keeps last known */ }
    }
    pull()
    const id = setInterval(pull, 60_000)
    return () => { alive = false; clearInterval(id) }
  }, [apiBase])

  const toggle = useCallback((slug: string) => {
    setPicked((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
      if (uid) saveWatchlist(uid, next).catch(() => {})
      return next
    })
  }, [uid])

  const pinned = channels.filter((c) => picked.includes(c.slug))

  return (
    <Card className="mt-8">
      <CardHeader className="flex items-center justify-between gap-4">
        <CardTitle className="text-xl font-semibold">Your watchlist</CardTitle>
        <Badge variant="outline">
          {firestoreReady() ? 'synced to your account' : 'sign-in enabled once Firestore key is set'}
        </Badge>
      </CardHeader>
      <CardContent>
      {!isLoaded ? (
        <p className="watch__empty">Loading account…</p>
      ) : pinned.length === 0 ? (
        <p className="watch__empty">
          Pin channels below to keep them one glance away. Watchlist follows you across devices.
        </p>
      ) : (
        <div className="watch__list">
          {pinned.map((c) => {
            const l = live[c.slug] ?? { status: 'unknown', ms: null }
            return (
              <div className="tile" data-status={l.status} key={c.slug}>
                <span className={`lamp${l.status === 'unknown' ? ' pulse' : ''}`} aria-hidden />
                <a className="chan" href={c.url} target="_blank" rel="noopener">{c.name}</a>
                <span className="lat">{fmtMs(l.ms)}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="watch__list" style={{ marginTop: pinned.length ? 20 : 14 }}>
        {channels.map((c) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            key={c.slug}
            className="justify-start aria-pressed:border-primary"
            aria-pressed={picked.includes(c.slug)}
            onClick={() => toggle(c.slug)}
          >
            <span
              className="lamp"
              style={{ width: 8, height: 8, borderRadius: '50%' }}
              aria-hidden
            />
            {c.name}
          </Button>
        ))}
      </div>
      </CardContent>
    </Card>
  )
}

export default function Watchlist({ channels, apiBase }: { channels: Channel[]; apiBase: string }) {
  if (!hasClerk) return null
  return (
    <ClerkProvider>
      <SignedOut>
        <Card className="mt-8">
          <CardHeader className="flex items-center justify-between gap-4">
            <CardTitle className="text-xl font-semibold">Your watchlist</CardTitle>
            <SignInButton mode="modal">
              <Button type="button" size="sm">Sign in</Button>
            </SignInButton>
          </CardHeader>
          <CardContent>
            <p className="watch__empty">
              The board is fully public. Sign in only to pin the channels you watch — synced across devices, keyed to your oriz account.
            </p>
          </CardContent>
        </Card>
      </SignedOut>
      <SignedIn>
        <Panel channels={channels} apiBase={apiBase} />
      </SignedIn>
    </ClerkProvider>
  )
}
