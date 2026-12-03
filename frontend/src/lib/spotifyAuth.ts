function base64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let str = ''
  for (const b of bytes) str += String.fromCharCode(b)
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function randomVerifier(): string {
  const buf = new Uint8Array(32)
  crypto.getRandomValues(buf)
  return base64url(buf.buffer)
}

async function codeChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return base64url(hash)
}

// Spotify tokens are opaque alphanumeric strings (optionally containing '-' and '_');
// validate before persisting values obtained from a remote response to browser storage.
const TOKEN_PATTERN = /^[A-Za-z0-9_-]+$/

export async function initiateAuth(clientId: string): Promise<void> {
  const verifier = randomVerifier()
  const challenge = await codeChallenge(verifier)
  sessionStorage.setItem('hitster_verifier', verifier)

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: `${window.location.origin}/hitster`,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: 'user-library-read',
  })
  window.location.href = `https://accounts.spotify.com/authorize?${params}`
}

export async function handleCallback(code: string): Promise<void> {
  const verifier = sessionStorage.getItem('hitster_verifier') ?? ''
  const clientId = localStorage.getItem('hitster_cid') ?? ''

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${window.location.origin}/hitster`,
      code_verifier: verifier,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as Record<string, string>
    throw new Error(err.error_description ?? `Token exchange failed (${res.status})`)
  }

  const data = await res.json() as { access_token: string; refresh_token?: string; expires_in: number }
  if (!TOKEN_PATTERN.test(data.access_token)) {
    throw new Error('Received an invalid access token from Spotify.')
  }
  localStorage.setItem('hitster_token', data.access_token)
  localStorage.setItem('hitster_token_exp', String(Date.now() + data.expires_in * 1000))
  if (data.refresh_token && TOKEN_PATTERN.test(data.refresh_token)) {
    localStorage.setItem('hitster_refresh', data.refresh_token)
  }

  window.history.replaceState({}, '', window.location.pathname)
}

export function getToken(): string | null {
  const token = localStorage.getItem('hitster_token')
  const exp = Number(localStorage.getItem('hitster_token_exp') ?? 0)
  return token && Date.now() < exp - 30_000 ? token : null
}

export function clearAuth(): void {
  localStorage.removeItem('hitster_token')
  localStorage.removeItem('hitster_token_exp')
  localStorage.removeItem('hitster_refresh')
  sessionStorage.removeItem('hitster_verifier')
}
