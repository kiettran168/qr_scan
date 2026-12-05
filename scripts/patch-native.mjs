// Applies the native settings the ML Kit scanner needs. Safe to run repeatedly
// (it only changes things that are missing). Usage: node scripts/patch-native.mjs [projectRoot]
import fs from 'node:fs'
import path from 'node:path'

const root = process.argv[2] || process.cwd()
const rel = (...p) => path.join(root, ...p)

function patchFile(file, label, fn) {
  if (!fs.existsSync(file)) return false
  const before = fs.readFileSync(file, 'utf8')
  const after = fn(before)
  if (after !== before) {
    fs.writeFileSync(file, after)
    console.log(`patched  ${label}`)
  } else {
    console.log(`ok       ${label} (already set)`)
  }
  return true
}

// ---------- Android ----------
const manifest = rel('android/app/src/main/AndroidManifest.xml')
if (
  !patchFile(manifest, 'AndroidManifest.xml', (xml) => {
    if (!xml.includes('android.permission.CAMERA')) {
      xml = xml.replace('</manifest>', '    <uses-permission android:name="android.permission.CAMERA" />\n</manifest>')
    }
    if (!xml.includes('com.google.mlkit.vision.DEPENDENCIES')) {
      xml = xml.replace(
        /(<application\b[^>]*>)/,
        '$1\n        <meta-data android:name="com.google.mlkit.vision.DEPENDENCIES" android:value="barcode_ui"/>',
      )
    }
    return xml
  })
) {
  console.log('skipped  Android (run: npx cap add android)')
}

// ---------- iOS ----------
const iosDir = rel('ios')
if (fs.existsSync(iosDir)) {
  patchFile(rel('ios/App/App/Info.plist'), 'Info.plist (camera text)', (plist) => {
    if (plist.includes('NSCameraUsageDescription')) return plist
    const at = plist.lastIndexOf('</dict>')
    if (at === -1) return plist
    const entry =
      '\t<key>NSCameraUsageDescription</key>\n\t<string>The camera is used to scan QR codes.</string>\n'
    return plist.slice(0, at) + entry + plist.slice(at)
  })

  const podfile = rel('ios/App/Podfile')
  if (
    !patchFile(podfile, 'Podfile (iOS 15.5)', (txt) =>
      txt.replace(/platform :ios, '([\d.]+)'/, (m, v) => (parseFloat(v) < 15.5 ? "platform :ios, '15.5'" : m)),
    )
  ) {
    console.log(
      'WARNING  no Podfile: this iOS project uses Swift Package Manager, but the ML Kit plugin needs\n' +
        '         CocoaPods. Delete the ios/ folder and run: npx cap add ios --packagemanager CocoaPods',
    )
  }
}
