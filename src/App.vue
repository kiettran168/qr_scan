<script setup>
import { ref, onMounted } from 'vue'
import CameraScanner from './components/CameraScanner.vue'
import NativeScanner from './components/NativeScanner.vue'
import ResultCard from './components/ResultCard.vue'
import { isNative } from './utils/nativeScan.js'
import { decodeFile } from './utils/decode.js'
import { parseScan } from './utils/parse.js'
import { isTrustedHost, fetchLive, downgradeUnknownRef } from './utils/live.js'
import { encodeFragment } from './utils/format.js'

const native = isNative() // true inside the Android/iOS app

// When a normal camera opens a sticker address in the browser, this page is the viewer.
const viewerUrl = /\/r\/[A-Za-z0-9_-]+\/?$/.test(window.location.pathname) ? window.location.href : null

const result = ref(null) // { parsed, bytes }
const live = ref(null) // fresh data from the server, if reachable
const checking = ref(false)
const error = ref('')
const busy = ref(false)
let ticket = 0

async function show(text, sameOrigin = false) {
  error.value = ''
  const parsed = downgradeUnknownRef(parseScan(text), sameOrigin)
  result.value = { parsed, bytes: new TextEncoder().encode(text).length }
  live.value = null
  checking.value = false
  const mine = ++ticket

  // Show the printed snapshot immediately, then try to improve on it.
  if (!parsed.id || !parsed.origin) return
  if (!sameOrigin && !isTrustedHost(parsed.origin)) return
  checking.value = true
  const data = await fetchLive(parsed.origin, parsed.id)
  if (mine !== ticket) return // the user already moved on
  live.value = data
  checking.value = false
}

function again() {
  if (viewerUrl) {
    window.location.href = import.meta.env.BASE_URL
    return
  }
  ticket++
  result.value = null
  live.value = null
  checking.value = false
}

async function onFile(e) {
  const file = e.target.files[0]
  e.target.value = '' // allow picking the same file again
  if (!file) return
  error.value = ''
  busy.value = true
  try {
    const text = await decodeFile(file)
    if (text) show(text)
    else error.value = 'No QR code found in that image. Try a sharper, closer photo.'
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}

// Lets you check the display side without scanning anything.
function trySample() {
  const fields = {
    name: 'Sản phẩm mẫu',
    origin: 'Việt Nam',
    purchaseDate: '2026-12-03',
    maintenance: 'Thay lọc mỗi 6 tháng\nLần gần nhất: 03/06/2026',
  }
  show(`https://qr.example.vn/r/demo2026#${encodeFragment(fields)}`)
}

onMounted(() => {
  if (viewerUrl) show(viewerUrl, true)
})
</script>

<template>
  <main class="container">
    <header class="appbar">
      <div class="logo">QR</div>
      <div>
        <h1>QR Scanner</h1>
        <p>Read product QR codes</p>
      </div>
    </header>

    <ResultCard
      v-if="result"
      :result="result"
      :live="live"
      :checking="checking"
      :again-label="viewerUrl ? 'Open the scanner' : 'Scan another'"
      @again="again"
    />

    <p v-else-if="viewerUrl" class="muted center">Loading…</p>

    <template v-else>
      <section class="card">
        <h2>Scan a code</h2>
        <p class="muted">Hold steady, with the whole code inside the frame.</p>
        <NativeScanner v-if="native" @result="show" />
        <CameraScanner v-else @result="show" />
      </section>

      <section class="card">
        <h2>Or use a photo</h2>
        <p class="muted">Works without camera permission, and a still photo often reads dense codes better.</p>
        <div class="row">
          <label v-if="!native" class="button secondary grow-btn">
            Take photo
            <input type="file" accept="image/*" capture="environment" hidden @change="onFile" />
          </label>
          <label class="button secondary grow-btn">
            Choose image
            <input type="file" accept="image/*" hidden @change="onFile" />
          </label>
        </div>
        <p v-if="busy" class="muted">Reading…</p>
        <p v-if="error" class="error">{{ error }}</p>
      </section>

      <p class="center"><button class="linklike" @click="trySample">Show a sample result</button></p>
    </template>
  </main>
</template>
