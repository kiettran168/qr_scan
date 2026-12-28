// Fresh data from the server named in a sticker's address. The printed snapshot always works
// offline; this only improves on it when the server is reachable.

// Hosts the app may ask for fresh data (hostnames only, comma-separated, set at build time).
// Empty means the app never contacts a server and only reads what is printed in the code.
const trustedHosts = () =>
  String(import.meta.env?.VITE_TRUSTED_HOSTS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

export function isTrustedHost(origin) {
  try {
    return trustedHosts().includes(new URL(origin).hostname.toLowerCase())
  } catch {
    return false
  }
}

/** Returns { fields } with the server's current data, or null (offline, not found, ...). */
export async function fetchLive(origin, id, timeoutMs = 4000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(`${origin}/api/records/${encodeURIComponent(id)}`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) return null
    const rec = await res.json()
    if (!rec || typeof rec.name !== 'string') return null

    const fields = { name: rec.name }
    for (const key of ['origin', 'purchaseDate', 'maintenance']) {
      if (typeof rec[key] === 'string' && rec[key]) fields[key] = rec[key]
    }
    return { fields }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * A bare sticker address (no data after "#") only means something to a server we trust.
 * On any other site (for example a reddit.com/r/<name> link) it is just an ordinary link.
 */
export function downgradeUnknownRef(parsed, sameOrigin = false) {
  if (parsed.kind === 'ref' && !sameOrigin && !isTrustedHost(parsed.origin)) {
    return { kind: 'link', url: parsed.url }
  }
  return parsed
}
