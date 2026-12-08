<script setup>
import { computed } from 'vue'

const props = defineProps({ result: Object })
defineEmits(['again'])

const LABELS = { origin: 'Xuất xứ', purchaseDate: 'Ngày mua' }

// 2026-12-03 -> 03/12/2026
function show(key, value) {
  const m = key === 'purchaseDate' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value
}

const parsed = computed(() => props.result.parsed)
const details = computed(() =>
  parsed.value.kind === 'record'
    ? Object.entries(parsed.value.fields).filter(([k]) => k !== 'name')
    : [],
)
const initial = computed(() => (parsed.value.fields?.name || '?').charAt(0).toUpperCase())
</script>

<template>
  <section class="card result">
    <template v-if="parsed.kind === 'record'">
      <div class="hero">
        <img v-if="parsed.image" :src="parsed.image" class="photo" alt="Decoded photo" />
        <div v-else class="photo placeholder">{{ initial }}</div>
        <div>
          <p class="eyebrow">Tên</p>
          <h2>{{ parsed.fields.name }}</h2>
        </div>
      </div>
      <dl class="rows">
        <div v-for="[key, value] in details" :key="key" class="row-item">
          <dt>{{ LABELS[key] || key }}</dt>
          <dd>{{ show(key, value) }}</dd>
        </div>
      </dl>
      <p class="chips">
        <span class="chip">{{ result.bytes }} bytes</span>
        <span class="chip">{{ parsed.image ? 'thumbnail included' : 'no thumbnail' }}</span>
      </p>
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
      <button class="secondary block" @click="$emit('again')">Scan another</button>
    </div>
  </section>
</template>
