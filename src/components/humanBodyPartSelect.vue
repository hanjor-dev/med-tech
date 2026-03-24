<template>
  <div class="human-body-part-select" ref="wrapRef">
    <img
      ref="imgRef"
      :src="imageSrc"
      alt="人体图"
      draggable="false"
      class="body-image"
      @click="onImageClick"
    />
    <!-- 可选：高亮当前选中部位区域 -->
    <div
      v-if="highlightPart && highlightRect"
      class="highlight-rect"
      :style="highlightRectStyle"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue';
import { parsePartImageLocation, findPartByNormalizedPoint } from '@/utils/partImageLocation';

export interface PartItem {
  id?: string;
  name?: string;
  code?: string;
  imageLocation?: string | null;
  [key: string]: unknown;
}

const props = withDefaults(
  defineProps<{
    imageSrc: string;
    parts: PartItem[];
    /** 当前选中的部位（用于高亮） */
    selectedPart?: PartItem | null;
  }>(),
  { selectedPart: null }
);

const emit = defineEmits<{
  (e: 'select', part: PartItem | null): void;
}>();

const wrapRef = ref<HTMLElement | null>(null);
const imgRef = ref<HTMLImageElement | null>(null);

const highlightPart = computed(() => props.selectedPart);

const highlightRect = computed(() => {
  const p = highlightPart.value;
  if (!p?.imageLocation) return null;
  return parsePartImageLocation(p.imageLocation);
});

const highlightRectStyle = computed(() => {
  const r = highlightRect.value;
  if (!r) return {};
  return {
    left: r.x * 100 + '%',
    top: r.y * 100 + '%',
    width: r.w * 100 + '%',
    height: r.h * 100 + '%',
  };
});

function onImageClick(e: MouseEvent) {
  if (!imgRef.value || !props.parts.length) return;
  const rect = imgRef.value.getBoundingClientRect();
  const nx = (e.clientX - rect.left) / rect.width;
  const ny = (e.clientY - rect.top) / rect.height;
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
  const part = findPartByNormalizedPoint(nx, ny, props.parts);
  emit('select', part ?? null);
}
</script>

<style lang="scss" scoped>
.human-body-part-select {
  position: relative;
  display: inline-block;
  cursor: pointer;
  line-height: 0;
  .body-image {
    display: block;
    max-width: 100%;
    height: auto;
    vertical-align: middle;
  }
  .highlight-rect {
    position: absolute;
    left: 0;
    top: 0;
    border: 2px solid var(--el-color-primary);
    background: rgba(64, 158, 255, 0.25);
    pointer-events: none;
    box-sizing: border-box;
  }
}
</style>
