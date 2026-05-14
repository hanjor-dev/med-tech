<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="720px"
    :close-on-click-modal="false"
    append-to-body
    destroy-on-close
    @closed="onClosed"
  >
    <div class="part-picker">
      <!-- 左侧：部位列表 -->
      <div class="list-section">
        <div class="section-title">部位列表</div>

        <!-- 加载状态 -->
        <div v-if="loading" class="list-loading">
          <el-icon class="is-loading" size="24"><Loading /></el-icon>
          <span>加载中...</span>
        </div>

        <!-- 加载失败 -->
        <div v-else-if="loadError" class="list-error">
          <el-icon size="20"><CircleClose /></el-icon>
          <span>{{ loadError }}</span>
          <el-button size="small" type="primary" plain @click="loadBodyParts">重试</el-button>
        </div>

        <!-- 部位列表 -->
        <div class="part-list" v-else-if="bodyPartConfigs.length">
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

        <!-- 空状态 -->
        <div v-else class="list-empty">
          <el-icon size="32"><FolderOpened /></el-icon>
          <span>暂无部位数据</span>
        </div>
      </div>

      <!-- 右侧：人体图区域 -->
      <div class="body-section">
        <div class="body-wrap" ref="wrapRef">
          <!-- SVG 高亮覆盖层 -->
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
import { Loading, CircleClose, FolderOpened } from '@element-plus/icons-vue';
import { bodyPartOptions } from '@/api/bodyPart';
import type { BodyPartOptionVO } from '@/api/bodyPart';

// 人体图原始尺寸
const BODY_IMAGE_WIDTH = 1122;
const BODY_IMAGE_HEIGHT = 1402;

// 人体图显示高度（固定值，宽度等比缩放）
const BODY_DISPLAY_HEIGHT = 550;

// 部位配置类型（组件内部用）
export interface BodyPartConfig {
  bodyName: string;
  name: string;
  code: string;
  svg: string;
  id: number;
  remark?: string | null;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

// API name → SVG 文件名映射
const NAME_TO_SVG: Record<string, string> = {
  '头部': 'head.svg',
  '颈部': 'neck.svg',
  '胸部': 'chest.svg',
  '腹部': 'abdomen.svg',
  '盆腔': 'pelvis.svg',
  '脊柱': 'spine.svg',
  '左上肢': 'leftArm.svg',
  '右上肢': 'rightArm.svg',
  '左下肢': 'leftLeg.svg',
  '右下肢': 'rightLeg.svg',
  '左手': 'leftPalm.svg',
  '右手': 'rightPalm.svg',
  '左足': 'leftFoot.svg',
  '右足': 'rightFoot.svg',
};

// 部位坐标配置（原始像素值，基于人体图左上角原点）
const POSITION_MAP: Record<string, { x: number; y: number; w: number; h: number }> = {
  '头部':   { x: 463.5, y: 18,    w: 114.5, h: 160.5 },
  '颈部':   { x: 453.5, y: 150.5, w: 129.5, h: 81.5  },
  '胸部':   { x: 445.5, y: 230,   w: 155,   h: 180   },
  '腹部':   { x: 415.5, y: 429,   w: 211.5, h: 122.5 },
  '盆腔':   { x: 415.5, y: 515,   w: 200.5, h: 154   },
  '脊柱':   { x: 490,   y: 240,   w: 65,    h: 324   },
  '左上肢': { x: 240,   y: 257.5, w: 160.6, h: 375.5 },
  '右上肢': { x: 640.5, y: 253,   w: 160,   h: 383.5 },
  '左下肢': { x: 380,   y: 550,   w: 126.5, h: 616   },
  '右下肢': { x: 520,   y: 540,   w: 132,   h: 626   },
  '左手':   { x: 180,   y: 603,   w: 102,   h: 137   },
  '右手':   { x: 760,   y: 610,   w: 100.5, h: 131   },
  '左足':   { x: 360,   y: 1160,  w: 88,    h: 98    },
  '右足':   { x: 580,   y: 1160,  w: 89.5,  h: 105   },
};

export interface SelectedPart {
  id: number;
  name: string;
  code: string;
  svg: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    bodyImageSrc?: string;
    initialCode?: string | null;
    title?: string;
  }>(),
  {
    modelValue: false,
    bodyImageSrc: '/static/image/buwei/humanbody.png',
    initialCode: null,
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

// 动态部位列表
const bodyPartConfigs = ref<BodyPartConfig[]>([]);
const loading = ref(false);
const loadError = ref('');

// 根据 API 数据构建配置列表
function buildBodyPartConfigs(apiList: BodyPartOptionVO[]): BodyPartConfig[] {
  return apiList
    .filter(item => NAME_TO_SVG[item.name])
    .map(item => ({
      id: item.id,
      bodyName: item.name,
      name: item.name,
      code: item.code,
      svg: `/static/image/buwei/${NAME_TO_SVG[item.name]}`,
      remark: item.remark,
      position: POSITION_MAP[item.name] || { x: 0, y: 0, w: 100, h: 100 },
    }));
}

// 加载部位列表
async function loadBodyParts() {
  loading.value = true;
  loadError.value = '';
  try {
    const list = await bodyPartOptions();
    bodyPartConfigs.value = buildBodyPartConfigs(list);
  } catch (err: any) {
    loadError.value = err?.message || '加载部位列表失败';
  } finally {
    loading.value = false;
  }
}

// 监听弹窗打开，加载数据并设置初始选中部位
watch(dialogVisible, (visible) => {
  if (visible) {
    selectedCode.value = null;
    imageLoaded.value = false;
    imageDisplaySize.value = { width: 0, height: 0 };

    if (bodyPartConfigs.value.length === 0) {
      loadBodyParts();
    }

    if (props.initialCode) {
      selectedCode.value = props.initialCode;
    }
  }
});

// 图片实际显示尺寸（用于热力图定位）
const imageDisplaySize = ref({ width: 0, height: 0 });

const selectedPart = computed(() =>
  bodyPartConfigs.value.find(p => p.code === selectedCode.value) ?? null
);

function getSvgStyle(part: BodyPartConfig): Record<string, string> {
  const isSelected = selectedCode.value !== null && part.code === selectedCode.value;
  const opacity = isSelected ? 0.75 : 0.45;

  const scaleX = imageDisplaySize.value.width / BODY_IMAGE_WIDTH;
  const scaleY = imageDisplaySize.value.height / BODY_IMAGE_HEIGHT;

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
  const part = bodyPartConfigs.value.find(p => p.code === code);
  if (!part) return { display: 'none' };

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
  const scale = BODY_DISPLAY_HEIGHT / BODY_IMAGE_HEIGHT;
  imageDisplaySize.value = {
    width: BODY_IMAGE_WIDTH * scale,
    height: BODY_DISPLAY_HEIGHT,
  };
  imageLoaded.value = true;
}

function onClosed() {
  selectedCode.value = null;
}

function confirmSelection() {
  if (selectedPart.value) {
    emit('confirm', {
      id: selectedPart.value.id,
      name: selectedPart.value.name,
      code: selectedPart.value.code,
      svg: selectedPart.value.svg,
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
  padding: 10px;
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
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  white-space: nowrap;
  pointer-events: none;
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
  padding-top: 10px;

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
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 550px;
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
    background: linear-gradient(135deg, #e6f4ff 0%, #bae0ff 100%);
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.15);
    border-color: #91d5ff;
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

.list-loading,
.list-error,
.list-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 16px;
  color: #8c8c8c;
  font-size: 13px;
  height: 550px;
}

.list-error {
  color: #dc2626;
  gap: 8px;
}
</style>
