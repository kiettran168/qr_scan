import jsQR from 'jsqr'

/** Decode one frame (ImageData). Returns the QR text or null. */
export function decodeFrame(imageData, tryInverted = false) {
  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: tryInverted ? 'attemptBoth' : 'dontInvert',
  })
  return code ? code.data : null
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not open that image'))
    img.src = src
  })
}

/**
 * Decode a QR code from a photo/screenshot. Phone photos are huge, and very
 * dense codes sometimes only decode at a particular size, so try a few.
 */
export async function decodeFile(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    for (const maxSide of [2400, 1600, 1000]) {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
      canvas.width = Math.round(img.naturalWidth * scale)
      canvas.height = Math.round(img.naturalHeight * scale)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const text = decodeFrame(ctx.getImageData(0, 0, canvas.width, canvas.height), true)
      if (text) return text
    }
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}
