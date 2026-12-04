/**
 * Turns the raw text found in a QR code into something displayable.
 *
 * Understands the "embedded" format produced by the generator app:
 *   {"v":1,"name":"...","email":"...","img":"<base64 JPEG>"}
 * Also recognises plain links and falls back to raw text.
 */
export function parseScan(text) {
  const t = String(text).trim()

  if (t.startsWith('{')) {
    try {
      const obj = JSON.parse(t)
      if (obj && obj.v === 1 && typeof obj.name === 'string') {
        const { v, img, ...fields } = obj
        const validImg = typeof img === 'string' && /^[A-Za-z0-9+/=]+$/.test(img)
        return {
          kind: 'record',
          fields,
          image: validImg ? `data:image/jpeg;base64,${img}` : null,
        }
      }
    } catch {
      /* not valid JSON, fall through */
    }
  }

  if (/^https?:\/\/\S+$/i.test(t)) return { kind: 'link', url: t }
  return { kind: 'text', text: t }
}
