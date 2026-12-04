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
</script>

<template>
  <section class="card">
    <template v-if="parsed.kind === 'record'">
      <img v-if="parsed.image" :src="parsed.image" class="photo" alt="Decoded photo" />
      <h2>{{ parsed.fields.name }}</h2>
      <dl>
        <template v-for="[key, value] in details" :key="key">
          <dt>{{ LABELS[key] || key }}</dt>
          <dd>{{ show(key, value) }}</dd>
        </template>
      </dl>
      <p class="muted">
        Decoded from {{ result.bytes }} bytes{{ parsed.image ? ', including an embedded thumbnail' : '' }}.
      </p>
    </template>

    <template v-else-if="parsed.kind === 'link'">
      <h2>Link</h2>
      <p class="mono">{{ parsed.url }}</p>
      <a class="button" :href="parsed.url" target="_blank" rel="noopener noreferrer">Open link</a>
    </template>

    <template v-else>
      <h2>Text</h2>
      <p class="mono">{{ parsed.text }}</p>
    </template>

    <div class="row">
      <button @click="$emit('again')">Scan another</button>
    </div>
  </section>
</template>
