<template>
  <el-tooltip v-if="names.length" placement="top" :trigger="['hover', 'focus']" :show-after="150">
    <template #content>
      <ul class="model-files-list" aria-label="打印模型文件">
        <li v-for="(name, index) in names" :key="index">{{ name }}</li>
      </ul>
    </template>
    <span class="model-files-summary" tabindex="0">
      <span class="model-files-first">{{ names[0] }}</span>
      <span v-if="names.length > 1" class="model-files-count">共 {{ names.length }} 个</span>
    </span>
  </el-tooltip>
  <span v-else>—</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ files?: string[]; fileName?: string | null }>()
const names = computed(() => props.files?.length ? props.files : (props.fileName ? [props.fileName] : []))
</script>

<style scoped>
.model-files-summary { display: flex; align-items: center; gap: 6px; cursor: help; }
.model-files-first { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.model-files-count { flex: none; color: var(--el-text-color-secondary); font-size: 12px; }
.model-files-list {
  margin: 0;
  padding: 0;
  list-style: none;
  max-width: min(440px, 80vw);
  max-height: min(280px, 50vh);
  overflow: auto;
  overflow-wrap: anywhere;
}
.model-files-list li + li { margin-top: 4px; }
</style>
