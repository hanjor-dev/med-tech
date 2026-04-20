<template>
  <div class="body-part-selector" ref="wrapRef">
    <!-- 部位标签列表 -->
    <div class="part-tags-wrap" v-if="parts.length">
      <div class="part-tags-scroll">
        <el-tag
          v-for="part in parts"
          :key="part.id"
          :type="selectedId === part.id ? 'primary' : 'info'"
          :effect="selectedId === part.id ? 'dark' : 'light'"
          class="part-tag"
          :class="{ 'part-tag--selected': selectedId === part.id }"
          @click="selectPart(part)"
        >
          {{ part.name }}
        </el-tag>
      </div>
    </div>
    <el-empty v-else-if="!loading" description="暂无可选部位" :image-size="60" />

    <!-- 人体图片 + 可点击区域 + 选中高亮 -->
    <div
      class="body-image-wrap"
      ref="imageWrapRef"
    >
      <img
        ref="imgRef"
        :src="imageSrc"
        alt="人体图"
        draggable="false"
        class="body-image"
        :class="{ 'is-clickable': !!selectedId }"
        @click="onImageClick"
      >

      <!-- 所有有 scope 的部位矩形 -->
      <div
        v-for="rect in allRects"
        :key="rect.partId"
        class="body-rect"
        :class="{
          'body-rect--selected': rect.partId === selectedId,
          'body-rect--other': rect.partId !== selectedId && selectedId !== null,
        }"
        :style="getRectStyle(rect.rect)"
      >
        <!-- debug: {{ rect.partName }} => raw: {{ parts.find(p => p.id === rect.partId)?.scope }} parsed: {{ JSON.stringify(rect.rect) }} -->
      </div>

      <!-- 当前选中部位名称标签 -->
      <div
        v-if="selectedPart && selectedRect"
        class="selected-label"
        :style="getLabelStyle(selectedRect)"
      >
        {{ selectedPart.name }}
      </div>
    </div>

    <div v-if="loading" class="loading-wrap">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载部位数据...</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { Loading } from '@element-plus/icons-vue';
import { bodyPartList } from '@/api/bodyPart';
import { parsePartImageLocation } from '@/utils/partImageLocation';

interface PartItem {
  id: number;
  name: string;
  scope?: string;
}

interface RectEntry {
  partId: number;
  partName: string;
  rect: { x: number; y: number; w: number; h: number } | null;
}

const props = withDefaults(
  defineProps<{
    modelValue: number | null;
    imageSrc?: string;
  }>(),
  {
    modelValue: null,
    imageSrc: new URL('@/assets/image/human.png', import.meta.url).href,
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', v: number | null): void;
  (e: 'select', part: PartItem | null): void;
}>();

const loading = ref(false);
const parts = ref<PartItem[]>([]);
const imageWrapRef = ref<HTMLElement | null>(null);
const imgRef = ref<HTMLImageElement | null>(null);

const selectedId = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});

const selectedPart = computed(() =>
  parts.value.find(p => p.id === selectedId.value) ?? null
);

const selectedRect = computed(() => {
  if (!selectedPart.value?.scope) return null;
  return parsePartImageLocation(selectedPart.value.scope);
});

// 所有有 scope 的部位矩形
const allRects = computed<RectEntry[]>(() => {
  const result = parts.value
    .map(p => {
      const parsed = parsePartImageLocation(p.scope ?? '');
      if (parsed) {
        console.log('[DEBUG scope]', p.name, '| raw:', p.scope, '| parsed:', JSON.stringify(parsed));
      }
      return { partId: p.id, partName: p.name, rect: parsed };
    })
    .filter(e => e.rect !== null) as RectEntry[];
  console.log('[DEBUG allRects count]', result.length);
  return result;
});

function getRectStyle(r: { x: number; y: number; w: number; h: number } | null) {
  if (!r) return {};
  const style = {
    left: r.x * 100 + '%',
    top: r.y * 100 + '%',
    width: r.w * 100 + '%',
    height: r.h * 100 + '%',
  };
  console.log('[DEBUG getRectStyle]', JSON.stringify(r), '=>', JSON.stringify(style));
  return style;
}

function getLabelStyle(r: { x: number; y: number; w: number; h: number }) {
  return {
    left: (r.x + r.w / 2) * 100 + '%',
    top: (r.y + r.h / 2) * 100 + '%',
    transform: 'translate(-50%, -50%)',
  };
}

function selectPart(part: PartItem) {
  selectedId.value = part.id;
  emit('select', part);
}

function onImageClick(e: MouseEvent) {
  if (!imgRef.value || !parts.value.length) return;
  const rect = imgRef.value.getBoundingClientRect();
  const nx = (e.clientX - rect.left) / rect.width;
  const ny = (e.clientY - rect.top) / rect.height;
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

  const hit = allRects.value.find(({ rect: r }) => {
    if (!r) return false;
    return (
      nx >= r.x &&
      nx <= r.x + r.w &&
      ny >= r.y &&
      ny <= r.y + r.h
    );
  });

  if (hit) {
    selectedId.value = hit.partId;
    emit('select', parts.value.find(p => p.id === hit.partId) ?? null);
  }
}

onMounted(async () => {
  try {
    loading.value = true;
    const data = await bodyPartList();
    parts.value = data.map(p => ({
      id: p.id,
      name: p.name,
      scope: p.scope,
    }));
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.body-part-selector {
  width: 100%;
}

// ── 部位标签 ──
.part-tags-wrap {
  margin-bottom: 12px;
  overflow: hidden;

  .part-tags-scroll {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    max-height: 120px;
    overflow-y: auto;
    padding: 2px;
  }

  .part-tag {
    cursor: pointer;
    font-size: 13px;
    transition: all 0.2s;

    &--selected {
      font-weight: 600;
    }
  }
}

// ── 人体图区域 ──
.body-image-wrap {
  position: relative;
  display: inline-block;
  //width: 300px;
  line-height: 0;
  user-select: none;
  overflow: hidden;

  img.body-image {
    display: block;
    max-width: 300px;
    height: auto;
    margin: 0 auto;
    cursor: default;

    &.is-clickable {
      cursor: crosshair;
    }
  }
}

// ── 部位矩形 ──
.body-rect {
  position: absolute;
  border: 2px solid rgba(64, 158, 255, 0.6);
  background: rgba(64, 158, 255, 0.12);
  pointer-events: none;
  box-sizing: border-box;
  transition: border-color 0.2s, background 0.2s;

  &--selected {
    border-color: #409eff;
    background: rgba(64, 158, 255, 0.3);
    box-shadow: 0 0 8px rgba(64, 158, 255, 0.5);
  }

  &--other {
    border-color: rgba(64, 158, 255, 0.3);
    background: rgba(64, 158, 255, 0.06);
  }
}

// ── 选中部位名称标签 ──
.selected-label {
  position: absolute;
  background: #409eff;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  z-index: 10;
}

// ── 加载状态 ──
.loading-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  padding: 12px 0;
  justify-content: center;
}
</style>
