<script setup>
import { ref } from 'vue'
import { scanNative } from '../utils/nativeScan.js'

const emit = defineEmits(['result'])
const busy = ref(false)
const error = ref('')

async function start() {
  error.value = ''
  busy.value = true
  try {
    const text = await scanNative()
    if (text) emit('result', text)
  } catch (e) {
    error.value = e.message || String(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <div class="row">
      <button class="block" :disabled="busy" @click="start">{{ busy ? 'Opening scanner…' : 'Scan with camera' }}</button>
    </div>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>
