export interface SpotifyTrack {
  id: string
  name: string
  artists: Array<{ name: string }>
  album: { name: string; images: Array<{ url: string }> }
  preview_url: string | null
}

async function get<T>(url: string, token: string): Promise<T> {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) throw new Error(`Spotify ${res.status}`)
  return res.json() as Promise<T>
}

type TracksPage = { items: Array<{ track: SpotifyTrack }>; next: string | null }

export async function fetchLikedSongs(token: string, max = 200): Promise<SpotifyTrack[]> {
  const tracks: SpotifyTrack[] = []
  let url: string | null = 'https://api.spotify.com/v1/me/tracks?limit=50'

  while (url && tracks.length < max) {
    const data: TracksPage = await get<TracksPage>(url, token)
    tracks.push(...data.items.map((i: { track: SpotifyTrack }) => i.track))
    url = data.next
  }

  return tracks
}

export async function fetchLyrics(artist: string, title: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
    )
    if (!res.ok) return null
    const data = await res.json() as { lyrics?: string }
    return data.lyrics ?? null
  } catch {
    return null
  }
}

export function lyricsSnippet(raw: string): string {
  const lines = raw.split('\n').map(l => l.trim()).filter(l => l.length > 8)
  if (lines.length < 3) return lines.join('\n')
  const start = Math.min(Math.floor(lines.length * 0.25), lines.length - 4)
  return lines.slice(start, start + 4).join('\n')
}
