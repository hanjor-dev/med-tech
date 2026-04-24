<template>
  <dialog-modal
    v-model="visible"
    title="图纸指令单预览"
    :subtitle="subtitle"
    :width="width"
    :show-footer="false"
  >
    <div class="ipd-root" v-if="!initLoading">

      <!-- 顶部统计 -->
      <div class="ipd-stats-bar" v-if="!loading">
        <div class="ipd-stat">
          <svg class="ipd-stat__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          </svg>
          <div class="ipd-stat__body">
            <span class="ipd-stat__num">{{ packages.length }}</span>
            <span class="ipd-stat__label">数据包</span>
          </div>
        </div>
        <div class="ipd-stats-sep"></div>
        <div class="ipd-stat">
          <svg class="ipd-stat__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <div class="ipd-stat__body">
            <span class="ipd-stat__num">{{ instructionCount }}</span>
            <span class="ipd-stat__label">指令单版本</span>
          </div>
        </div>
        <div class="ipd-stats-sep"></div>
        <div class="ipd-stat">
          <svg class="ipd-stat__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
          </svg>
          <div class="ipd-stat__body">
            <span class="ipd-stat__num">{{ drawingCount }}</span>
            <span class="ipd-stat__label">图纸版本</span>
          </div>
        </div>
        <button class="ipd-refresh-btn" @click="loadAll" :disabled="loading" title="刷新">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
            :class="{ 'spin': loading }">
            <path d="M23 4v6h-6M1 20v-6h6"/>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
        </button>
      </div>

      <!-- 空状态 -->
      <div class="ipd-empty" v-if="packages.length === 0 && !loading">
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#2d4a6e" stroke-width="1.2">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="9" y1="15" x2="15" y2="15"/>
        </svg>
        <span class="ipd-empty__title">暂无数据包</span>
        <span class="ipd-empty__sub">该工单尚未生成任何数据包</span>
      </div>

      <!-- 加载中（包列表） -->
      <div class="ipd-empty" v-else-if="loading">
        <el-icon class="ipd-empty__spin" :size="30">
          <Loading />
        </el-icon>
        <span class="ipd-empty__title">加载数据包…</span>
      </div>

      <!-- 包列表 -->
      <div class="ipd-packages" v-else>
        <div
          v-for="(pkg, idx) in packages"
          :key="pkg.id"
          class="ipd-pkg-card"
          :style="{ animationDelay: `${idx * 0.07}s` }"
        >
          <!-- 包头 -->
          <div class="ipd-pkg-card__header">
            <div class="ipd-pkg-card__header-left">
              <div class="ipd-pkg-badge">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
                包 #{{ pkg.packageSeq }}
              </div>
              <span class="ipd-pkg-code">{{ pkg.packageCode }}</span>
            </div>
            <span class="ipd-pkg-file-count">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
              </svg>
              {{ pkg.fileCount }} 文件
            </span>
          </div>

          <!-- 主体：指令单 + 图纸 双列 -->
          <div class="ipd-doc-row">

            <!-- 指令单面板 -->
            <div class="ipd-doc-panel ipd-doc-panel--instruction" :class="{ 'ipd-doc-panel--active': activeTabPkg === pkg.id && activeDocType === 'instruction' }">
              <div class="ipd-doc-panel__header">
                <div class="ipd-doc-panel__title">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                  </svg>
                  指令单
                </div>
                <button
                  class="ipd-doc-panel__fetch-btn"
                  @click="fetchInstruction(pkg.id)"
                  :disabled="fetchingPkgId === pkg.id"
                  title="获取最新预览"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                    :class="{ 'spin': fetchingPkgId === pkg.id }">
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                  </svg>
                </button>
              </div>

              <!-- 有预览数据 -->
              <template v-if="pkg.latestInstruction || instrDataMap[pkg.id]">
                <div class="ipd-doc-preview" v-if="instrDataMap[pkg.id] || pkg.latestInstruction">
                  <div class="ipd-doc-preview__meta">
                    <div class="ipd-doc-preview__version-badge"
                      :class="(instrDataMap[pkg.id]?.isConfirmed ?? pkg.latestInstruction?.isConfirmed) === 1
                        ? 'ipd-doc-preview__version-badge--confirmed'
                        : 'ipd-doc-preview__version-badge--draft'">
                      {{ (instrDataMap[pkg.id]?.version ?? pkg.instrVersion?.version) || '—' }}
                    </div>
                    <span class="ipd-doc-preview__status-text"
                      :class="(instrDataMap[pkg.id]?.isConfirmed ?? pkg.latestInstruction?.isConfirmed) === 1
                        ? 'ipd-doc-preview__status-text--confirmed'
                        : 'ipd-doc-preview__status-text--draft'">
                      {{ (instrDataMap[pkg.id]?.isConfirmed ?? pkg.latestInstruction?.isConfirmed) === 1 ? '已确认' : '草稿' }}
                    </span>
                  </div>

                  <div class="ipd-doc-preview__info-grid">
                    <div class="ipd-doc-preview__info-item">
                      <span class="ipd-doc-preview__info-label">文件ID</span>
                      <span class="ipd-doc-preview__info-value ipd-doc-preview__info-value--mono">
                        {{ (instrDataMap[pkg.id]?.fileId ?? pkg.instrVersion?.templateFileId) || '—' }}
                      </span>
                    </div>
                    <div class="ipd-doc-preview__info-item" v-if="instrDataMap[pkg.id]?.generateTime || pkg.instrVersion?.generateTime">
                      <span class="ipd-doc-preview__info-label">生成时间</span>
                      <span class="ipd-doc-preview__info-value">
                        {{ formatDate(instrDataMap[pkg.id]?.generateTime ?? pkg.instrVersion?.generateTime) }}
                      </span>
                    </div>
                  </div>

                  <!-- 操作按钮 -->
                  <div class="ipd-doc-preview__actions">
                    <a
                      v-if="instrDataMap[pkg.id]?.templateFileUrl || pkg.instrVersion?.templateFileUrl"
                      :href="baseUrl + (instrDataMap[pkg.id]?.templateFileUrl ?? pkg.instrVersion?.templateFileUrl)"
                      target="_blank"
                      class="ipd-btn ipd-btn--primary"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                      跳转查看
                    </a>
                    <button
                      class="ipd-btn ipd-btn--secondary"
                      @click="downloadFile((instrDataMap[pkg.id]?.fileId ?? pkg.instrVersion?.templateFileId) || '')"
                      :disabled="!instrDataMap[pkg.id]?.fileId && !pkg.instrVersion?.templateFileId"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      下载
                    </button>
                  </div>
                </div>
              </template>

              <!-- 无预览数据 -->
              <div class="ipd-doc-panel__no-data" v-else>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2d4a6e" stroke-width="1.2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span>暂无指令单</span>
                <button class="ipd-btn ipd-btn--ghost" @click="fetchInstruction(pkg.id)" :disabled="fetchingPkgId === pkg.id">
                  立即生成
                </button>
              </div>

              <!-- 历史版本 -->
              <div class="ipd-doc-panel__history" v-if="instrHistoryMap[pkg.id]?.length">
                <div class="ipd-doc-panel__history-title">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  历史版本
                </div>
                <div class="ipd-version-list">
                  <div
                    v-for="v in instrHistoryMap[pkg.id]"
                    :key="v.id"
                    class="ipd-version-item"
                  >
                    <span class="ipd-version-item__ver ipd-version-item__ver--mono">{{ v.version }}</span>
                    <span class="ipd-version-item__date">{{ formatDate(v.generateTime) }}</span>
                    <span class="ipd-version-item__badge"
                      :class="v.isConfirmed === 1 ? 'ipd-version-item__badge--confirmed' : 'ipd-version-item__badge--draft'">
                      {{ v.isConfirmed === 1 ? '已确认' : '草稿' }}
                    </span>
                    <a
                      v-if="v.templateFileUrl"
                      :href="baseUrl + v.templateFileUrl"
                      target="_blank"
                      class="ipd-version-item__link"
                      title="查看"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </a>
                    <button
                      class="ipd-version-item__dl"
                      @click="downloadFile(v.templateFileId)"
                      :disabled="!v.templateFileId"
                      title="下载"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 图纸面板 -->
            <div class="ipd-doc-panel ipd-doc-panel--drawing" :class="{ 'ipd-doc-panel--active': activeTabPkg === pkg.id && activeDocType === 'drawing' }">
              <div class="ipd-doc-panel__header">
                <div class="ipd-doc-panel__title">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
                  </svg>
                  图纸
                </div>
                <button
                  class="ipd-doc-panel__fetch-btn"
                  @click="fetchDrawing(pkg.id)"
                  :disabled="fetchingPkgId === pkg.id"
                  title="获取最新预览"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                    :class="{ 'spin': fetchingPkgId === pkg.id }">
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                  </svg>
                </button>
              </div>

              <!-- 有预览数据 -->
              <template v-if="pkg.drawVersion || drawDataMap[pkg.id]">
                <div class="ipd-doc-preview" v-if="drawDataMap[pkg.id] || pkg.drawVersion">
                  <div class="ipd-doc-preview__meta">
                    <div class="ipd-doc-preview__version-badge"
                      :class="(drawDataMap[pkg.id]?.isConfirmed ?? pkg.drawVersion?.isConfirmed) === 1
                        ? 'ipd-doc-preview__version-badge--confirmed'
                        : 'ipd-doc-preview__version-badge--draft'">
                      {{ (drawDataMap[pkg.id]?.version ?? pkg.drawVersion?.version) || '—' }}
                    </div>
                    <span class="ipd-doc-preview__status-text"
                      :class="(drawDataMap[pkg.id]?.isConfirmed ?? pkg.drawVersion?.isConfirmed) === 1
                        ? 'ipd-doc-preview__status-text--confirmed'
                        : 'ipd-doc-preview__status-text--draft'">
                      {{ (drawDataMap[pkg.id]?.isConfirmed ?? pkg.drawVersion?.isConfirmed) === 1 ? '已确认' : '草稿' }}
                    </span>
                  </div>

                  <div class="ipd-doc-preview__info-grid">
                    <div class="ipd-doc-preview__info-item">
                      <span class="ipd-doc-preview__info-label">文件ID</span>
                      <span class="ipd-doc-preview__info-value ipd-doc-preview__info-value--mono">
                        {{ (drawDataMap[pkg.id]?.fileId ?? pkg.drawVersion?.templateFileId) || '—' }}
                      </span>
                    </div>
                    <div class="ipd-doc-preview__info-item" v-if="drawDataMap[pkg.id]?.generateTime || pkg.drawVersion?.generateTime">
                      <span class="ipd-doc-preview__info-label">生成时间</span>
                      <span class="ipd-doc-preview__info-value">
                        {{ formatDate(drawDataMap[pkg.id]?.generateTime ?? pkg.drawVersion?.generateTime) }}
                      </span>
                    </div>
                  </div>

                  <!-- 操作按钮 -->
                  <div class="ipd-doc-preview__actions">
                    <a
                      v-if="drawDataMap[pkg.id]?.templateFileUrl || pkg.drawVersion?.templateFileUrl"
                      :href="baseUrl + (drawDataMap[pkg.id]?.templateFileUrl ?? pkg.drawVersion?.templateFileUrl)"
                      target="_blank"
                      class="ipd-btn ipd-btn--primary"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                      跳转查看
                    </a>
                    <button
                      class="ipd-btn ipd-btn--secondary"
                      @click="downloadFile((drawDataMap[pkg.id]?.fileId ?? pkg.drawVersion?.templateFileId) || '')"
                      :disabled="!drawDataMap[pkg.id]?.fileId && !pkg.drawVersion?.templateFileId"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      下载
                    </button>
                  </div>
                </div>
              </template>

              <!-- 无预览数据 -->
              <div class="ipd-doc-panel__no-data" v-else>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2d4a6e" stroke-width="1.2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span>暂无图纸</span>
                <button class="ipd-btn ipd-btn--ghost" @click="fetchDrawing(pkg.id)" :disabled="fetchingPkgId === pkg.id">
                  立即生成
                </button>
              </div>

              <!-- 历史版本 -->
              <div class="ipd-doc-panel__history" v-if="drawHistoryMap[pkg.id]?.length">
                <div class="ipd-doc-panel__history-title">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  历史版本
                </div>
                <div class="ipd-version-list">
                  <div
                    v-for="v in drawHistoryMap[pkg.id]"
                    :key="v.id"
                    class="ipd-version-item"
                  >
                    <span class="ipd-version-item__ver ipd-version-item__ver--mono">{{ v.version }}</span>
                    <span class="ipd-version-item__date">{{ formatDate(v.generateTime) }}</span>
                    <span class="ipd-version-item__badge"
                      :class="v.isConfirmed === 1 ? 'ipd-version-item__badge--confirmed' : 'ipd-version-item__badge--draft'">
                      {{ v.isConfirmed === 1 ? '已确认' : '草稿' }}
                    </span>
                    <a
                      v-if="v.templateFileUrl"
                      :href="baseUrl + v.templateFileUrl"
                      target="_blank"
                      class="ipd-version-item__link"
                      title="查看"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </a>
                    <button
                      class="ipd-version-item__dl"
                      @click="downloadFile(v.templateFileId)"
                      :disabled="!v.templateFileId"
                      title="下载"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- 全局加载 -->
    <div class="ipd-loading" v-else>
      <el-icon class="ipd-loading__icon" :size="28">
        <Loading />
      </el-icon>
      <span>加载数据包…</span>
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

interface PackageItemVO {
  id: number
  orderId: number
  orderCode: string
  packageCode: string
  packageSeq: number
  fileId: string
  fileName: string
  fileUrl: string
  fileSize: number
  fileCount: number
  uploadTime: string
  latestInstruction: PreviewVO | null
  latestDrawing: PreviewVO | null
}

interface PreviewVO {
  id: number
  version: string
  versionSeq: number
  templateFileId: string
  templateFileUrl: string
  revisedFileId: string | null
  revisedFileUrl: string | null
  generateTime: string
  revisedUploadTime: string | null
  isConfirmed: number
  confirmTime: string | null
  fileId?: string  // preview-url 接口返回的字段
}

interface VersionHistoryVO {
  id: number
  version: string
  versionSeq: number
  templateFileId: string
  templateFileUrl: string
  revisedFileId: string | null
  revisedFileUrl: string | null
  generateTime: string
  revisedUploadTime: string | null
  isConfirmed: number
  confirmTime: string | null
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

const width = '1000px'
const subtitle = computed(() => props.orderCode ? `订单号：${props.orderCode}` : '')
const baseUrl = import.meta.env.VITE_API_BASE_URL || ''

// ============================================================
// 状态
// ============================================================
const initLoading = ref(false)
const loading = ref(false)
const fetchingPkgId = ref<number | null>(null)
const packages = ref<PackageItemVO[]>([])

// 按包存储预览数据（fetch 后更新）
const instrDataMap = ref<Record<number, PreviewVO>>({})
const drawDataMap = ref<Record<number, PreviewVO>>({})
const instrHistoryMap = ref<Record<number, VersionHistoryVO[]>>({})
const drawHistoryMap = ref<Record<number, VersionHistoryVO[]>>({})

const activeTabPkg = ref<number | null>(null)
const activeDocType = ref<'instruction' | 'drawing'>('instruction')

// ============================================================
// 统计
// ============================================================
const instructionCount = computed(() => {
  return packages.value.reduce((sum, pkg) => {
    const history = instrHistoryMap.value[pkg.id] || []
    return sum + (pkg.instrVersion ? 1 : 0) + history.length
  }, 0)
})

const drawingCount = computed(() => {
  return packages.value.reduce((sum, pkg) => {
    const history = drawHistoryMap.value[pkg.id] || []
    return sum + (pkg.drawVersion ? 1 : 0) + history.length
  }, 0)
})

// ============================================================
// 加载主流程
// ============================================================
const loadAll = async () => {
  if (!props.orderId) return
  loading.value = true
  try {
    // 1. 加载数据包列表（已含最新版本信息）
    const pkgRes: any = await designPackageList(props.orderId)
    packages.value = pkgRes?.data ?? pkgRes ?? []

    // 2. 对每个包加载历史版本
    const historyPromises = packages.value.map(async (pkg) => {
      const [instrHistRes, drawHistRes] = await Promise.allSettled([
        designInstructionVersions(props.orderId!, pkg.id),
        designDrawingVersions(props.orderId!, pkg.id),
      ])

      if (instrHistRes.status === 'fulfilled') {
        const d: any = instrHistRes.value
        instrHistoryMap.value[pkg.id] = d?.data ?? d ?? []
      }
      if (drawHistRes.status === 'fulfilled') {
        const d: any = drawHistRes.value
        drawHistoryMap.value[pkg.id] = d?.data ?? d ?? []
      }
    })

    await Promise.allSettled(historyPromises)
  } finally {
    loading.value = false
  }
}

// ============================================================
// 获取指令单预览
// ============================================================
const fetchInstruction = async (pkgId: number) => {
  if (!props.orderId) return
  fetchingPkgId.value = pkgId
  activeTabPkg.value = pkgId
  activeDocType.value = 'instruction'
  try {
    const res: any = await designInstructionPreviewUrl(props.orderId, pkgId)
    const data = res?.data ?? res
    if (data) {
      instrDataMap.value[pkgId] = {
        id: data.id,
        version: data.version,
        versionSeq: data.versionSeq,
        templateFileId: data.templateFileId,
        templateFileUrl: data.templateFileUrl,
        revisedFileId: data.revisedFileId ?? null,
        revisedFileUrl: data.revisedFileUrl ?? null,
        generateTime: data.generateTime,
        revisedUploadTime: data.revisedUploadTime ?? null,
        isConfirmed: data.isConfirmed,
        confirmTime: data.confirmTime ?? null,
        fileId: data.fileId,
      }

      // 追加到历史版本
      if (!instrHistoryMap.value[pkgId]) instrHistoryMap.value[pkgId] = []
      const hist = instrHistoryMap.value[pkgId]
      if (!hist.find(v => v.id === data.id)) {
        hist.unshift({
          id: data.id,
          version: data.version,
          versionSeq: data.versionSeq,
          templateFileId: data.templateFileId ?? data.fileId ?? '',
          templateFileUrl: data.templateFileUrl,
          revisedFileId: data.revisedFileId ?? null,
          revisedFileUrl: data.revisedFileUrl ?? null,
          generateTime: data.generateTime,
          revisedUploadTime: data.revisedUploadTime ?? null,
          isConfirmed: data.isConfirmed,
          confirmTime: data.confirmTime ?? null,
        })
      }
    }
  } catch (e) {
    console.error('[IPD] fetchInstruction error', e)
  } finally {
    fetchingPkgId.value = null
  }
}

// ============================================================
// 获取图纸预览
// ============================================================
const fetchDrawing = async (pkgId: number) => {
  if (!props.orderId) return
  fetchingPkgId.value = pkgId
  activeTabPkg.value = pkgId
  activeDocType.value = 'drawing'
  try {
    const res: any = await designDrawingPreviewUrl(props.orderId, pkgId)
    const data = res?.data ?? res
    if (data) {
      drawDataMap.value[pkgId] = {
        id: data.id,
        version: data.version,
        versionSeq: data.versionSeq,
        templateFileId: data.templateFileId,
        templateFileUrl: data.templateFileUrl,
        revisedFileId: data.revisedFileId ?? null,
        revisedFileUrl: data.revisedFileUrl ?? null,
        generateTime: data.generateTime,
        revisedUploadTime: data.revisedUploadTime ?? null,
        isConfirmed: data.isConfirmed,
        confirmTime: data.confirmTime ?? null,
        fileId: data.fileId,
      }

      if (!drawHistoryMap.value[pkgId]) drawHistoryMap.value[pkgId] = []
      const hist = drawHistoryMap.value[pkgId]
      if (!hist.find(v => v.id === data.id)) {
        hist.unshift({
          id: data.id,
          version: data.version,
          versionSeq: data.versionSeq,
          templateFileId: data.templateFileId ?? data.fileId ?? '',
          templateFileUrl: data.templateFileUrl,
          revisedFileId: data.revisedFileId ?? null,
          revisedFileUrl: data.revisedFileUrl ?? null,
          generateTime: data.generateTime,
          revisedUploadTime: data.revisedUploadTime ?? null,
          isConfirmed: data.isConfirmed,
          confirmTime: data.confirmTime ?? null,
        })
      }
    }
  } catch (e) {
    console.error('[IPD] fetchDrawing error', e)
  } finally {
    fetchingPkgId.value = null
  }
}

// ============================================================
// 下载文件
// ============================================================
const downloadFile = (fileId: string) => {
  if (!fileId) return
  const url = baseUrl + designFileDownload(fileId)
  const a = document.createElement('a')
  a.href = url
  a.download = ''
  a.target = '_blank'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

// ============================================================
// 工具函数
// ============================================================
const formatDate = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  } catch {
    return dateStr
  }
}

// ============================================================
// 监听弹框打开
// ============================================================
watch(() => props.modelValue, async (val) => {
  if (val) {
    initLoading.value = true
    packages.value = []
    instrDataMap.value = {}
    drawDataMap.value = {}
    instrHistoryMap.value = {}
    drawHistoryMap.value = {}
    await loadAll()
    initLoading.value = false
  }
})
</script>

<style lang="scss" scoped>
@use 'sass:math' as math;

// ── 变量 ────────────────────────────────────────────────────────────────────────
.ipd-root {
  --ipd-bg: #0c1929;
  --ipd-surface: #132033;
  --ipd-surface-hover: #1a2a3f;
  --ipd-accent: #38bdf8;
  --ipd-accent-dim: rgba(56, 189, 248, 0.15);
  --ipd-accent-glow: rgba(56, 189, 248, 0.25);
  --ipd-border: rgba(56, 189, 248, 0.12);
  --ipd-border-bright: rgba(56, 189, 248, 0.3);
  --ipd-text: #e2e8f0;
  --ipd-text-muted: #64748b;
  --ipd-text-dim: #94a3b8;
  --ipd-green: #34d399;
  --ipd-green-dim: rgba(52, 211, 153, 0.12);
  --ipd-amber: #fbbf24;
  --ipd-amber-dim: rgba(251, 191, 36, 0.12);
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

// ── 动画 ────────────────────────────────────────────────────────────────────────
@keyframes ipdFadeUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

// ── 顶部统计条 ────────────────────────────────────────────────────────────────
.ipd-stats-bar {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 0 16px;
  height: 56px;
  background: var(--ipd-surface);
  border: 1px solid var(--ipd-border);
  border-radius: 12px;
  margin-bottom: 16px;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;

  // 网格纹理
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(var(--ipd-border) 1px, transparent 1px),
      linear-gradient(90deg, var(--ipd-border) 1px, transparent 1px);
    background-size: 20px 20px;
    opacity: 0.3;
    pointer-events: none;
  }
}

.ipd-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 20px;
  flex: 1;

  &:first-child { padding-left: 0; }
}

.ipd-stat__icon {
  color: var(--ipd-accent);
  flex-shrink: 0;
}

.ipd-stat__body {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.ipd-stat__num {
  font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
  font-size: 22px;
  font-weight: 800;
  color: var(--ipd-accent);
  line-height: 1;
  text-shadow: 0 0 12px var(--ipd-accent-glow);
}

.ipd-stat__label {
  font-size: 10px;
  font-weight: 600;
  color: var(--ipd-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.ipd-stats-sep {
  width: 1px;
  height: 32px;
  background: var(--ipd-border);
  flex-shrink: 0;
}

.ipd-refresh-btn {
  width: 32px;
  height: 32px;
  border: 1px solid var(--ipd-border);
  background: transparent;
  color: var(--ipd-accent);
  cursor: pointer;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  flex-shrink: 0;

  &:hover:not(:disabled) {
    background: var(--ipd-accent-dim);
    border-color: var(--ipd-accent);
  }

  &:disabled { opacity: 0.4; cursor: not-allowed; }
}

// ── 空状态 ────────────────────────────────────────────────────────────────────
.ipd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 64px 20px;
  text-align: center;

  &__title {
    font-size: 14px;
    font-weight: 600;
    color: var(--ipd-text-dim);
  }

  &__sub {
    font-size: 12px;
    color: var(--ipd-text-muted);
  }

  &__spin {
    animation: spin 0.8s linear infinite;
    color: var(--ipd-accent);
  }
}

// ── 加载 ────────────────────────────────────────────────────────────────────────
.ipd-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  height: 320px;
  color: var(--ipd-text-muted);
  font-size: 13px;

  .ipd-loading__icon {
    animation: spin 0.8s linear infinite;
    color: var(--ipd-accent);
  }
}

// ── 包列表 ──────────────────────────────────────────────────────────────────────
.ipd-packages {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: 560px;
  overflow-y: auto;
  padding-bottom: 8px;

  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.2); border-radius: 2px; }
}

// ── 包卡片 ──────────────────────────────────────────────────────────────────────
.ipd-pkg-card {
  border: 1px solid var(--ipd-border);
  border-radius: 12px;
  background: var(--ipd-surface);
  overflow: hidden;
  animation: ipdFadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover {
    border-color: var(--ipd-border-bright);
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3), 0 0 0 1px var(--ipd-border-bright);
  }
}

.ipd-pkg-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: linear-gradient(90deg, var(--ipd-surface-hover), transparent);
  border-bottom: 1px solid var(--ipd-border);
}

.ipd-pkg-card__header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ipd-pkg-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 800;
  color: var(--ipd-accent);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  background: var(--ipd-accent-dim);
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: 6px;
  padding: 3px 8px;

  svg { flex-shrink: 0; }
}

.ipd-pkg-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: var(--ipd-text-dim);
  letter-spacing: 0.3px;
}

.ipd-pkg-file-count {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 600;
  color: var(--ipd-text-muted);

  svg { flex-shrink: 0; }
}

// ── 双列文档行 ──────────────────────────────────────────────────────────────────
.ipd-doc-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
}

// ── 文档面板 ────────────────────────────────────────────────────────────────────
.ipd-doc-panel {
  padding: 12px 14px;
  transition: background 0.2s;
  position: relative;

  &--instruction {
    border-right: 1px solid var(--ipd-border);

    &.ipd-doc-panel--active {
      background: rgba(56, 189, 248, 0.04);
    }
  }

  &--drawing {
    &.ipd-doc-panel--active {
      background: rgba(52, 211, 153, 0.04);
    }
  }
}

.ipd-doc-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.ipd-doc-panel__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 800;
  color: var(--ipd-text-dim);
  text-transform: uppercase;
  letter-spacing: 0.8px;

  svg { color: var(--ipd-accent); }
}

.ipd-doc-panel--drawing .ipd-doc-panel__title svg {
  color: var(--ipd-green);
}

.ipd-doc-panel__fetch-btn {
  width: 24px;
  height: 24px;
  border: 1px solid var(--ipd-border);
  background: transparent;
  color: var(--ipd-text-muted);
  cursor: pointer;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  padding: 0;

  &:hover:not(:disabled) {
    border-color: var(--ipd-accent);
    color: var(--ipd-accent);
    background: var(--ipd-accent-dim);
  }

  &:disabled { opacity: 0.4; cursor: not-allowed; }
}

// ── 预览信息 ────────────────────────────────────────────────────────────────────
.ipd-doc-preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ipd-doc-preview__meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ipd-doc-preview__version-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 6px;
  letter-spacing: 0.5px;

  &--draft {
    background: var(--ipd-amber-dim);
    color: var(--ipd-amber);
    border: 1px solid rgba(251, 191, 36, 0.3);
  }

  &--confirmed {
    background: var(--ipd-green-dim);
    color: var(--ipd-green);
    border: 1px solid rgba(52, 211, 153, 0.3);
  }
}

.ipd-doc-preview__status-text {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &--draft { color: var(--ipd-amber); }
  &--confirmed { color: var(--ipd-green); }
}

.ipd-doc-preview__info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.ipd-doc-preview__info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ipd-doc-preview__info-label {
  font-size: 9px;
  font-weight: 700;
  color: var(--ipd-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.ipd-doc-preview__info-value {
  font-size: 11px;
  font-weight: 600;
  color: var(--ipd-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &--mono {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: var(--ipd-accent);
  }
}

.ipd-doc-preview__actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

// ── 按钮 ─────────────────────────────────────────────────────────────────────────
.ipd-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 6px;
  cursor: pointer;
  border: none;
  transition: all 0.15s;
  text-decoration: none;
  white-space: nowrap;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    pointer-events: none;
  }

  &--primary {
    background: var(--ipd-accent-dim);
    color: var(--ipd-accent);
    border: 1px solid rgba(56, 189, 248, 0.3);

    &:hover {
      background: rgba(56, 189, 248, 0.25);
      border-color: var(--ipd-accent);
      box-shadow: 0 0 12px var(--ipd-accent-glow);
    }
  }

  &--secondary {
    background: rgba(100, 116, 139, 0.15);
    color: var(--ipd-text-dim);
    border: 1px solid var(--ipd-border);

    &:hover {
      background: rgba(100, 116, 139, 0.25);
      border-color: rgba(100, 116, 139, 0.4);
      color: var(--ipd-text);
    }
  }

  &--ghost {
    background: transparent;
    color: var(--ipd-accent);
    border: 1px dashed rgba(56, 189, 248, 0.3);
    font-size: 10px;
    padding: 4px 10px;

    &:hover {
      background: var(--ipd-accent-dim);
      border-color: var(--ipd-accent);
    }
  }
}

// ── 无数据状态 ──────────────────────────────────────────────────────────────────
.ipd-doc-panel__no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 8px;
  text-align: center;
  color: var(--ipd-text-muted);
  font-size: 11px;
}

// ── 历史版本 ────────────────────────────────────────────────────────────────────
.ipd-doc-panel__history {
  margin-top: 10px;
  border-top: 1px dashed var(--ipd-border);
  padding-top: 8px;
}

.ipd-doc-panel__history-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9px;
  font-weight: 800;
  color: var(--ipd-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 6px;

  svg { flex-shrink: 0; }
}

.ipd-version-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 120px;
  overflow-y: auto;

  &::-webkit-scrollbar { width: 3px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: var(--ipd-border); border-radius: 2px; }
}

.ipd-version-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--ipd-border);
  border-radius: 6px;
  transition: background 0.15s;

  &:hover {
    background: var(--ipd-surface-hover);
  }
}

.ipd-version-item__ver {
  font-size: 11px;
  font-weight: 700;
  color: var(--ipd-text-dim);
  min-width: 40px;

  &--mono {
    font-family: 'JetBrains Mono', monospace;
    color: var(--ipd-accent);
    font-size: 10px;
  }
}

.ipd-version-item__date {
  flex: 1;
  font-size: 10px;
  color: var(--ipd-text-muted);
  font-family: 'JetBrains Mono', monospace;
}

.ipd-version-item__badge {
  font-size: 9px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.3px;

  &--draft {
    background: var(--ipd-amber-dim);
    color: var(--ipd-amber);
  }

  &--confirmed {
    background: var(--ipd-green-dim);
    color: var(--ipd-green);
  }
}

.ipd-version-item__link,
.ipd-version-item__dl {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  cursor: pointer;
  border: none;
  transition: all 0.15s;
  flex-shrink: 0;
}

.ipd-version-item__link {
  background: var(--ipd-accent-dim);
  color: var(--ipd-accent);
  text-decoration: none;

  &:hover {
    background: rgba(56, 189, 248, 0.25);
    box-shadow: 0 0 8px var(--ipd-accent-glow);
  }
}

.ipd-version-item__dl {
  background: rgba(100, 116, 139, 0.15);
  color: var(--ipd-text-muted);

  &:hover:not(:disabled) {
    background: rgba(100, 116, 139, 0.3);
    color: var(--ipd-text);
  }

  &:disabled { opacity: 0.3; cursor: not-allowed; }
}
</style>
