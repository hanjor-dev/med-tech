<template>
  <el-dialog
    v-model="dialogVisible"
    title="在图像上选取部位区域"
    width="400px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="onClosed"
  >
    <div class="picker-tip">在图像上按住鼠标拖动框选区域，松开后确认</div>
    <div
      class="image-wrap"
      ref="wrapRef"
      @mousedown="onMouseDown"
    >
      <img
        ref="imgRef"
        :src="imageSrc"
        alt="人体图"
        draggable="false"
        @load="onImageLoad"
      />
      <!-- 已选区域或正在拖动的区域 -->
      <div
        v-if="displayRect"
        class="selection-rect"
        :style="rectStyle"
      />
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="clearSelection">清除选区</el-button>
        <el-button type="primary" @click="confirmSelection">确认选区</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue';

export interface NormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    imageSrc: string;
    /** 初始选区，JSON 或 NormalizedRect */
    initialRect?: string | NormalizedRect | null;
  }>(),
  { initialRect: null }
);

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'confirm', rect: NormalizedRect): void;
}>();

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});

const wrapRef = ref<HTMLElement | null>(null);
const imgRef = ref<HTMLImageElement | null>(null);

/** 图像在容器内的显示宽高（与 getBoundingClientRect 一致） */
const displaySize = ref({ width: 0, height: 0 });
/** 当前选区（归一化 0-1），用于显示和确认 */
const currentRect = ref<NormalizedRect | null>(null);
/** 拖动起点（归一化） */
const dragStart = ref<{ x: number; y: number } | null>(null);
/** 拖动终点（归一化） */
const dragEnd = ref<{ x: number; y: number } | null>(null);

const displayRect = computed(() => {
  if (dragStart.value && dragEnd.value) {
    const x = Math.min(dragStart.value.x, dragEnd.value.x);
    const y = Math.min(dragStart.value.y, dragEnd.value.y);
    const w = Math.abs(dragEnd.value.x - dragStart.value.x);
    const h = Math.abs(dragEnd.value.y - dragStart.value.y);
    if (w < 0.01 || h < 0.01) return null;
    return { x, y, w, h };
  }
  return currentRect.value;
});

const rectStyle = computed(() => {
  const r = displayRect.value;
  if (!r) return {};
  return {
    left: r.x * 100 + '%',
    top: r.y * 100 + '%',
    width: r.w * 100 + '%',
    height: r.h * 100 + '%',
  };
});

function parseInitialRect(): NormalizedRect | null {
  const v = props.initialRect;
  if (!v) return null;
  if (typeof v === 'string') {
    try {
      const o = JSON.parse(v) as NormalizedRect;
      if (typeof o.x === 'number' && typeof o.y === 'number' && typeof o.w === 'number' && typeof o.h === 'number') {
        return o;
      }
    } catch {
      return null;
    }
  } else if (typeof v === 'object' && v !== null && 'x' in v && 'y' in v && 'w' in v && 'h' in v) {
    return v as NormalizedRect;
  }
  return null;
}

function onImageLoad() {
  if (!imgRef.value) return;
  const rect = imgRef.value.getBoundingClientRect();
  displaySize.value = { width: rect.width, height: rect.height };
  // 若 watch 触发时图片尚未加载，此刻补上 currentRect 初始化
  if (!currentRect.value) {
    currentRect.value = parseInitialRect();
  }
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      currentRect.value = parseInitialRect();
      dragStart.value = null;
      dragEnd.value = null;
      if (imgRef.value) {
        const rect = imgRef.value.getBoundingClientRect();
        displaySize.value = { width: rect.width, height: rect.height };
      }
    }
  }
);

function getNormalized(e: MouseEvent): { x: number; y: number } | null {
  if (!imgRef.value || !wrapRef.value) return null;
  const imgRect = imgRef.value.getBoundingClientRect();
  const x = (e.clientX - imgRect.left) / imgRect.width;
  const y = (e.clientY - imgRect.top) / imgRect.height;
  if (x < 0 || x > 1 || y < 0 || y > 1) return null;
  return { x, y };
}

function onMouseDown(e: MouseEvent) {
  const n = getNormalized(e);
  if (!n) return;
  e.preventDefault();
  dragStart.value = n;
  dragEnd.value = null;
  const onMouseMove = (e2: MouseEvent) => {
    dragEnd.value = getNormalized(e2) || dragEnd.value;
  };
  const onMouseUp = () => {
    document.removeEventListener('mousemove', onMouseMove as any);
    document.removeEventListener('mouseup', onMouseUp);
    if (dragStart.value && dragEnd.value) {
      const x = Math.min(dragStart.value.x, dragEnd.value.x);
      const y = Math.min(dragStart.value.y, dragEnd.value.y);
      const w = Math.abs(dragEnd.value.x - dragStart.value.x);
      const h = Math.abs(dragEnd.value.y - dragStart.value.y);
      if (w >= 0.01 && h >= 0.01) {
        currentRect.value = { x, y, w, h };
      }
    }
    dragStart.value = null;
    dragEnd.value = null;
  };
  document.addEventListener('mousemove', onMouseMove as any);
  document.addEventListener('mouseup', onMouseUp);
}

function clearSelection() {
  currentRect.value = null;
  dragStart.value = null;
  dragEnd.value = null;
}

function confirmSelection() {
  if (currentRect.value) {
    emit('confirm', currentRect.value);
    dialogVisible.value = false;
  }
}

function onClosed() {
  currentRect.value = null;
  dragStart.value = null;
  dragEnd.value = null;
}
</script>

<style lang="scss" scoped>
.picker-tip {
  margin-bottom: 12px;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}
.image-wrap {
  position: relative;
  display: inline-block;
  width: 300px;
  line-height: 0;
  user-select: none;
  img {
    display: block;
    max-width: 300px;
    height: auto;
    margin: 0 auto;
  }
}
.selection-rect {
  position: absolute;
  border: 2px solid var(--el-color-primary);
  background: rgba(64, 158, 255, 0.2);
  pointer-events: none;
  box-sizing: border-box;
}
</style>
