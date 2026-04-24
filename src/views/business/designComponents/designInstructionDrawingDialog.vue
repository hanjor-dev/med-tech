<template>
  <dialog-modal v-model="visible" title="图纸指令单预览" :subtitle="subtitle" width="900px" :show-footer="false">

    <!-- 全局加载中 -->
    <div class="did-loading" v-if="loading">
      <el-icon class="did-loading__icon" :size="32">
        <Loading />
      </el-icon>
      <span class="did-loading__text">加载数据包信息…</span>
    </div>

    <div class="did-root" v-else>

      <!-- 顶部数据包选择器 -->
      <div class="did-pkg-selector">
        <div class="did-pkg-selector__label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          </svg>
          数据包
        </div>
        <div class="did-pkg-tabs">
          <button
            v-for="pkg in packageList"
            :key="pkg.id"
            class="did-pkg-tab"
            :class="{ 'is-active': activePackageId === pkg.id }"
            @click="selectPackage(pkg.id)"
          >
            <span class="did-pkg-tab__seq">{{ pkg.packageSeq }}</span>
            <span class="did-pkg-tab__code">{{ pkg.packageCode || `包${pkg.packageSeq}` }}</span>
          </button>
        </div>
      </div>

      <!-- 主内容区 -->
      <div class="did-body">

        <!-- 标签切换 -->
        <div class="did-tab-bar">
          <button
            class="did-tab"
            :class="{ 'is-active': activeTab === 'instruction' }"
            @click="switchTab('instruction')"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            指令单
            <span v-if="instructionData" class="did-tab__badge" :class="instructionData.isConfirmed ? 'is-confirmed' : 'is-pending'">
              {{ instructionData.isConfirmed ? '已确认' : '未确认' }}
            </span>
          </button>
          <button
            class="did-tab"
            :class="{ 'is-active': activeTab === 'drawing' }"
            @click="switchTab('drawing')"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="3" y1="9" x2="21" y2="9"/>
              <line x1="9" y1="21" x2="9" y2="9"/>
            </svg>
            图纸
            <span v-if="drawingData" class="did-tab__badge" :class="drawingData.isConfirmed ? 'is-confirmed' : 'is-pending'">
              {{ drawingData.isConfirmed ? '已确认' : '未确认' }}
            </span>
          </button>
        </div>

        <!-- 指令单面板 -->
        <div class="did-panel" v-show="activeTab === 'instruction'">
          <div class="did-panel__inner" v-if="instructionLoading">
            <div class="did-skeleton">
              <div class="did-skeleton__bar did-skeleton__bar--short"></div>
              <div class="did-skeleton__bar"></div>
              <div class="did-skeleton__bar did-skeleton__bar--medium"></div>
            </div>
          </div>
          <div class="did-panel__inner" v-else-if="instructionData">
            <!-- 当前版本文件卡片 -->
            <div class="did-file-card">
              <div class="did-file-card__icon-wrap">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
              </div>
              <div class="did-file-card__info">
                <div class="did-file-card__name">指令单</div>
                <div class="did-file-card__meta">
                  <span class="did-file-tag did-file-tag--version">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                    {{ instructionData.version }}
                  </span>
                  <span class="did-file-tag did-file-tag--time">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    {{ formatDate(instructionData.generateTime) }}
                  </span>
                  <span class="did-file-tag" :class="instructionData.isConfirmed ? 'did-file-tag--green' : 'did-file-tag--amber'">
                    {{ instructionData.isConfirmed ? '✓ 已确认' : '○ 未确认' }}
                  </span>
                </div>
                <div class="did-file-card__file-id" v-if="instructionData.fileId">
                  文件ID: {{ instructionData.fileId }}
                </div>
              </div>
              <div class="did-file-card__actions">
                <button class="did-btn did-btn--primary" @click="jumpToUrl(instructionData.templateFileUrl)" title="跳转页面">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                  跳转页面
                </button>
                <button class="did-btn did-btn--ghost" @click="downloadFile(instructionData.fileId)" title="下载文件">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  下载
                </button>
              </div>
            </div>

            <!-- 历史版本 -->
            <div class="did-history">
              <button class="did-history__toggle" @click="showInstructionHistory = !showInstructionHistory">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  :style="{ transform: showInstructionHistory ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
                历史版本
                <span class="did-history__count" v-if="instructionVersions.length > 0">{{ instructionVersions.length }}</span>
              </button>
              <div class="did-history__list" v-if="showInstructionHistory">
                <div v-if="instructionVersionLoading" class="did-history__loading">
                  <el-icon :size="14" class="spin"><Loading /></el-icon>
                  加载中…
                </div>
                <div v-else-if="instructionVersions.length === 0" class="did-history__empty">
                  暂无历史版本
                </div>
                <div
                  v-else
                  v-for="(ver, idx) in instructionVersions"
                  :key="ver.id"
                  class="did-version-row"
                  :class="{ 'is-latest': idx === 0 }"
                  :style="{ animationDelay: `${idx * 0.05}s` }"
                >
                  <div class="did-version-row__bullet">
                    <div class="did-version-row__dot"></div>
                    <div class="did-version-row__line" v-if="idx < instructionVersions.length - 1"></div>
                  </div>
                  <div class="did-version-row__content">
                    <div class="did-version-row__header">
                      <span class="did-version-row__ver">{{ ver.version }}</span>
                      <span class="did-version-row__seq">第 {{ ver.versionSeq }} 版</span>
                      <span class="did-file-tag" :class="ver.isConfirmed ? 'did-file-tag--green' : 'did-file-tag--amber'">
                        {{ ver.isConfirmed ? '✓ 已确认' : '○ 未确认' }}
                      </span>
                      <span class="did-version-row__latest-tag" v-if="idx === 0">最新</span>
                    </div>
                    <div class="did-version-row__meta">
                      <span v-if="ver.templateFileId">
                        <span class="did-version-row__meta-label">模板:</span>
                        <button class="did-link" @click="jumpToUrl(ver.templateFileUrl)">{{ ver.templateFileId }}</button>
                      </span>
                      <span v-if="ver.revisedFileId">
                        <span class="did-version-row__meta-label">修订:</span>
                        <button class="did-link" @click="jumpToUrl(ver.revisedFileUrl)">{{ ver.revisedFileId }}</button>
                      </span>
                      <span v-if="ver.generateTime">生成于 {{ formatDate(ver.generateTime) }}</span>
                      <span v-if="ver.revisedUploadTime">修订于 {{ formatDate(ver.revisedUploadTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="did-panel__empty" v-else>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3a4a5c" stroke-width="1.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="9" y1="15" x2="15" y2="15"/>
            </svg>
            <span class="did-panel__empty-title">暂无指令单</span>
            <span class="did-panel__empty-sub">请先填写打印信息后再生成</span>
          </div>
        </div>

        <!-- 图纸面板 -->
        <div class="did-panel" v-show="activeTab === 'drawing'">
          <div class="did-panel__inner" v-if="drawingLoading">
            <div class="did-skeleton">
              <div class="did-skeleton__bar did-skeleton__bar--short"></div>
              <div class="did-skeleton__bar"></div>
              <div class="did-skeleton__bar did-skeleton__bar--medium"></div>
            </div>
          </div>
          <div class="did-panel__inner" v-else-if="drawingData">
            <!-- 当前版本文件卡片 -->
            <div class="did-file-card">
              <div class="did-file-card__icon-wrap">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <line x1="3" y1="9" x2="21" y2="9"/>
                  <line x1="9" y1="21" x2="9" y2="9"/>
                </svg>
              </div>
              <div class="did-file-card__info">
                <div class="did-file-card__name">图纸</div>
                <div class="did-file-card__meta">
                  <span class="did-file-tag did-file-tag--version">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                    {{ drawingData.version }}
                  </span>
                  <span class="did-file-tag did-file-tag--time">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    {{ formatDate(drawingData.generateTime) }}
                  </span>
                  <span class="did-file-tag" :class="drawingData.isConfirmed ? 'did-file-tag--green' : 'did-file-tag--amber'">
                    {{ drawingData.isConfirmed ? '✓ 已确认' : '○ 未确认' }}
                  </span>
                </div>
                <div class="did-file-card__file-id" v-if="drawingData.fileId">
                  文件ID: {{ drawingData.fileId }}
                </div>
              </div>
              <div class="did-file-card__actions">
                <button class="did-btn did-btn--primary" @click="jumpToUrl(drawingData.templateFileUrl)" title="跳转页面">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                  跳转页面
                </button>
                <button class="did-btn did-btn--ghost" @click="downloadFile(drawingData.fileId)" title="下载文件">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  下载
                </button>
              </div>
            </div>

            <!-- 历史版本 -->
            <div class="did-history">
              <button class="did-history__toggle" @click="showDrawingHistory = !showDrawingHistory">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  :style="{ transform: showDrawingHistory ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
                历史版本
                <span class="did-history__count" v-if="drawingVersions.length > 0">{{ drawingVersions.length }}</span>
              </button>
              <div class="did-history__list" v-if="showDrawingHistory">
                <div v-if="drawingVersionLoading" class="did-history__loading">
                  <el-icon :size="14" class="spin"><Loading /></el-icon>
                  加载中…
                </div>
                <div v-else-if="drawingVersions.length === 0" class="did-history__empty">
                  暂无历史版本
                </div>
                <div
                  v-else
                  v-for="(ver, idx) in drawingVersions"
                  :key="ver.id"
                  class="did-version-row"
                  :class="{ 'is-latest': idx === 0 }"
                  :style="{ animationDelay: `${idx * 0.05}s` }"
                >
                  <div class="did-version-row__bullet">
                    <div class="did-version-row__dot"></div>
                    <div class="did-version-row__line" v-if="idx < drawingVersions.length - 1"></div>
                  </div>
                  <div class="did-version-row__content">
                    <div class="did-version-row__header">
                      <span class="did-version-row__ver">{{ ver.version }}</span>
                      <span class="did-version-row__seq">第 {{ ver.versionSeq }} 版</span>
                      <span class="did-file-tag" :class="ver.isConfirmed ? 'did-file-tag--green' : 'did-file-tag--amber'">
                        {{ ver.isConfirmed ? '✓ 已确认' : '○ 未确认' }}
                      </span>
                      <span class="did-version-row__latest-tag" v-if="idx === 0">最新</span>
                    </div>
                    <div class="did-version-row__meta">
                      <span v-if="ver.templateFileId">
                        <span class="did-version-row__meta-label">模板:</span>
                        <button class="did-link" @click="jumpToUrl(ver.templateFileUrl)">{{ ver.templateFileId }}</button>
                      </span>
                      <span v-if="ver.revisedFileId">
                        <span class="did-version-row__meta-label">修订:</span>
                        <button class="did-link" @click="jumpToUrl(ver.revisedFileUrl)">{{ ver.revisedFileId }}</button>
                      </span>
                      <span v-if="ver.generateTime">生成于 {{ formatDate(ver.generateTime) }}</span>
                      <span v-if="ver.revisedUploadTime">修订于 {{ formatDate(ver.revisedUploadTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="did-panel__empty" v-else>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3a4a5c" stroke-width="1.2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="3" y1="9" x2="21" y2="9"/>
              <line x1="9" y1="21" x2="9" y2="9"/>
            </svg>
            <span class="did-panel__empty-title">暂无图纸</span>
            <span class="did-panel__empty-sub">请先填写打印信息后再生成</span>
          </div>
        </div>

      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import {
  designPackageList,
  designInstructionPreviewUrl,
  designDrawingPreviewUrl,
  designInstructionVersions,
  designDrawingVersions,
  designFileDownload,
} from '@/api/design'

// ============================================================
// 类型定义
// ============================================================

interface FileVersionVO {
  id: number
  version: string
  versionSeq: number
  templateFileId: string | null
  templateFileUrl: string | null
  revisedFileId: string | null
  revisedFileUrl: string | null
  generateTime: string | null
  revisedUploadTime: string | null
  isConfirmed: number
  confirmTime: string | null
}

interface PreviewVO {
  id: number
  version: string
  fileId: string
  templateFileUrl: string
  generateTime: string
  isConfirmed: number
}

interface PackageItem {
  id: number
  orderId: number
  packageCode: string
  packageSeq: number
}

// ============================================================
// Props / Emits
// ============================================================
const props = defineProps<{
  modelValue: boolean
  orderId: number | null
  orderCode?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
}>()

// ============================================================
// 弹框控制
// ============================================================
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const subtitle = computed(() => props.orderCode ? `订单号：${props.orderCode}` : '')

// ============================================================
// 状态
// ============================================================
const loading = ref(false)
const activeTab = ref<'instruction' | 'drawing'>('instruction')

// 数据包
const packageList = ref<PackageItem[]>([])
const activePackageId = ref<number | null>(null)

// 指令单
const instructionLoading = ref(false)
const instructionData = ref<PreviewVO | null>(null)
const instructionVersions = ref<FileVersionVO[]>([])
const instructionVersionLoading = ref(false)
const showInstructionHistory = ref(false)

// 图纸
const drawingLoading = ref(false)
const drawingData = ref<PreviewVO | null>(null)
const drawingVersions = ref<FileVersionVO[]>([])
const drawingVersionLoading = ref(false)
const showDrawingHistory = ref(false)

// ============================================================
// 加载数据包列表
// ============================================================
const loadPackages = async () => {
  if (!props.orderId) return
  loading.value = true
  try {
    const res: any = await designPackageList(props.orderId)
    const list: PackageItem[] = res?.data ?? res ?? []
    packageList.value = list
    if (list.length > 0) {
      activePackageId.value = list[0].id
    }
  } catch {
    packageList.value = []
  } finally {
    loading.value = false
  }
}

// ============================================================
// 加载当前包数据
// ============================================================
const loadCurrentPackageData = async () => {
  if (!activePackageId.value || !props.orderId) return

  // 重置数据
  instructionData.value = null
  drawingData.value = null
  instructionVersions.value = []
  drawingVersions.value = []
  showInstructionHistory.value = false
  showDrawingHistory.value = false

  // 并行加载指令单和图纸预览
  const [instrRes, drawRes] = await Promise.allSettled([
    fetchInstruction(),
    fetchDrawing(),
  ])
}

const fetchInstruction = async () => {
  if (!activePackageId.value || !props.orderId) return
  instructionLoading.value = true
  try {
    const res: any = await designInstructionPreviewUrl(props.orderId, activePackageId.value)
    instructionData.value = res?.data ?? res ?? null
  } catch {
    instructionData.value = null
  } finally {
    instructionLoading.value = false
  }
}

const fetchDrawing = async () => {
  if (!activePackageId.value || !props.orderId) return
  drawingLoading.value = true
  try {
    const res: any = await designDrawingPreviewUrl(props.orderId, activePackageId.value)
    drawingData.value = res?.data ?? res ?? null
  } catch {
    drawingData.value = null
  } finally {
    drawingLoading.value = false
  }
}

const fetchInstructionVersions = async () => {
  if (!activePackageId.value || !props.orderId) return
  instructionVersionLoading.value = true
  try {
    const res: any = await designInstructionVersions(props.orderId, activePackageId.value)
    instructionVersions.value = res?.data ?? res ?? []
  } catch {
    instructionVersions.value = []
  } finally {
    instructionVersionLoading.value = false
  }
}

const fetchDrawingVersions = async () => {
  if (!activePackageId.value || !props.orderId) return
  drawingVersionLoading.value = true
  try {
    const res: any = await designDrawingVersions(props.orderId, activePackageId.value)
    drawingVersions.value = res?.data ?? res ?? []
  } catch {
    drawingVersions.value = []
  } finally {
    drawingVersionLoading.value = false
  }
}

// ============================================================
// 交互
// ============================================================
const selectPackage = (pkgId: number) => {
  activePackageId.value = pkgId
}

const switchTab = (tab: 'instruction' | 'drawing') => {
  activeTab.value = tab
}

const jumpToUrl = (url: string) => {
  if (!url) return
  window.open(url, '_blank')
}

const downloadFile = (fileId: string) => {
  if (!fileId) return
  const url = designFileDownload(fileId)
  const a = document.createElement('a')
  a.href = url
  a.download = ''
  a.click()
}

// ============================================================
// 工具函数
// ============================================================
const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  } catch {
    return dateStr
  }
}

// ============================================================
// 监听展开 & 历史版本展开
// ============================================================
watch(showInstructionHistory, (val) => {
  if (val && instructionVersions.value.length === 0) {
    fetchInstructionVersions()
  }
})

watch(showDrawingHistory, (val) => {
  if (val && drawingVersions.value.length === 0) {
    fetchDrawingVersions()
  }
})

watch(activePackageId, () => {
  loadCurrentPackageData()
})

// 监听弹框打开
watch(() => props.modelValue, async (val) => {
  if (val) {
    activeTab.value = 'instruction'
    await loadPackages()
  }
})
</script>

<style lang="scss" scoped>
@keyframes didFadeSlideUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.did-root {
  --did-accent: #0ea5e9;
  --did-accent-dark: #0284c7;
  --did-accent-bg: #f0f9ff;
  --did-success: #10b981;
  --did-warn: #f59e0b;
  --did-bg: #0f1923;
  --did-card-bg: #162030;
  --did-border: rgba(255, 255, 255, 0.07);
  --did-text: #e2e8f0;
  --did-muted: #64748b;
  --did-muted-light: #94a3b8;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

// ── 全局加载 ──────────────────────────────────────────────────────────────────
.did-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  height: 360px;
  color: var(--did-muted-light);
  font-size: 13px;

  .did-loading__icon {
    animation: spin 0.8s linear infinite;
    color: var(--did-accent);
  }
}

// ── 数据包选择器 ──────────────────────────────────────────────────────────────
.did-pkg-selector {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 14px;
  background: var(--did-card-bg);
  border: 1px solid var(--did-border);
  border-radius: 10px;
  margin-bottom: 14px;
  flex-shrink: 0;
}

.did-pkg-selector__label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  color: var(--did-muted-light);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
  flex-shrink: 0;

  svg { color: var(--did-accent); }
}

.did-pkg-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.did-pkg-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid var(--did-border);
  border-radius: 8px;
  background: transparent;
  color: var(--did-muted-light);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;

  &:hover {
    border-color: rgba(14, 165, 233, 0.4);
    color: var(--did-accent);
    background: rgba(14, 165, 233, 0.06);
  }

  &.is-active {
    border-color: var(--did-accent);
    background: rgba(14, 165, 233, 0.12);
    color: var(--did-accent);
    box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.3) inset;
  }

  &__seq {
    font-family: 'JetBrains Mono', 'SF Mono', monospace;
    font-size: 10px;
    opacity: 0.6;
  }

  &__code {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
  }
}

// ── 主内容区 ──────────────────────────────────────────────────────────────────
.did-body {
  display: flex;
  flex-direction: column;
  gap: 0;
  max-height: 560px;
  overflow: hidden;
}

// ── 标签栏 ───────────────────────────────────────────────────────────────────
.did-tab-bar {
  display: flex;
  gap: 2px;
  padding: 0;
  background: var(--did-card-bg);
  border: 1px solid var(--did-border);
  border-radius: 10px;
  margin-bottom: 12px;
  flex-shrink: 0;
  overflow: hidden;
}

.did-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 16px;
  border: none;
  background: transparent;
  color: var(--did-muted-light);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%) scaleX(0);
    width: 60%;
    height: 2px;
    background: var(--did-accent);
    border-radius: 2px 2px 0 0;
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  &:hover {
    color: var(--did-text);
    background: rgba(255, 255, 255, 0.03);
  }

  &.is-active {
    color: var(--did-accent);
    background: rgba(14, 165, 233, 0.06);

    &::after {
      transform: translateX(-50%) scaleX(1);
    }
  }

  &__badge {
    font-size: 9px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 20px;
    text-transform: uppercase;
    letter-spacing: 0.4px;

    &.is-confirmed {
      background: rgba(16, 185, 129, 0.15);
      color: var(--did-success);
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    &.is-pending {
      background: rgba(245, 158, 11, 0.12);
      color: var(--did-warn);
      border: 1px solid rgba(245, 158, 11, 0.25);
    }
  }
}

// ── 面板 ─────────────────────────────────────────────────────────────────────
.did-panel {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 8px;

  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

  &__inner {
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: didFadeSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 60px 20px;
    text-align: center;
    animation: didFadeSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  &__empty-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--did-muted-light);
  }

  &__empty-sub {
    font-size: 12px;
    color: var(--did-muted);
  }
}

// ── 文件卡片 ─────────────────────────────────────────────────────────────────
.did-file-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 18px;
  background: var(--did-card-bg);
  border: 1px solid var(--did-border);
  border-radius: 12px;
  transition: all 0.18s;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: linear-gradient(180deg, var(--did-accent), var(--did-accent-dark));
    border-radius: 3px 0 0 3px;
  }

  &:hover {
    border-color: rgba(14, 165, 233, 0.3);
    box-shadow: 0 4px 20px rgba(14, 165, 233, 0.08);
  }
}

.did-file-card__icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: rgba(14, 165, 233, 0.1);
  border: 1px solid rgba(14, 165, 233, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--did-accent);
}

.did-file-card__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.did-file-card__name {
  font-size: 15px;
  font-weight: 700;
  color: var(--did-text);
}

.did-file-card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.did-file-card__file-id {
  font-size: 10px;
  font-family: 'JetBrains Mono', monospace;
  color: var(--did-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.did-file-card__actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

// ── 标签 ─────────────────────────────────────────────────────────────────────
.did-file-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  white-space: nowrap;

  &--version {
    background: rgba(14, 165, 233, 0.1);
    color: var(--did-accent);
    border: 1px solid rgba(14, 165, 233, 0.2);
    font-family: 'JetBrains Mono', monospace;
  }

  &--time {
    background: rgba(100, 116, 139, 0.12);
    color: var(--did-muted-light);
    border: 1px solid rgba(100, 116, 139, 0.2);
  }

  &--green {
    background: rgba(16, 185, 129, 0.1);
    color: var(--did-success);
    border: 1px solid rgba(16, 185, 129, 0.2);
  }

  &--amber {
    background: rgba(245, 158, 11, 0.1);
    color: var(--did-warn);
    border: 1px solid rgba(245, 158, 11, 0.2);
  }
}

// ── 按钮 ─────────────────────────────────────────────────────────────────────
.did-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid transparent;
  white-space: nowrap;

  &--primary {
    background: linear-gradient(135deg, var(--did-accent), var(--did-accent-dark));
    color: #fff;
    border-color: transparent;
    box-shadow: 0 2px 8px rgba(14, 165, 233, 0.3);

    &:hover {
      box-shadow: 0 4px 16px rgba(14, 165, 233, 0.45);
      transform: translateY(-1px);
    }

    &:active {
      transform: translateY(0);
      box-shadow: 0 1px 4px rgba(14, 165, 233, 0.2);
    }
  }

  &--ghost {
    background: rgba(255, 255, 255, 0.04);
    color: var(--did-muted-light);
    border-color: var(--did-border);

    &:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--did-text);
      border-color: rgba(255, 255, 255, 0.15);
    }
  }
}

// ── 历史版本 ─────────────────────────────────────────────────────────────────
.did-history {
  border: 1px solid var(--did-border);
  border-radius: 10px;
  overflow: hidden;
  background: var(--did-card-bg);
}

.did-history__toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 14px;
  border: none;
  background: transparent;
  color: var(--did-muted-light);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;

  &:hover {
    color: var(--did-accent);
    background: rgba(14, 165, 233, 0.04);
  }
}

.did-history__count {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 20px;
  background: rgba(14, 165, 233, 0.12);
  color: var(--did-accent);
  border: 1px solid rgba(14, 165, 233, 0.2);
  margin-left: 2px;
}

.did-history__list {
  border-top: 1px solid var(--did-border);
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.did-history__loading,
.did-history__empty {
  font-size: 12px;
  color: var(--did-muted);
  padding: 8px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

// ── 版本行 ───────────────────────────────────────────────────────────────────
.did-version-row {
  display: flex;
  gap: 10px;
  animation: didFadeSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) both;

  &.is-latest .did-version-row__dot {
    background: var(--did-accent);
    box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.2);
  }
}

.did-version-row__bullet {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  padding-top: 6px;
}

.did-version-row__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--did-muted);
  border: 2px solid var(--did-card-bg);
  box-shadow: 0 0 0 1px var(--did-muted);
  flex-shrink: 0;
}

.did-version-row__line {
  width: 1px;
  flex: 1;
  min-height: 24px;
  background: var(--did-border);
  margin: 4px 0;
}

.did-version-row__content {
  flex: 1;
  padding-bottom: 14px;
  min-width: 0;
}

.did-version-row__header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 5px;
}

.did-version-row__ver {
  font-size: 13px;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  color: var(--did-text);
}

.did-version-row__seq {
  font-size: 10px;
  color: var(--did-muted);
}

.did-version-row__latest-tag {
  font-size: 9px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 20px;
  background: rgba(14, 165, 233, 0.15);
  color: var(--did-accent);
  border: 1px solid rgba(14, 165, 233, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.did-version-row__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 11px;
  color: var(--did-muted);
}

.did-version-row__meta-label {
  color: var(--did-muted);
  font-weight: 600;
}

.did-link {
  background: none;
  border: none;
  padding: 0;
  font-size: 11px;
  font-family: 'JetBrains Mono', monospace;
  color: var(--did-accent);
  cursor: pointer;
  text-decoration: underline;
  text-decoration-color: rgba(14, 165, 233, 0.4);
  transition: color 0.15s;

  &:hover {
    color: #38bdf8;
  }
}

// ── 骨架屏 ───────────────────────────────────────────────────────────────────
.did-skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 0;
}

.did-skeleton__bar {
  height: 12px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  animation: didPulse 1.5s ease-in-out infinite;

  &--short { width: 30%; }
  &--medium { width: 55%; }
}

@keyframes didPulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.spin {
  animation: spin 0.8s linear infinite;
}
</style>
