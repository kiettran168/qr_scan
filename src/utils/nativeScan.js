import { Capacitor } from '@capacitor/core'

/** True when running inside the Android/iOS app (false in a normal browser). */
export const isNative = () => Capacitor.isNativePlatform()

// Prefer the raw bytes decoded as UTF-8, so Vietnamese characters survive.
// rawValue is only a fallback (the plugin only fills it for UTF-8 codes anyway).
function barcodeText(barcode) {
  if (barcode.bytes?.length) {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(barcode.bytes))
    } catch {
      /* not valid UTF-8, use rawValue */
    }
  }
  return barcode.rawValue ?? barcode.displayValue ?? ''
}

// Android's ready-made scanner screen comes from Google Play Services as a small
// downloadable module. Install it on first use if the phone doesn't have it yet.
async function ensureGoogleModule(BarcodeScanner, State) {
  const { available } = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable()
  if (available) return

  let resolveDone, rejectDone
  const done = new Promise((res, rej) => {
    resolveDone = res
    rejectDone = rej
  })
  const handle = await BarcodeScanner.addListener('googleBarcodeScannerModuleInstallProgress', (e) => {
    if (e.state === State.COMPLETED) resolveDone()
    else if (e.state === State.FAILED || e.state === State.CANCELED) {
      rejectDone(new Error('Could not install the Google scanner module. Check your internet connection.'))
    }
  })
  try {
    await BarcodeScanner.installGoogleBarcodeScannerModule()
    await done
  } finally {
    await handle.remove()
  }
}

/**
 * Open the native scanner (ML Kit) and resolve with the QR text,
 * or null if the user closed it without scanning.
 */
export async function scanNative() {
  // Loaded lazily so the plain web build never pulls this in.
  const { BarcodeScanner, BarcodeFormat, GoogleBarcodeScannerModuleInstallState } = await import(
    '@capacitor-mlkit/barcode-scanning'
  )

  const { supported } = await BarcodeScanner.isSupported()
  if (!supported) throw new Error('This device has no usable camera.')

  if (Capacitor.getPlatform() === 'android') {
    await ensureGoogleModule(BarcodeScanner, GoogleBarcodeScannerModuleInstallState)
  } else {
    // iOS needs the camera permission; Android's Google scanner does not.
    let { camera } = await BarcodeScanner.checkPermissions()
    if (camera !== 'granted' && camera !== 'limited') {
      ;({ camera } = await BarcodeScanner.requestPermissions())
    }
    if (camera !== 'granted' && camera !== 'limited') {
      throw new Error('Camera permission was denied. Enable it in Settings for this app.')
    }
  }

  try {
    const { barcodes } = await BarcodeScanner.scan({
      formats: [BarcodeFormat.QrCode],
      autoZoom: true, // helps with small, dense codes
    })
    return barcodes.length ? barcodeText(barcodes[0]) : null
  } catch (e) {
    if (/cancel/i.test(e?.message || '')) return null // user closed the scanner
    throw e
  }
}
