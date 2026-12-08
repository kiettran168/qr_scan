<script setup>
import { ref } from 'vue'
import CameraScanner from './components/CameraScanner.vue'
import NativeScanner from './components/NativeScanner.vue'
import ResultCard from './components/ResultCard.vue'
import { isNative } from './utils/nativeScan.js'
import { decodeFile } from './utils/decode.js'
import { parseScan } from './utils/parse.js'

const native = isNative() // true inside the Android/iOS app
const result = ref(null) // { parsed, bytes }
const error = ref('')
const busy = ref(false)

function show(text) {
  error.value = ''
  result.value = { parsed: parseScan(text), bytes: new TextEncoder().encode(text).length }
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
  const c = document.createElement('canvas')
  c.width = c.height = 48
  const g = c.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 48, 48)
  grad.addColorStop(0, '#2563eb')
  grad.addColorStop(1, '#10b981')
  g.fillStyle = grad
  g.fillRect(0, 0, 48, 48)
  const img = c.toDataURL('image/jpeg', 0.5).split(',')[1]
  show(JSON.stringify({ v: 1, name: 'Sản phẩm mẫu', origin: 'Việt Nam', purchaseDate: '2026-12-03', img }))
}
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

    <ResultCard v-if="result" :result="result" @again="result = null" />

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
