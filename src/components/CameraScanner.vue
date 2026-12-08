<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { decodeFrame } from '../utils/decode.js'

const emit = defineEmits(['result'])

const video = ref(null)
const active = ref(false)
const error = ref('')

let stream = null
let raf = 0
let lastTry = 0
let canvas = null
let ctx = null

async function start() {
  error.value = ''
  if (!navigator.mediaDevices?.getUserMedia) {
    error.value =
      'The camera needs a secure (HTTPS) page. Use "Take photo" below, or open this app over HTTPS.'
    return
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false,
    })
    video.value.srcObject = stream
    await video.value.play()
    canvas = document.createElement('canvas')
    ctx = canvas.getContext('2d', { willReadFrequently: true })
    active.value = true
    tick()
  } catch (e) {
    stop()
    error.value = e.name === 'NotAllowedError' ? 'Camera permission was denied.' : e.message
  }
}

function tick() {
  const v = video.value
  const now = performance.now()
  // Decoding a big frame is heavy: try ~4 times per second.
  if (v && v.readyState === v.HAVE_ENOUGH_DATA && now - lastTry > 250) {
    lastTry = now
    canvas.width = v.videoWidth
    canvas.height = v.videoHeight
    ctx.drawImage(v, 0, 0)
    const text = decodeFrame(ctx.getImageData(0, 0, canvas.width, canvas.height))
    if (text) {
      stop()
      emit('result', text)
      return
    }
  }
  raf = requestAnimationFrame(tick)
}

function stop() {
  cancelAnimationFrame(raf)
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  active.value = false
}

onBeforeUnmount(stop)
</script>

<template>
  <div>
    <div v-show="active" class="viewfinder">
      <video ref="video" playsinline muted />
      <div class="frame" />
    </div>
    <div class="row">
      <button v-if="!active" class="block" @click="start">Start camera</button>
      <button v-else class="secondary block" @click="stop">Stop camera</button>
    </div>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>
