<script setup>
import { computed } from 'vue'

const props = defineProps({
  result: Object, // { parsed, bytes }
  live: Object, // fresh data from the server, or null
  checking: Boolean,
  againLabel: { type: String, default: 'Scan another' },
})
defineEmits(['again'])

const LABELS = { origin: 'Xuất xứ', purchaseDate: 'Ngày mua', maintenance: 'Maintenance' }

// 2026-12-03 -> 03/12/2026
function show(key, value) {
  const m = key === 'purchaseDate' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value
}

const parsed = computed(() => props.result.parsed)
// Prefer fresh server data; otherwise what is printed in the code.
const rec = computed(() => props.live || (parsed.value.kind === 'record' ? parsed.value : null))
const details = computed(() =>
  rec.value ? Object.entries(rec.value.fields).filter(([k]) => k !== 'name') : [],
)
const source = computed(() =>
  props.live ? 'Updated from server' : props.checking ? 'Checking for updates…' : 'Read from the code',
)
</script>

<template>
  <section class="card result">
    <template v-if="rec">
      <p class="eyebrow">Tên</p>
      <h2>{{ rec.fields.name }}</h2>
      <dl class="rows">
        <div v-for="[key, value] in details" :key="key" class="row-item">
          <dt>{{ LABELS[key] || key }}</dt>
          <dd>{{ show(key, value) }}</dd>
        </div>
      </dl>
      <p class="chips">
        <span class="chip" :class="{ good: live }">{{ source }}</span>
        <span v-if="!live" class="chip">{{ result.bytes }} bytes</span>
      </p>
    </template>

    <template v-else-if="parsed.kind === 'ref'">
      <p class="eyebrow">Link only</p>
      <p class="muted">
        This code holds just a web address.
        {{ checking ? 'Loading the details…' : 'The details load when you are online and the server is reachable.' }}
      </p>
      <p class="mono">{{ parsed.url }}</p>
      <a class="button block" :href="parsed.url" target="_blank" rel="noopener noreferrer">Open link</a>
    </template>

    <template v-else-if="parsed.kind === 'link'">
      <p class="eyebrow">Link</p>
      <p class="mono">{{ parsed.url }}</p>
      <a class="button block" :href="parsed.url" target="_blank" rel="noopener noreferrer">Open link</a>
    </template>

    <template v-else>
      <p class="eyebrow">Text</p>
      <p class="mono">{{ parsed.text }}</p>
    </template>

    <div class="row">
      <button class="secondary block" @click="$emit('again')">{{ againLabel }}</button>
    </div>
  </section>
</template>
