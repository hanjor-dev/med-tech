<template>
  <div class="product-models">
    <span class="product-models__label">打印模型<span v-if="names.length > 1">（{{ names.length }}）</span></span>
    <ul v-if="names.length" aria-label="打印模型">
      <li v-for="(name, index) in names" :key="index">{{ name }}</li>
    </ul>
    <span v-else>—</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ files?: string[]; fileName?: string | null }>()
const names = computed(() => props.files?.length ? props.files : (props.fileName ? [props.fileName] : []))
</script>

<style scoped>
.product-models { display: flex; align-items: baseline; gap: 6px; font-size: 12px; line-height: 1.5; color: #475569; }
.product-models__label { flex: none; color: #64748b; font-weight: 600; }
.product-models ul { min-width: 0; margin: 0; padding: 0; list-style: none; overflow-wrap: anywhere; }
</style>
