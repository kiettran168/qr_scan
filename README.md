# QR Scanner (companion to qr-vue-app)

A small Vue 3 web app that scans a QR code and shows what's inside. It decodes the
generator's **Embedded data** codes (tên, xuất xứ, ngày mua and the thumbnail photo) and also
recognises plain links and text. Everything runs on the phone, with no server needed.

## Test it on your phone (2 minutes)

```bash
npm install
npm run dev
```

1. Put your phone on the same Wi-Fi as your computer.
2. Vite prints a `Network:` address like `https://192.168.1.20:5173/`. Open it on the phone.
3. The browser warns about the certificate (it's self-signed). Choose
   *Advanced -> Proceed*. This is needed because phones only allow camera access on HTTPS.
4. In the generator app, save an entry, switch to **Embedded data**, and show the QR code
   on your computer screen.
5. Tap **Start camera** on the phone and point it at the screen.

No camera or HTTPS trouble? Use **Take photo** / **Choose image** instead, which works
on plain HTTP and needs no permission. You can also download the generator's PNG, send it
to the phone, and pick it with *Choose image*. **Show a sample result** checks the display
side without scanning.

### Tips for dense codes
An embedded code with a photo thumbnail is very dense. If the live camera struggles:
- make the QR as large as possible on screen and hold the phone steady, 20-30 cm away;
- or use *Take photo* (a full-resolution still decodes more reliably than video);
- or lower `MAX_PAYLOAD_BYTES` in the generator's `src/utils/payload.js` (e.g. 1200). The
  thumbnail gets smaller, but the code gets much easier to scan.

## Put it online (real HTTPS, no self-signed warning)

```bash
npm run build
```

Drag the `dist/` folder onto Netlify Drop, or publish it with GitHub Pages / Cloudflare
Pages. Open the URL on any phone. Because it's all static, nothing else is needed.

## Turn it into a real installable app later

The same code can be wrapped with [Capacitor](https://capacitorjs.com):

```bash
npm i @capacitor/core @capacitor/cli
npx cap init qr-scanner com.example.qrscanner --web-dir=dist
npm run build
npm i @capacitor/android && npx cap add android
npx cap sync && npx cap open android
```

The camera needs the `CAMERA` permission in the Android manifest (and
`NSCameraUsageDescription` on iOS). Check the Capacitor docs for current details.

## Files

```
src/utils/parse.js        QR text -> record / link / text (the embedded format lives here)
src/utils/decode.js       jsQR wrapper for video frames and photos
src/components/CameraScanner.vue   live camera loop
src/components/ResultCard.vue      shows the decoded result
src/App.vue                        screen + photo fallback
```
