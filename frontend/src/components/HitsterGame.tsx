import { useState, useEffect, useRef, useCallback } from 'react'
import { initiateAuth, handleCallback, getToken, clearAuth } from '../lib/spotifyAuth'
import { fetchLikedSongs, fetchLyrics, lyricsSnippet, type SpotifyTrack } from '../lib/spotifyApi'

type Mode = 'title' | 'artist' | 'lyrics'
type Phase = 'setup' | 'loading' | 'ready' | 'answered' | 'finished' | 'error'

interface Round {
  track: SpotifyTrack
  mode: Mode
  options: string[]
  correct: string
  snippet?: string
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

function pickN<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n)
}

async function buildRound(tracks: SpotifyTrack[], played: Set<string>): Promise<Round | null> {
  const pool = tracks.filter(t => !played.has(t.id))
  if (pool.length === 0) return null

  const track = pool[Math.floor(Math.random() * pool.length)]
  const others = tracks.filter(t => t.id !== track.id)
  const modes: Mode[] = ['title', 'artist', 'lyrics']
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
    const wrongs = pickN(others, 3).map(t => t.name)
    options = shuffle([...wrongs, correct])
  }

  return { track, mode, options, correct, snippet }
}

export function HitsterGame({ onExit }: { onExit: () => void }) {
  const [phase, setPhase] = useState<Phase>(() => {
    if (new URLSearchParams(window.location.search).has('code')) return 'loading'
    return getToken() ? 'loading' : 'setup'
  })
  const [clientId, setClientId] = useState(() => localStorage.getItem('hitster_cid') ?? '')
  const [errMsg, setErrMsg] = useState('')
  const [tracks, setTracks] = useState<SpotifyTrack[]>([])
  const [played, setPlayed] = useState<Set<string>>(new Set())
  const [score, setScore] = useState(0)
  const [round, setRound] = useState<Round | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Handle OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const err = params.get('error')
    if (err) { setErrMsg('Spotify access was denied.'); setPhase('error'); return }
    if (code) {
      handleCallback(code)
        .then(() => setPhase('loading'))
        .catch(e => { setErrMsg(String(e.message)); setPhase('error') })
    }
  }, [])

  // Load liked songs
  useEffect(() => {
    if (phase !== 'loading') return
    const token = getToken()
    if (!token) { clearAuth(); setPhase('setup'); return }

    fetchLikedSongs(token)
      .then(all => {
        const playable = all.filter(t => t.preview_url)
        if (playable.length < 4) {
          setErrMsg('Need at least 4 liked songs with Spotify previews available.')
          setPhase('error')
          return
        }
        setTracks(playable)
        setPhase('ready')
      })
      .catch(e => {
        if (String(e).includes('401')) { clearAuth(); setPhase('setup') }
        else { setErrMsg(String(e)); setPhase('error') }
      })
  }, [phase])

  // Build round when ready and no active round
  const nextRound = useCallback((trackList: SpotifyTrack[], playedSet: Set<string>) => {
    buildRound(trackList, playedSet).then(r => {
      if (!r) { setPhase('finished'); return }
      setRound(r)
      setPicked(null)
      setProgress(0)
    })
  }, [])

  useEffect(() => {
    if (phase === 'ready' && !round && tracks.length > 0) {
      nextRound(tracks, played)
    }
  }, [phase, round, tracks, played, nextRound])

  // Audio lifecycle
  useEffect(() => {
    if (!round?.track.preview_url || round.mode === 'lyrics') return
    const audio = new Audio(round.track.preview_url)
    audio.volume = 0.75
    audioRef.current = audio

    const onTime = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0)
    const onEnd = () => { setPlaying(false); setProgress(1) }
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('ended', onEnd)
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))

    return () => {
      audio.pause()
      audio.src = ''
      audioRef.current = null
      setPlaying(false)
    }
  }, [round])

  const togglePlay = () => {
    const a = audioRef.current
    if (!a) return
    if (playing) { a.pause(); setPlaying(false) }
    else { a.play().then(() => setPlaying(true)) }
  }

  const answer = (i: number) => {
    if (picked !== null || !round) return
    setPicked(i)
    audioRef.current?.pause()
    setPlaying(false)
    if (round.options[i] === round.correct) setScore(s => s + 1)
    setPhase('answered')
  }

  const advance = () => {
    if (!round) return
    setPlayed(p => new Set([...p, round.track.id]))
    setRound(null)
    setPhase('ready')
  }

  const restart = () => {
    setScore(0)
    setPlayed(new Set())
    setRound(null)
    setPhase('ready')
  }

  const login = async () => {
    const id = clientId.trim()
    if (!id) return
    localStorage.setItem('hitster_cid', id)
    await initiateAuth(id)
  }

  // ── Screens ──────────────────────────────────────────────────────────────

  if (phase === 'setup') {
    const redirectUri = `${window.location.origin}/hitster`
    return (
      <div className="fixed inset-0 bg-[#0d0d12] flex flex-col items-center justify-center p-8 gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="text-5xl">🎵</span>
          <h1 className="text-3xl font-bold text-white">Hitster × Spotify</h1>
          <p className="text-gray-500 text-sm">Guess your liked songs — title, artist, or lyrics</p>
        </div>

        <div className="w-full max-w-md bg-white/5 rounded-2xl p-6 flex flex-col gap-3 text-sm text-gray-400 border border-white/10">
          <p className="text-white font-semibold mb-1">One-time Spotify setup</p>
          <p>1. Go to <span className="text-purple-400">developer.spotify.com</span> → <em>Create app</em></p>
          <p>2. Add this exact <strong className="text-white">Redirect URI</strong> in your app settings:</p>
          <code className="bg-black/40 text-green-400 px-3 py-2 rounded-lg text-xs break-all select-all border border-white/10">
            {redirectUri}
          </code>
          <p>3. Paste your <strong className="text-white">Client ID</strong> below and connect.</p>
        </div>

        <div className="w-full max-w-md flex flex-col gap-3">
          <input
            className="bg-white/10 text-white placeholder-gray-600 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-purple-600 font-mono text-sm"
            placeholder="Spotify Client ID (e.g. 4b3c2a1d…)"
            value={clientId}
            onChange={e => setClientId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && login()}
          />
          <button
            onClick={login}
            disabled={!clientId.trim()}
            className="bg-[#6B27BF] hover:bg-[#5a20a0] disabled:opacity-40 text-white font-bold py-3 rounded-xl transition-colors"
          >
            Connect Spotify
          </button>
          <button onClick={onExit} className="text-gray-600 hover:text-gray-400 text-sm transition-colors pt-1">
            ← Back
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'loading') {
    return (
      <div className="fixed inset-0 bg-[#0d0d12] flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Loading your liked songs…</p>
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div className="fixed inset-0 bg-[#0d0d12] flex flex-col items-center justify-center gap-6 p-8 text-center">
        <span className="text-5xl">😕</span>
        <p className="text-white max-w-sm">{errMsg}</p>
        <div className="flex gap-3">
          <button
            onClick={() => { clearAuth(); setPhase('setup') }}
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl text-sm transition-colors"
          >
            Try again
          </button>
          <button onClick={onExit} className="text-gray-600 hover:text-gray-400 text-sm">
            ← Back
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'finished') {
    const total = played.size
    const pct = total > 0 ? Math.round((score / total) * 100) : 0
    return (
      <div className="fixed inset-0 bg-[#0d0d12] flex flex-col items-center justify-center gap-8 p-8 text-center">
        <span className="text-6xl">{pct >= 70 ? '🏆' : pct >= 40 ? '🎵' : '🎤'}</span>
        <div className="flex flex-col gap-2">
          <p className="text-white text-2xl font-bold">Game Over!</p>
          <p className="text-gray-400">
            You scored{' '}
            <span className="text-purple-400 font-bold text-xl">{score}</span>
            {' '}out of{' '}
            <span className="text-white font-bold">{total}</span>
          </p>
          {pct >= 70 && <p className="text-green-400 text-sm">You know your music!</p>}
        </div>
        <div className="flex gap-3">
          <button
            onClick={restart}
            className="bg-[#6B27BF] hover:bg-[#5a20a0] text-white font-bold px-8 py-3 rounded-xl transition-colors"
          >
            Play again
          </button>
          <button
            onClick={onExit}
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl text-sm transition-colors"
          >
            Exit
          </button>
        </div>
      </div>
    )
  }

  // ── Main game (ready | answered) ─────────────────────────────────────────

  const isAnswered = phase === 'answered'
  const albumImg = round?.track.album.images[0]?.url

  const modeLabel =
    round?.mode === 'title' ? 'Guess the song title' :
    round?.mode === 'artist' ? 'Guess the artist' :
    'Name the song from these lyrics'

  return (
    <div className="fixed inset-0 bg-[#0d0d12] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-lg">🎵</span>
          <span className="text-white font-bold">Hitster</span>
          <span className="text-gray-700 text-xs ml-2">{tracks.length} songs loaded</span>
        </div>
        <div className="flex items-center gap-5">
          <div className="text-sm">
            <span className="text-gray-500">Round </span>
            <span className="text-gray-300">{played.size + 1}</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-500">Score </span>
            <span className="text-white font-bold text-lg">{score}</span>
          </div>
          <button
            onClick={() => { audioRef.current?.pause(); onExit() }}
            className="text-gray-600 hover:text-gray-400 text-sm transition-colors"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Game content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-6 gap-6 max-w-xl mx-auto w-full overflow-y-auto">
        {round ? (
          <>
            {/* Track info row */}
            <div className="flex items-center gap-5 w-full">
              {albumImg && (
                <img
                  src={albumImg}
                  alt="album"
                  className={`w-24 h-24 rounded-xl object-cover shadow-lg flex-shrink-0 transition-all duration-500 ${isAnswered ? '' : 'blur-md'}`}
                />
              )}
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-xs text-purple-400 uppercase tracking-widest font-semibold">{modeLabel}</span>
                {isAnswered ? (
                  <>
                    <p className="text-white font-semibold truncate">{round.track.name}</p>
                    <p className="text-gray-500 text-sm truncate">
                      {round.track.artists.map(a => a.name).join(', ')}
                    </p>
                    <p className="text-gray-700 text-xs truncate">{round.track.album.name}</p>
                  </>
                ) : (
                  <>
                    {round.mode === 'artist' && (
                      <p className="text-gray-300 text-sm">{round.track.name}</p>
                    )}
                    {round.mode === 'title' && (
                      <p className="text-gray-300 text-sm">
                        by {round.track.artists.map(a => a.name).join(', ')}
                      </p>
                    )}
                    {round.mode === 'lyrics' && (
                      <p className="text-gray-600 text-xs">No audio — identify from the lyrics below</p>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Lyrics card */}
            {round.mode === 'lyrics' && round.snippet && (
              <div className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5">
                <p className="text-gray-300 italic text-sm leading-relaxed whitespace-pre-line">
                  "{round.snippet}"
                </p>
              </div>
            )}

            {/* Audio player */}
            {round.mode !== 'lyrics' && round.track.preview_url && (
              <div className="w-full flex items-center gap-4">
                <button
                  onClick={togglePlay}
                  className="w-12 h-12 bg-[#6B27BF] hover:bg-[#5a20a0] rounded-full flex items-center justify-center text-white transition-colors flex-shrink-0 shadow-lg"
                >
                  {playing ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" rx="1"/>
                      <rect x="14" y="4" width="4" height="16" rx="1"/>
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5,3 20,12 5,21"/>
                    </svg>
                  )}
                </button>
                <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-purple-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
                <span className="text-gray-700 text-xs flex-shrink-0">0:30 preview</span>
              </div>
            )}

            {/* Options grid */}
            <div className="w-full grid grid-cols-2 gap-3">
              {round.options.map((opt, i) => {
                const isCorrect = opt === round.correct
                const isSelected = picked === i
                let cls = 'py-4 px-5 rounded-xl text-sm font-medium text-left leading-tight transition-all border cursor-pointer '
                if (!isAnswered) {
                  cls += 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-purple-500/50 text-white'
                } else if (isCorrect) {
                  cls += 'bg-green-500/15 border-green-500 text-green-300'
                } else if (isSelected) {
                  cls += 'bg-red-500/15 border-red-500 text-red-300'
                } else {
                  cls += 'bg-white/3 border-white/5 text-gray-600 cursor-default'
                }
                return (
                  <button key={i} className={cls} onClick={() => answer(i)} disabled={isAnswered}>
                    <span className="mr-1.5 opacity-40">{['A', 'B', 'C', 'D'][i]}.</span>
                    {opt}
                  </button>
                )
              })}
            </div>

            {/* Result + next */}
            {isAnswered && (
              <div className="flex flex-col items-center gap-4">
                {picked !== null && round.options[picked] === round.correct ? (
                  <p className="text-green-400 font-semibold text-lg">✓ Correct! +1 point</p>
                ) : (
                  <p className="text-red-400 font-semibold">
                    ✗ The answer was: <span className="text-white">{round.correct}</span>
                  </p>
                )}
                <button
                  onClick={advance}
                  className="bg-[#6B27BF] hover:bg-[#5a20a0] text-white font-bold px-10 py-3 rounded-xl transition-colors"
                >
                  Next Round →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        )}
      </div>
    </div>
  )
}
