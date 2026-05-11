<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="720px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="onClosed"
  >
    <div class="part-picker">
      <!-- 左侧：部位列表 -->
      <div class="list-section">
        <div class="section-title">部位列表</div>
        <div class="part-list" v-if="bodyPartConfigs.length">
          <div
            v-for="part in bodyPartConfigs"
            :key="part.code"
            class="part-item"
            :class="{ 'part-item--selected': selectedCode === part.code }"
            @click="selectPart(part)"
          >
            <div class="part-info">
              <span class="part-name">{{ part.bodyName }}</span>
              <span class="part-code">{{ part.code }}</span>
            </div>
            <div class="part-preview">
              <img :src="part.svg" :alt="part.bodyName" class="preview-icon" />
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：人体图区域 -->
      <div class="body-section">
        <div class="body-wrap" ref="wrapRef">
          <!-- SVG 高亮覆盖层（放在图片前面，使用 body-wrap 作为相对定位容器） -->
          <div
            class="heatmap-layer"
            :style="{
              width: imageDisplaySize.width + 'px',
              height: imageDisplaySize.height + 'px'
            }"
          >
            <img
              v-for="part in bodyPartConfigs"
              :key="part.code"
              :src="part.svg"
              :alt="part.bodyName"
              class="part-svg"
              :class="{ 'is-selected': selectedCode === part.code }"
              :style="getSvgStyle(part)"
              @click="onPartClick(part)"
            />
          </div>

          <!-- 基础人体图 -->
          <img
            ref="imgRef"
            :src="bodyImageSrc"
            alt="人体图"
            draggable="false"
            class="body-image"
            @load="onImageLoad"
          />

          <!-- 已选部位标签 -->
          <div
            v-if="selectedPart"
            class="selected-part-label"
            :style="getHoverLabelStyle(selectedPart.code)"
          >
            {{ selectedPart.bodyName }}
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSelection" :disabled="!selectedPart">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue';

// 人体图原始尺寸
const BODY_IMAGE_WIDTH = 1122;
const BODY_IMAGE_HEIGHT = 1402;

// 人体图显示高度（固定值，宽度等比缩放）
const BODY_DISPLAY_HEIGHT = 550;

// 部位配置类型
export interface BodyPartConfig {
  bodyName: string;
  code: string;
  svg: string;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  status?: number;
}

// 部位图片映射
const PART_SVG_MAP: Record<string, string> = {
  HEAD: '/static/image/buwei/head.svg',
  NECK: '/static/image/buwei/neck.svg',
  LEFT_ARM: '/static/image/buwei/leftArm.svg',
  RIGHT_ARM: '/static/image/buwei/rightArm.svg',
  ABDOMEN: '/static/image/buwei/abdomen.svg',
  LEFT_PALM: '/static/image/buwei/leftPalm.svg',
  RIGHT_PALM: '/static/image/buwei/rightPalm.svg',
  LEFT_LEG: '/static/image/buwei/leftLeg.svg',
  RIGHT_LEG: '/static/image/buwei/rightLeg.svg',
  LEFT_FOOT: '/static/image/buwei/leftFoot.svg',
  RIGHT_FOOT: '/static/image/buwei/rightFoot.svg',
  PELVIS: '/static/image/buwei/pelvis.svg',
  SPINE: '/static/image/buwei/spine.svg',
};

// 部位配置列表（坐标基于左上角原点，原始像素值）
const bodyPartConfigs: BodyPartConfig[] = [
  {
    bodyName: '头部',
    code: 'HEAD',
    svg: '/static/image/buwei/head.svg',
    position: { x: 463.5, y: 18, w: 114.5, h: 160.5 }
  },
  {
    bodyName: '头颈',
    code: 'NECK',
    svg: '/static/image/buwei/neck.svg',
    position: { x: 453.5, y: 150.5, w: 129.5, h: 81.5 }
  },
  {
    bodyName: '左上肢',
    code: 'LEFT_ARM',
    svg: '/static/image/buwei/leftArm.svg',
    position: { x: 240, y: 257.5, w: 160.6, h: 375.5 }
  },
  {
    bodyName: '右上肢',
    code: 'RIGHT_ARM',
    svg: '/static/image/buwei/rightArm.svg',
    position: { x: 640.5, y: 253, w: 160, h: 383.5 }
  },
  {
    bodyName: '腹部',
    code: 'ABDOMEN',
    svg: '/static/image/buwei/abdomen.svg',
    position: { x: 415.5, y: 429, w: 211.5, h: 122.5 }
  },
  {
    bodyName: '左手掌',
    code: 'LEFT_PALM',
    svg: '/static/image/buwei/leftPalm.svg',
    position: { x: 180, y: 603, w: 102, h: 137 }
  },
  {
    bodyName: '右手掌',
    code: 'RIGHT_PALM',
    svg: '/static/image/buwei/rightPalm.svg',
    position: { x: 760, y: 610, w: 100.5, h: 131 }
  },
  {
    bodyName: '盆骨',
    code: 'PELVIS',
    svg: '/static/image/buwei/pelvis.svg',
    position: { x: 415.5, y: 515, w: 200.5, h: 154 }
  },
  {
    bodyName: '脊柱',
    code: 'SPINE',
    svg: '/static/image/buwei/spine.svg',
    position: { x: 490, y: 240, w: 65, h: 324 }
  },
  {
    bodyName: '左腿',
    code: 'LEFT_LEG',
    svg: '/static/image/buwei/leftLeg.svg',
    position: { x: 380, y: 550, w: 126.5, h: 616 }
  },
  {
    bodyName: '右腿',
    code: 'RIGHT_LEG',
    svg: '/static/image/buwei/rightLeg.svg',
    position: { x: 520, y: 540, w: 132, h: 626 }
  },
  {
    bodyName: '左脚',
    code: 'LEFT_FOOT',
    svg: '/static/image/buwei/leftFoot.svg',
    position: { x: 360, y: 1160, w: 88, h: 98 }
  },
  {
    bodyName: '右脚',
    code: 'RIGHT_FOOT',
    svg: '/static/image/buwei/rightFoot.svg',
    position: { x: 580, y: 1160, w: 89.5, h: 105 }
  }
];

export interface SelectedPart {
  code: string;
  bodyName: string;
  svg: string;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    bodyImageSrc?: string;
    initialRect?: string | null; // JSON 字符串，包含 x, y, w, h
    title?: string;
  }>(),
  {
    modelValue: false,
    bodyImageSrc: '/static/image/buwei/humanbody.png',
    initialRect: null,
    title: '选择扫描部位',
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'confirm', part: SelectedPart): void;
}>();

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});

const dialogTitle = computed(() => props.title);

const imgRef = ref<HTMLImageElement | null>(null);
const imageLoaded = ref(false);
const selectedCode = ref<string | null>(null);

// 监听弹窗打开，自动设置初始选中部位
watch(dialogVisible, (visible) => {
  if (visible) {
    // 重置选中状态
    selectedCode.value = null;
    imageLoaded.value = false;
    imageDisplaySize.value = { width: 0, height: 0 };

    // 如果有初始部位数据，解析并选中
    if (props.initialRect) {
      try {
        const data = JSON.parse(props.initialRect);
        if (data && data.code) {
          selectedCode.value = data.code.toUpperCase();
        }
      } catch {
        // ignore parse error
      }
    }
  }
});

// 图片实际显示尺寸（用于热力图定位）
const imageDisplaySize = ref({ width: 0, height: 0 });

const selectedPart = computed(() => bodyPartConfigs.find(p => p.code === selectedCode.value) ?? null);

function getSvgSrc(code: string): string {
  return PART_SVG_MAP[code?.toUpperCase() || ''] || '/static/image/buwei/head.svg';
}

function getPartName(code: string): string {
  return bodyPartConfigs.find(p => p.code === code)?.bodyName || '';
}

function getSvgStyle(part: BodyPartConfig): Record<string, string> {
  const isSelected = selectedCode.value !== null && part.code === selectedCode.value;
  const opacity = isSelected ? 0.75 : 0.45;

  // 根据实际显示尺寸计算缩放比例
  const scaleX = imageDisplaySize.value.width / BODY_IMAGE_WIDTH;
  const scaleY = imageDisplaySize.value.height / BODY_IMAGE_HEIGHT;

  // 使用缩放后的像素值定位，额外加上 16px padding
  const left = (part.position.x * scaleX + 16) + 'px';
  const top = (part.position.y * scaleY + 16) + 'px';
  const width = (part.position.w * scaleX) + 'px';
  const height = (part.position.h * scaleY) + 'px';

  return {
    position: 'absolute',
    left,
    top,
    width,
    height,
    opacity: String(opacity),
    transition: 'opacity 0.2s, filter 0.2s',
    cursor: 'pointer',
  };
}

function getHoverLabelStyle(code: string): Record<string, string> {
  const part = bodyPartConfigs.find(p => p.code === code);
  if (!part) return { display: 'none' };

  const scaleX = imageDisplaySize.value.width / BODY_IMAGE_WIDTH;
  const scaleY = imageDisplaySize.value.height / BODY_IMAGE_HEIGHT;

  // 显示在 SVG 内部居中位置
  const left = ((part.position.x + part.position.w / 2) * scaleX + 16) + 'px';
  const top = ((part.position.y + part.position.h / 2) * scaleY + 16) + 'px';

  return {
    left,
    top,
    transform: 'translate(-50%, -50%)',
  };
}

function getLabelStyle(part: BodyPartConfig): Record<string, string> {
  const scaleX = imageDisplaySize.value.width / BODY_IMAGE_WIDTH;
  const scaleY = imageDisplaySize.value.height / BODY_IMAGE_HEIGHT;

  const left = ((part.position.x + part.position.w / 2) * scaleX + 16) + 'px';
  const top = ((part.position.y + part.position.h / 2) * scaleY + 16) + 'px';

  return {
    left,
    top,
    transform: 'translate(-50%, -50%)',
  };
}

function onPartClick(part: BodyPartConfig) {
  selectedCode.value = part.code;
}

function selectPart(part: BodyPartConfig) {
  selectedCode.value = part.code;
}

function onImageLoad() {
  // 根据固定高度 550px 等比计算显示宽度
  const scale = BODY_DISPLAY_HEIGHT / BODY_IMAGE_HEIGHT;
  imageDisplaySize.value = {
    width: BODY_IMAGE_WIDTH * scale,
    height: BODY_DISPLAY_HEIGHT
  };
  imageLoaded.value = true;
}

function onClosed() {
  selectedCode.value = null;
}

function confirmSelection() {
  if (selectedPart.value) {
    emit('confirm', {
      code: selectedPart.value.code,
      bodyName: selectedPart.value.bodyName,
      svg: selectedPart.value.svg,
      position: { ...selectedPart.value.position },
    });
    dialogVisible.value = false;
  }
}
</script>

<style lang="scss" scoped>
.part-picker {
  display: flex;
  gap: 24px;
  min-height: 500px;
}

.list-section {
  flex: 0 0 220px;
  display: flex;
  flex-direction: column;
}

.body-section {
  flex: 1;
  background: linear-gradient(180deg, #f0f9ff 0%, #e8f4fd 100%);
  border-radius: 12px;
  padding: 16px;
  //display: flex;
  //align-items: center;
  //justify-content: center;
}

.body-wrap {
  position: relative;
  display: inline-block;
  line-height: 0;
  user-select: none;
}

.body-image {
  display: block;
  height: 550px;
  width: auto;
  border-radius: 8px;
}

.heatmap-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;

  .part-svg {
    position: absolute;
    pointer-events: auto;
    border-radius: 6px;
    box-sizing: border-box;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    object-fit: contain;

    &.is-selected {
      filter: drop-shadow(0 0 12px rgba(82, 196, 26, 0.8)) brightness(1.1);
      transform: scale(1.02);
    }
  }
}

.selected-part-label {
  position: absolute;
  //background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  white-space: nowrap;
  pointer-events: none;
  //box-shadow: 0 3px 12px rgba(82, 196, 26, 0.4);
  z-index: 10;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 16px;
    background: linear-gradient(180deg, #52c41a, #73d13d);
    border-radius: 2px;
  }
}

.part-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.part-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #fafafa;
  border: 2px solid transparent;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f0f9ff;
    border-color: #52c41a50;
  }

  &--selected {
 
    background: linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%);
    box-shadow: 0 2px 8px rgba(82, 196, 26, 0.15);
  }

  .part-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .part-name {
    font-size: 14px;
    font-weight: 500;
    color: #262626;
  }

  .part-code {
    font-size: 11px;
    color: #8c8c8c;
  }

  .part-preview {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);

    .preview-icon {
      width: 24px;
      height: 24px;
      object-fit: contain;
    }
  }
}
</style>
