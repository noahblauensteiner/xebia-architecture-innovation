import { describe, it, expect } from 'vitest'
import { lyricsSnippet } from '../spotifyApi'

describe('lyricsSnippet', () => {
  const makeLyrics = (n: number) =>
    Array.from({ length: n }, (_, i) => `Line ${i + 1} of the song lyrics here`).join('\n')

  it('returns all lines when fewer than 3 meaningful lines', () => {
    const lyrics = 'Short line one\nShort line two'
    const result = lyricsSnippet(lyrics)
    expect(result).toContain('Short line one')
  })

  it('returns 4 lines for a long lyrics string', () => {
    const result = lyricsSnippet(makeLyrics(20))
    expect(result.split('\n')).toHaveLength(4)
  })

  it('skips very short lines (< 9 chars)', () => {
    const lyrics = 'Ok\nThis is a real lyric line here\nAnother real line here\nYet another line'
    const result = lyricsSnippet(lyrics)
    expect(result).not.toContain('Ok')
  })

  it('starts from roughly 25% into the song (skips intro)', () => {
    const lines = Array.from({ length: 16 }, (_, i) => `Line ${String(i + 1).padStart(2, '0')} long enough`)
    const result = lyricsSnippet(lines.join('\n'))
    // 25% of 16 = line 4; should not start from line 01
    expect(result).not.toMatch(/^Line 01/)
  })

  it('does not throw on empty string', () => {
    expect(() => lyricsSnippet('')).not.toThrow()
  })
})
