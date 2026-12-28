# QR Scanner

Vue 3 app that scans the generator's printed sticker codes and shows tên, xuất xứ, ngày mua and maintenance. It also recognises plain links and text. It runs as a web page **and** as a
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

## No Android Studio? Build the APK on GitHub (free)

`.github/workflows/android-apk.yml` builds the Android app on GitHub's servers, so your computer
only needs Git and a browser.

1. Create a GitHub account and a new empty repository (private is fine), e.g. `qr-scanner`.
2. In this folder (use Git for Windows or GitHub Desktop):
   ```bash
   git init
   git add .
   git commit -m "QR scanner"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/qr-scanner.git
   git push -u origin main
   ```
3. On GitHub open the **Actions** tab. The build starts by itself on each push to `main`
   (or choose *Build Android APK* -> *Run workflow*). It usually takes a few minutes.
4. When it shows a green tick, open the run and download **qr-scanner-debug-apk** under *Artifacts*.
   Unzip it to get `app-debug.apk`.
5. Send the APK to your phone (USB cable, Google Drive, Zalo...), open it, and allow
   *install unknown apps* when asked.

Good to know:
- Each build is signed with a fresh debug key, so **uninstall the old version** before installing a new APK.
- If the build fails, open the failed step in the run log. Usual fixes: change `java-version` in the
  workflow, or raise `minSdkVersion` if Gradle names a number.
- Running `npm install` once on your computer creates `package-lock.json`. Commit it to make builds repeatable.

## Host the web version on GitHub Pages (free)

`.github/workflows/pages.yml` publishes the browser version. Steps:

1. Push the project to GitHub (see above).
2. Repo **Settings -> Pages -> Build and deployment -> Source: GitHub Actions**.
3. Push again, or run *Deploy web version* from the **Actions** tab.

It works at `https://YOUR-NAME.github.io/qr-scanner/` and, for printed stickers, on **your own domain**:
Settings -> Pages -> Custom domain (then add the DNS record GitHub shows you). The workflow detects which
one you use and sets the right base path. It also publishes `404.html`, so addresses like `/r/<id>` open the app.

On a free GitHub account Pages needs a **public** repository (nothing in this project is secret).

## Printed stickers: one code, two stages

The generator prints codes like `https://qr.yourdomain.vn/r/k7x2m9qa#v=1&t=...`
(see the generator's README). This app handles them everywhere:

- **Scanner app (offline):** reads the snapshot after `#`. No internet needed.
- **Normal phone camera:** opens the address, and this web version shows the same data (needs internet).
- **Old JSON codes** printed earlier are still readable.
- The address may have a path in front (`https://user.github.io/repo/r/<id>`); it is still recognised.
- A bare address (no data after `#`) is treated as a sticker only on a host listed in `VITE_TRUSTED_HOSTS`;
  anywhere else it is just a link.
- Live data from the native app needs the server address to be `https://` (Android blocks plain `http://`
  from the app), and the server must allow cross-site reads of `GET /api/records/<id>`. The generator's server does.
- **Stage 2, live data:** once your server is running, set `VITE_TRUSTED_HOSTS` (copy `.env.example` to
  `.env` and commit it). The app then asks that host for fresh data by ID, falls back to the printed
  snapshot when offline, and says which one it is showing. With the default (empty) it never contacts a server.

The printed-code format is defined in `src/utils/format.js`, an identical copy of the generator's file.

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
src/utils/format.js                the printed-code contract (shared with the generator)
src/utils/parse.js                 QR text -> record / ref / link / text
src/utils/live.js                  optional fresh data from a trusted server
src/utils/nativeScan.js            ML Kit scanning (installs Android module, asks iOS permission)
src/components/NativeScanner.vue   "Scan with camera" button inside the app
src/components/CameraScanner.vue   live camera for browsers
src/components/ResultCard.vue      shows the decoded result
src/App.vue                        scanner screen, photo fallback, and the viewer for /r/<id>
```
