// The contract for what is printed inside a sticker QR code.
//
//   https://<your-domain>/r/<id>#v=1&t=<text>
//
//   id  permanent, short, random. It never changes and is never reused.
//   v   format version. Never change what an existing version means; add a new version instead.
//   t   base64url of UTF-8 JSON {"n": name, "o": origin, "d": purchase date YYYY-MM-DD, "m": maintenance}
//
// Older stickers may also end in "&i=<thumbnail>". That part is ignored (photos were removed).
// Everything after "#" stays on the phone: browsers never send it to a server.
// This file is identical in the generator and the scanner app. Keep both copies in sync.

export const FORMAT_VERSION = 1

// field name -> key inside "t". To add a field, add a NEW unused letter. Never reuse one.
const SHORT = { name: 'n', origin: 'o', purchaseDate: 'd', maintenance: 'm' }

const enc = new TextEncoder()
const dec = new TextDecoder()

export function toBase64Url(bytes) {
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function fromBase64Url(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** Build the part after "#". `fields` uses the long names (name, origin, ...). */
export function encodeFragment(fields) {
  const t = {}
  for (const [long, short] of Object.entries(SHORT)) if (fields[long]) t[short] = fields[long]
  return `v=${FORMAT_VERSION}&t=${toBase64Url(enc.encode(JSON.stringify(t)))}`
}

/** Read the part after "#". Returns { fields } or null if it isn't a version we understand. */
export function decodeFragment(hash) {
  const params = new URLSearchParams(String(hash).replace(/^#/, ''))
  if (params.get('v') !== String(FORMAT_VERSION)) return null
  const tParam = params.get('t')
  if (!tParam || !/^[A-Za-z0-9_-]+$/.test(tParam)) return null

  let t
  try {
    t = JSON.parse(dec.decode(fromBase64Url(tParam)))
  } catch {
    return null
  }
  if (!t || typeof t.n !== 'string') return null

  const fields = {}
  for (const [long, short] of Object.entries(SHORT)) if (typeof t[short] === 'string') fields[long] = t[short]
  return { fields }
}
