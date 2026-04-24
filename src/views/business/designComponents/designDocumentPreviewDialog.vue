<template>
  <dialog-modal v-model="visible" :title="dialogTitle" :subtitle="subtitle" :width="width" :show-footer="false">
    <div class="ddpd-root" v-if="!loading">

      <!-- 标签切换：指令单 / 图纸 -->
      <div class="ddpd-tabs">
        <button class="ddpd-tab" :class="{ 'ddpd-tab--active': activeTab === 'instruction' }"
          @click="switchTab('instruction')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          指令单
          <span class="ddpd-tab__badge" v-if="instrData">{{ instrData.version }}</span>
        </button>
        <button class="ddpd-tab" :class="{ 'ddpd-tab--active': activeTab === 'drawing' }"
          @click="switchTab('drawing')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          图纸
          <span class="ddpd-tab__badge" v-if="drawData">{{ drawData.version }}</span>
        </button>
      </div>

      <!-- 加载状态 -->
      <div class="ddpd-loading" v-if="tabLoading">
        <el-icon class="ddpd-loading__icon" :size="24">
          <Loading />
        </el-icon>
        <span>加载中…</span>
      </div>

      <!-- 空状态 -->
      <div class="ddpd-empty" v-else-if="!currentData">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#b0c8e0" stroke-width="1.3">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
        <span class="ddpd-empty__title">暂无 {{ activeTab === 'instruction' ? '指令单' : '图纸' }} 文件</span>
        <span class="ddpd-empty__sub">请先填写打印信息后自动生成</span>
        <button class="ddpd-empty__generate" @click="handleGenerate" :disabled="generating">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          {{ generating ? '生成中…' : '立即生成' }}
        </button>
      </div>

      <!-- 文档信息内容 -->
      <template v-else>

        <!-- 当前版本信息卡 -->
        <div class="ddpd-version-card" :class="activeTab === 'instruction' ? 'ddpd-version-card--instr' : 'ddpd-version-card--draw'">
          <div class="ddpd-version-card__header">
            <div class="ddpd-version-card__badge">
              <span class="ddpd-version-card__badge-label">{{ activeTab === 'instruction' ? '指令单' : '图纸' }}</span>
              <span class="ddpd-version-card__badge-version">{{ currentData.version }}</span>
            </div>
            <span class="ddpd-version-card__status" :class="currentData.isConfirmed ? 'ddpd-version-card__status--confirmed' : 'ddpd-version-card__status--pending'">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline v-if="currentData.isConfirmed" points="20 6 9 17 4 12" />
                <circle v-else cx="12" cy="12" r="10" />
                <line v-if="!currentData.isConfirmed" x1="12" y1="8" x2="12" y2="12" />
                <line v-if="!currentData.isConfirmed" x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {{ currentData.isConfirmed ? '已确认' : '待确认' }}
            </span>
          </div>

          <div class="ddpd-version-card__meta">
            <div class="ddpd-version-card__meta-item">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>生成时间</span>
              <strong>{{ currentData.generateTime || '—' }}</strong>
            </div>
            <div class="ddpd-version-card__meta-item">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
              <span>文件ID</span>
              <strong class="ddpd-version-card__file-id">{{ currentData.fileId || '—' }}</strong>
            </div>
          </div>

          <div class="ddpd-version-card__actions">
            <button class="ddpd-action-btn ddpd-action-btn--preview" @click="handlePreview(currentData)"
              :disabled="!currentData.templateFileUrl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              在线预览
            </button>
            <button class="ddpd-action-btn ddpd-action-btn--download" @click="handleDownload(currentData)"
              :disabled="!currentData.fileId || downloading">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              {{ downloading ? '下载中…' : '下载文件' }}
            </button>
          </div>
        </div>

        <!-- 版本历史 -->
        <div class="ddpd-history" :class="{ 'ddpd-history--expanded': historyExpanded }">
          <button class="ddpd-history__toggle" @click="historyExpanded = !historyExpanded">
            <div class="ddpd-history__toggle-left">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              版本历史
              <span class="ddpd-history__count">{{ historyList.length }}</span>
              <span class="ddpd-history__confirmed-hint" v-if="confirmedCount > 0">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                {{ confirmedCount }} 个已确认
              </span>
            </div>
            <svg class="ddpd-history__chevron" :class="{ 'ddpd-history__chevron--up': historyExpanded }" width="12" height="12"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <div class="ddpd-history__list" v-show="historyExpanded">
            <div v-if="historyLoading" class="ddpd-history__loading">
              <el-icon :size="16" class="ddpd-history__loading-icon">
                <Loading />
              </el-icon>
              加载历史版本…
            </div>
            <div v-else-if="historyList.length === 0" class="ddpd-history__empty">
              暂无历史版本
            </div>
            <div v-else class="ddpd-history__items">
              <div v-for="(item, idx) in historyList" :key="item.id" class="ddpd-history-item"
                :class="{ 'ddpd-history-item--current': item.id === currentData?.id, 'ddpd-history-item--confirmed': item.isConfirmed }"
                :style="{ animationDelay: `${idx * 0.04}s` }">
                <div class="ddpd-history-item__version">
                  <span class="ddpd-history-item__ver-text">{{ item.version }}</span>
                  <span class="ddpd-history-item__current-tag" v-if="item.id === currentData?.id">当前</span>
                  <span class="ddpd-history-item__confirmed-tag" v-if="item.isConfirmed">
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    已确认
                  </span>
                </div>
                <div class="ddpd-history-item__time">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  {{ item.generateTime || '—' }}
                </div>
                <div class="ddpd-history-item__actions">
                  <button class="ddpd-history-item__btn" @click="handleHistoryPreview(item)" title="预览">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                  </button>
                  <button class="ddpd-history-item__btn" @click="handleHistoryDownload(item)" title="下载">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </template>

    </div>

    <!-- 全局加载 -->
    <div class="ddpd-loading-global" v-else>
      <el-icon class="ddpd-loading-global__icon" :size="28">
        <Loading />
      </el-icon>
      <span>加载文档信息…</span>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import {
  designInstructionPreviewUrl,
  designDrawingPreviewUrl,
  designInstructionVersions,
  designDrawingVersions,
} from '@/api/design'
import { Session } from '@/utils/storage'

// ============================================================
// 类型定义
// ============================================================

interface DocVersionItem {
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
  fileId?: string
  fileIdStr?: string
  templateFileUrlStr?: string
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
  (e: 'refresh'): void
}>()

// ============================================================
// 弹框控制
// ============================================================

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const dialogTitle = '图纸和指令单'
const subtitle = computed(() => props.orderCode ? `订单号：${props.orderCode}` : '')
const width = '720px'

// ============================================================
// 状态
// ============================================================

const loading = ref(false)
const tabLoading = ref(false)
const activeTab = ref<'instruction' | 'drawing'>('instruction')
const historyExpanded = ref(false)
const historyLoading = ref(false)
const generating = ref(false)
const downloading = ref(false)

// 当前版本数据
const instrData = ref<DocVersionItem | null>(null)
const drawData = ref<DocVersionItem | null>(null)

// 版本历史
const instrHistory = ref<DocVersionItem[]>([])
const drawHistory = ref<DocVersionItem[]>([])

// ============================================================
// 计算属性
// ============================================================

const currentData = computed(() =>
  activeTab.value === 'instruction' ? instrData.value : drawData.value
)

const historyList = computed(() =>
  activeTab.value === 'instruction' ? instrHistory.value : drawHistory.value
)

const confirmedCount = computed(() =>
  historyList.value.filter(i => i.isConfirmed === 1).length
)

// ============================================================
// 数据加载
// ============================================================

const loadTabData = async () => {
  if (!props.orderId) return
  tabLoading.value = true
  instrData.value = null
  drawData.value = null
  try {
    const [instrRes, drawRes] = await Promise.all([
      designInstructionPreviewUrl(props.orderId, 0).catch(() => null),
      designDrawingPreviewUrl(props.orderId, 0).catch(() => null),
    ])
    instrData.value = instrRes?.data ?? instrRes ?? null
    drawData.value = drawRes?.data ?? drawRes ?? null
  } catch {
    instrData.value = null
    drawData.value = null
  } finally {
    tabLoading.value = false
  }
}

const loadHistory = async () => {
  if (!props.orderId) return
  historyLoading.value = true
  try {
    const [instrRes, drawRes] = await Promise.all([
      designInstructionVersions(props.orderId, 0).catch(() => null),
      designDrawingVersions(props.orderId, 0).catch(() => null),
    ])
    instrHistory.value = (instrRes?.data ?? instrRes ?? []) as DocVersionItem[]
    drawHistory.value = (drawRes?.data ?? drawRes ?? []) as DocVersionItem[]
  } catch {
    instrHistory.value = []
    drawHistory.value = []
  } finally {
    historyLoading.value = false
  }
}

const loadAll = async () => {
  loading.value = true
  await Promise.all([loadTabData(), loadHistory()])
  loading.value = false
}

// ============================================================
// 操作
// ============================================================

const switchTab = async (tab: 'instruction' | 'drawing') => {
  if (activeTab.value === tab) return
  activeTab.value = tab
  historyExpanded.value = false
}

const handleGenerate = async () => {
  generating.value = true
  try {
    await loadTabData()
    ElMessage.success('生成成功')
  } catch {
    ElMessage.error('生成失败')
  } finally {
    generating.value = false
  }
}

const handlePreview = (item: DocVersionItem) => {
  const url = item.templateFileUrl || item.templateFileUrlStr
  if (!url) {
    ElMessage.warning('预览地址不可用')
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}

const handleDownload = async (item: DocVersionItem) => {
  const fileId = item.fileId || item.templateFileId
  if (!fileId) {
    ElMessage.warning('文件ID不可用')
    return
  }
  downloading.value = true
  try {
    const token = Session.get('token') || ''
    const a = document.createElement('a')
    a.href = `/yi/basic/file/download/${fileId}?satoken=${encodeURIComponent(token)}`
    a.download = ''
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    ElMessage.success('开始下载')
  } catch {
    ElMessage.error('下载失败')
  } finally {
    downloading.value = false
  }
}

const handleHistoryPreview = (item: DocVersionItem) => {
  const url = item.templateFileUrl || item.templateFileUrlStr || item.revisedFileUrl
  if (!url) {
    ElMessage.warning('预览地址不可用')
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}

const handleHistoryDownload = async (item: DocVersionItem) => {
  const fileId = item.fileId || item.templateFileId || item.revisedFileId
  if (!fileId) {
    ElMessage.warning('文件ID不可用')
    return
  }
  downloading.value = true
  try {
    const token = Session.get('token') || ''
    const a = document.createElement('a')
    a.href = `/yi/basic/file/download/${fileId}?satoken=${encodeURIComponent(token)}`
    a.download = ''
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } catch {
    ElMessage.error('下载失败')
  } finally {
    downloading.value = false
  }
}

// ============================================================
// 监听弹框打开
// ============================================================

watch(() => props.modelValue, async (val) => {
  if (val) {
    activeTab.value = 'instruction'
    historyExpanded.value = false
    instrData.value = null
    drawData.value = null
    instrHistory.value = []
    drawHistory.value = []
    await loadAll()
  }
})
</script>

<style lang="scss" scoped>
@keyframes ddpdFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

// ─── Root ────────────────────────────────────────────────────────────────
.ddpd-root {
  --blue: #1e6fd9;
  --blue-mid: #3b8af5;
  --blue-light: #dbeeff;
  --blue-pale: #f0f8ff;
  --blue-dark: #1557b0;
  --amber: #d97706;
  --amber-light: #fef3c7;
  --amber-mid: #fbbf24;
  --danger: #dc2626;
  --success: #059669;
  --success-light: #d1fae5;
  --text: #0f172a;
  --text-mid: #1e3a5f;
  --text-muted: #4a6a8a;
  --text-faint: #7a9ab8;
  --border: #d0dfe9;
  --border-mid: #aec5db;
  --surface: #ffffff;
  --surface-raised: #f4f8fd;
  --surface-hover: #edf5ff;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  min-height: 400px;
}

// ─── Tabs ───────────────────────────────────────────────────────────────
.ddpd-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--surface-raised);
  border-radius: 10px;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.ddpd-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  border: none;
  background: transparent;
  border-radius: 7px;
  cursor: pointer;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-muted);
  transition: all 0.2s ease;

  svg { transition: color 0.2s; flex-shrink: 0; }

  &:hover {
    background: var(--surface);
    color: var(--text-mid);
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
  }

  &--active {
    background: var(--surface);
    color: var(--blue);
    box-shadow: 0 2px 8px rgba(30, 111, 217, 0.12), 0 1px 2px rgba(15, 23, 42, 0.05);

    svg { color: var(--blue); }
  }

  &__badge {
    font-family: 'DM Mono', 'Fira Code', monospace;
    font-size: 10px;
    font-weight: 700;
    color: var(--blue);
    background: var(--blue-light);
    padding: 1px 5px;
    border-radius: 4px;
    letter-spacing: 0.3px;
  }
}

// ─── Loading / Empty ────────────────────────────────────────────────────
.ddpd-loading,
.ddpd-loading-global {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 280px;
  color: var(--text-faint);
  font-size: 13px;

  &__icon { animation: spin 0.8s linear infinite; color: var(--blue); }
}

.ddpd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 260px;
  text-align: center;

  &__title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
  }

  &__sub {
    font-size: 12px;
    color: var(--text-faint);
  }

  &__generate {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    padding: 8px 20px;
    border: 1.5px solid var(--blue-mid);
    border-radius: 8px;
    background: var(--blue-pale);
    color: var(--blue);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--blue);
      color: white;
      box-shadow: 0 4px 14px rgba(30, 111, 217, 0.25);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

// ─── Version Card ───────────────────────────────────────────────────────
.ddpd-version-card {
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 12px;
  animation: ddpdFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;

  &--instr {
    border: 1.5px solid var(--blue-light);
    background: linear-gradient(135deg, var(--blue-pale) 0%, #e8f2ff 100%);
    box-shadow: 0 2px 12px rgba(30, 111, 217, 0.08);
  }

  &--draw {
    border: 1.5px solid var(--amber-light);
    background: linear-gradient(135deg, #fffbf0 0%, #fff9e6 100%);
    box-shadow: 0 2px 12px rgba(217, 119, 6, 0.08);
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px 10px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  }

  &__badge {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__badge-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-faint);
  }

  &__badge-version {
    font-family: 'DM Mono', 'Fira Code', monospace;
    font-size: 18px;
    font-weight: 700;
    color: var(--blue-dark);

    .ddpd-version-card--draw & { color: #92400e; }
  }

  &__status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 9999px;

    &--pending {
      background: var(--amber-light);
      color: #92400e;
    }

    &--confirmed {
      background: var(--success-light);
      color: #065f46;
    }
  }

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px 18px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  }

  &__meta-item {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: var(--text-muted);

    svg { color: var(--text-faint); flex-shrink: 0; }
    span { flex-shrink: 0; }
    strong {
      font-weight: 600;
      color: var(--text-mid);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  &__file-id {
    font-family: 'DM Mono', 'Fira Code', monospace;
    font-size: 10.5px !important;
    color: var(--blue) !important;
  }

  &__actions {
    display: flex;
    gap: 10px;
    padding: 12px 18px;
  }
}

// ─── Action Buttons ──────────────────────────────────────────────────────
.ddpd-action-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    pointer-events: none;
  }

  &--preview {
    background: var(--blue);
    color: white;
    border: none;
    box-shadow: 0 2px 8px rgba(30, 111, 217, 0.22);

    &:hover {
      background: var(--blue-dark);
      box-shadow: 0 4px 16px rgba(30, 111, 217, 0.3);
      transform: translateY(-1px);
    }

    &:active {
      transform: translateY(0);
      box-shadow: 0 2px 8px rgba(30, 111, 217, 0.22);
    }
  }

  &--download {
    background: white;
    color: var(--text-mid);
    border: 1.5px solid var(--border-mid);

    svg { color: var(--text-muted); transition: color 0.2s; }

    &:hover {
      border-color: var(--blue-mid);
      color: var(--blue);
      background: var(--blue-pale);
      box-shadow: 0 2px 8px rgba(30, 111, 217, 0.08);
      svg { color: var(--blue); }
    }
  }
}

// ─── History ────────────────────────────────────────────────────────────
.ddpd-history {
  border: 1.5px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  background: var(--surface);
  transition: border-color 0.2s;
  animation: ddpdFadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;

  &:hover { border-color: var(--border-mid); }

  &--expanded { border-color: var(--blue-light); }

  &__toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background: transparent;
    border: none;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;

    &:hover { background: var(--surface-raised); }
  }

  &__toggle-left {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.6px;

    svg { color: var(--text-faint); flex-shrink: 0; }
  }

  &__count {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    font-weight: 700;
    background: var(--border);
    color: var(--text-muted);
    padding: 1px 6px;
    border-radius: 9999px;
  }

  &__confirmed-hint {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 10px;
    font-weight: 600;
    color: var(--success);
    background: var(--success-light);
    padding: 1px 6px;
    border-radius: 9999px;
    text-transform: none;
    letter-spacing: 0;

    svg { color: var(--success); }
  }

  &__chevron {
    color: var(--text-faint);
    transition: transform 0.2s ease;
    flex-shrink: 0;

    &--up { transform: rotate(180deg); }
  }

  &__list {
    border-top: 1px solid var(--border);
    max-height: 260px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--border-mid) transparent;
  }

  &__loading,
  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 20px;
    font-size: 12px;
    color: var(--text-faint);

    &-icon { animation: spin 0.8s linear infinite; color: var(--blue); }
  }

  &__items { padding: 6px 0; }
}

// ─── History Item ───────────────────────────────────────────────────────
.ddpd-history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  transition: background 0.15s;
  animation: ddpdFadeIn 0.25s ease both;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0; top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 0;
    background: var(--blue);
    border-radius: 0 1px 1px 0;
    transition: height 0.15s;
  }

  &:hover {
    background: var(--surface-raised);
    &::before { height: 60%; }
  }

  &--current {
    background: var(--blue-pale);
    &::before { height: 70%; background: var(--blue); }
  }

  &--confirmed {
    &::before { background: var(--success); }
  }

  &__version {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 72px;
  }

  &__ver-text {
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    font-weight: 700;
    color: var(--text-mid);
  }

  &__current-tag {
    font-size: 9.5px;
    font-weight: 700;
    color: white;
    background: var(--blue);
    padding: 1px 5px;
    border-radius: 3px;
    letter-spacing: 0.3px;
  }

  &__confirmed-tag {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 9.5px;
    font-weight: 700;
    color: var(--success);
    background: var(--success-light);
    padding: 1px 5px;
    border-radius: 3px;
  }

  &__time {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: var(--text-faint);

    svg { flex-shrink: 0; }
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 4px;
    opacity: 0;
    transition: opacity 0.15s;

    .ddpd-history-item:hover & { opacity: 1; }
    .ddpd-history-item--current & { opacity: 1; }
  }

  &__btn {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-muted);
    transition: all 0.15s;
    padding: 0;

    &:hover {
      border-color: var(--blue-light);
      color: var(--blue);
      background: var(--blue-pale);
    }
  }
}

// ─── Global Loading ─────────────────────────────────────────────────────
.ddpd-loading-global {
  min-height: 360px;
  font-size: 13px;

  &__icon {
    animation: spin 0.8s linear infinite;
    color: var(--blue);
  }
}
</style>
