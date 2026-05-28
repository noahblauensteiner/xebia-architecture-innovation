import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  loadHistory, saveResult, personalBest,
  shuffle, pickN, buildRound,
  type GameRecord,
} from '../hitsterUtils'
import type { SpotifyTrack } from '../spotifyApi'

// ── localStorage helpers ──────────────────────────────────────────────────

describe('loadHistory', () => {
  beforeEach(() => localStorage.clear())

  it('returns empty array when nothing stored', () => {
    expect(loadHistory()).toEqual([])
  })

  it('returns parsed records', () => {
    const records: GameRecord[] = [{ score: 8, total: 10, ts: 1000 }]
    localStorage.setItem('hitster_history', JSON.stringify(records))
    expect(loadHistory()).toEqual(records)
  })

  it('returns empty array on corrupt data', () => {
    localStorage.setItem('hitster_history', 'not-json{{{')
    expect(loadHistory()).toEqual([])
  })
})

describe('saveResult', () => {
  beforeEach(() => localStorage.clear())

  it('saves a new result and returns it first', () => {
    const history = saveResult(7, 10)
    expect(history[0]).toMatchObject({ score: 7, total: 10 })
    expect(history[0].ts).toBeGreaterThan(0)
  })

  it('prepends to existing history', () => {
    saveResult(5, 10)
    const history = saveResult(9, 10)
    expect(history[0].score).toBe(9)
    expect(history[1].score).toBe(5)
  })

  it('keeps at most 5 records', () => {
    for (let i = 0; i < 7; i++) saveResult(i, 10)
    expect(loadHistory()).toHaveLength(5)
  })
})

describe('personalBest', () => {
  it('returns null for empty history', () => {
    expect(personalBest([])).toBeNull()
  })

  it('returns the single record', () => {
    const r: GameRecord = { score: 6, total: 10, ts: 0 }
    expect(personalBest([r])).toEqual(r)
  })

  it('picks the record with the highest ratio', () => {
    const low: GameRecord  = { score: 8, total: 20, ts: 0 } // 40%
    const high: GameRecord = { score: 9, total: 10, ts: 0 } // 90%
    const mid: GameRecord  = { score: 5, total: 10, ts: 0 } // 50%
    expect(personalBest([low, high, mid])).toEqual(high)
  })
})

// ── Array utilities ───────────────────────────────────────────────────────

describe('shuffle', () => {
  it('returns same elements in any order', () => {
    const arr = [1, 2, 3, 4, 5]
    const result = shuffle(arr)
    expect(result).toHaveLength(arr.length)
    expect(result.sort()).toEqual([...arr].sort())
  })

  it('does not mutate the original', () => {
    const arr = [1, 2, 3]
    shuffle(arr)
    expect(arr).toEqual([1, 2, 3])
  })
})

describe('pickN', () => {
  it('returns exactly n items', () => {
    expect(pickN([1, 2, 3, 4, 5], 3)).toHaveLength(3)
  })

  it('returns all items when n >= length', () => {
    expect(pickN([1, 2], 5)).toHaveLength(2)
  })

  it('returns subset of the source', () => {
    const src = [10, 20, 30, 40, 50]
    const result = pickN(src, 3)
    result.forEach(v => expect(src).toContain(v))
  })
})

// ── buildRound ────────────────────────────────────────────────────────────

function makeTrack(id: string, name: string, artist: string): SpotifyTrack {
  return {
    id,
    name,
    artists: [{ name: artist }],
    album: { name: 'Album', images: [{ url: 'http://img' }] },
    preview_url: `http://preview/${id}`,
  }
}

const TRACKS: SpotifyTrack[] = [
  makeTrack('1', 'Song One', 'Artist A'),
  makeTrack('2', 'Song Two', 'Artist B'),
  makeTrack('3', 'Song Three', 'Artist C'),
  makeTrack('4', 'Song Four', 'Artist D'),
  makeTrack('5', 'Song Five', 'Artist E'),
]

describe('buildRound', () => {
  beforeEach(() => {
    // lyrics.ovh fetch — make it fail so mode falls back to 'title'
    vi.stubGlobal('fetch', async () => ({ ok: false }))
  })

  it('returns null when all tracks are played', async () => {
    const played = new Set(TRACKS.map(t => t.id))
    const round = await buildRound(TRACKS, played)
    expect(round).toBeNull()
  })

  it('does not pick a played track', async () => {
    const played = new Set(['1', '2', '3', '4'])
    const round = await buildRound(TRACKS, played)
    expect(round).not.toBeNull()
    expect(round!.track.id).toBe('5')
  })

  it('includes the correct answer in options', async () => {
    const round = await buildRound(TRACKS, new Set())
    expect(round).not.toBeNull()
    expect(round!.options).toContain(round!.correct)
  })

  it('provides exactly 4 options', async () => {
    const round = await buildRound(TRACKS, new Set())
    expect(round!.options).toHaveLength(4)
  })

  it('sets correct to track name for title mode', async () => {
    // Force title mode by making lyrics fail (already stubbed) and controlling random
    vi.spyOn(Math, 'random').mockReturnValue(0) // mode index 0 = 'title'
    const round = await buildRound(TRACKS, new Set())
    if (round!.mode === 'title') {
      expect(round!.correct).toBe(round!.track.name)
    }
    vi.restoreAllMocks()
  })
})
