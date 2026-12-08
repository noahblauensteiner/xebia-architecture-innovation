import { fetchLyrics, lyricsSnippet, type SpotifyTrack } from './spotifyApi'

export interface GameRecord {
  score: number
  total: number
  ts: number
}

export type Mode = 'title' | 'artist' | 'lyrics'

export interface Round {
  track: SpotifyTrack
  mode: Mode
  options: string[]
  correct: string
  snippet?: string
}

export function loadHistory(): GameRecord[] {
  try { return JSON.parse(localStorage.getItem('hitster_history') ?? '[]') as GameRecord[] }
  catch { return [] }
}

export function saveResult(score: number, total: number): GameRecord[] {
  const updated = [{ score, total, ts: Date.now() }, ...loadHistory()].slice(0, 5)
  localStorage.setItem('hitster_history', JSON.stringify(updated))
  return updated
}

export function personalBest(history: GameRecord[]): GameRecord | null {
  if (!history.length) return null
  return history.reduce((best, r) => r.score / r.total > best.score / best.total ? r : best, history[0])
}

export function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export function pickN<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n)
}

export async function buildRound(tracks: SpotifyTrack[], played: Set<string>): Promise<Round | null> {
  const pool = tracks.filter(t => !played.has(t.id))
  if (!pool.length) return null

  const track = pool[Math.floor(Math.random() * pool.length)]
  const others = tracks.filter(t => t.id !== track.id)
  // Tracks without a preview can only use lyrics mode (no audio to play)
  const modes: Mode[] = track.preview_url ? ['title', 'artist', 'lyrics'] : ['lyrics']
  let mode = modes[Math.floor(Math.random() * modes.length)]

  let options: string[], correct: string, snippet: string | undefined

  if (mode === 'lyrics') {
    const raw = await fetchLyrics(track.artists[0].name, track.name)
    if (!raw) mode = 'title'
    else snippet = lyricsSnippet(raw)
  }

  if (mode === 'artist') {
    correct = track.artists[0].name
    const candidates = [...new Set(others.map(t => t.artists[0].name))].filter(a => a !== correct)
    const wrongs = pickN(candidates, 3)
    while (wrongs.length < 3) wrongs.push('Unknown Artist')
    options = shuffle([...wrongs.slice(0, 3), correct])
  } else {
    correct = track.name
    options = shuffle([...pickN(others, 3).map(t => t.name), correct])
  }

  return { track, mode, options, correct, snippet }
}
