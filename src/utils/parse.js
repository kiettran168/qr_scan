import { decodeFragment } from './format.js'

// A sticker address looks like https://<domain>/r/<id>#v=1&t=...&i=...
// The address may sit under a path prefix (for example user.github.io/<repo>/r/<id>).
const STICKER_PATH = /\/r\/([A-Za-z0-9_-]{4,64})\/?$/

/**
 * Turns the raw text found in a QR code into something displayable.
 *
 *  record  data we can show right now: a sticker code with its snapshot, or an old JSON code.
 *          Sticker records also carry `id` and `origin` so fresh data can be fetched.
 *  ref     a sticker address with no snapshot ("link only"): the details live on the server.
 *  link    any other web address.
 *  text    anything else.
 */
export function parseScan(text) {
  const t = String(text).trim()

  // Old format: {"v":1,"name":"..."} (cannot be redirected, but still readable)
  if (t.startsWith('{')) {
    try {
      const obj = JSON.parse(t)
      if (obj && obj.v === 1 && typeof obj.name === 'string') {
        const { v, img, ...fields } = obj // photos are no longer shown: "img" is ignored
        return { kind: 'record', id: null, fields }
      }
    } catch {
      /* not valid JSON, fall through */
    }
  }

  if (/^https?:\/\/\S+$/i.test(t)) {
    let url
    try {
      url = new URL(t)
    } catch {
      return { kind: 'text', text: t }
    }
    const m = STICKER_PATH.exec(url.pathname)
    if (m) {
      const snapshot = decodeFragment(url.hash)
      if (snapshot) return { kind: 'record', id: m[1], origin: url.origin, url: t, ...snapshot }
      return { kind: 'ref', id: m[1], origin: url.origin, url: t }
    }
    return { kind: 'link', url: t }
  }

  return { kind: 'text', text: t }
}
