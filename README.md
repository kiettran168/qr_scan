# QR Scanner

Vue 3 app that scans the generator's **Embedded data** QR codes and shows tên, xuất xứ, ngày mua
and the thumbnail photo. It also recognises plain links and text. It runs as a web page **and** as a
native Android/iOS app (Capacitor 8), from the same code.

- In the native app, scanning uses Google ML Kit, which copes much better with dense codes.
- In a browser, scanning uses the camera and jsQR, or a photo you pick.

## Build the native app

Requirements: Node 22+. For Android: Android Studio 2025.2.1 or newer plus an Android SDK
(API 24+). For iOS: a Mac with Xcode 26+ and CocoaPods.

```bash
npm install
npm run build
npx cap add android                              # once
npx cap add ios --packagemanager CocoaPods       # once, Mac only (ML Kit needs CocoaPods, not SPM)
npm run sync                                     # build web, copy to native, apply native settings
```

`npm run sync` also runs `scripts/patch-native.mjs`, which adds the camera permission and ML Kit
settings to `AndroidManifest.xml`, `Info.plist` and the `Podfile`. It's safe to run again.

Before shipping, change `appId` (`com.example.qrscanner`) in `capacitor.config.json`.

### Test on an Android phone

1. On the phone: Settings -> About phone -> tap *Build number* 7 times, then enable
   *USB debugging* in Developer options. Plug it in.
2. `npm run android` builds, installs and launches it on the phone.

No cable? Build an APK and send it to the phone:

```bash
cd android && ./gradlew assembleDebug
# android/app/build/outputs/apk/debug/app-debug.apk  (allow "install unknown apps" on the phone)
```

The first scan on Android downloads a small Google scanner module, so the phone needs internet
once. The phone also needs Google Play Services (emulators need a "Google Play" image).

### Test on an iPhone

1. `npm run ios`, or `npx cap open ios` and press Run in Xcode.
2. In Xcode, under *Signing & Capabilities*, pick your Apple ID as the Team. A free account works,
   but the app expires after 7 days.

### After changing the web code

`npm run sync`, then run again from Android Studio / Xcode (or `npm run android` / `npm run ios`).

## Test in a browser (no native build)

```bash
npm run dev
```

Open the `Network:` address (https) on your phone and accept the certificate warning, since phones only
allow camera access on HTTPS. "Take photo" and "Choose image" work without camera permission.
Dense codes decode more reliably from a still photo than from live video.

## Files

```
capacitor.config.json              app id/name, web build folder
scripts/patch-native.mjs           camera permission + ML Kit settings for Android/iOS
src/utils/nativeScan.js            ML Kit scanning (installs Android module, asks iOS permission)
src/components/NativeScanner.vue   "Scan with camera" button inside the app
src/components/CameraScanner.vue   live camera for browsers
src/utils/parse.js                 QR text -> record / link / text
```
