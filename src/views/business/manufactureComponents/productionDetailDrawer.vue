<template>
  <dialog-modal
    v-model="visible"
    title="生产工单详情"
    :subtitle="detail?.productionNo || ''"
    width="1100px"
    :show-footer="false"
    @modal-close="visible = false">
    <div class="dlr-root" v-if="detail">
      <!-- Left Sidebar -->
      <aside class="dlr-slidebar">
        <!-- Patient Identity Card -->
        <div class="dwd-pt-card">
          <div class="dwd-pt-avatar">
            <span>{{ detail.patientName?.charAt(0) || '?' }}</span>
          </div>
          <div class="dwd-pt-meta">
            <div class="dwd-pt-name">{{ detail.patientName }}</div>
            <div class="dwd-pt-tags">
              <span class="dwd-pt-tag">{{ detail.hospitalName?.slice(0, 6) || '—' }}</span>
              <span class="dwd-pt-tag-sep" v-if="detail.hospitalDeptName">/</span>
              <span class="dwd-pt-tag" v-if="detail.hospitalDeptName">{{ detail.hospitalDeptName }}</span>
            </div>
          </div>
          <div class="dwd-pt-indicator" :class="`is-${detail.status}`"></div>
        </div>

        <!-- Hospital & Dept & Doctor -->
        <div class="dwd-org-block">
          <div class="dwd-org-row">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span class="dwd-org-row__value">{{ detail.hospitalName }}</span>
          </div>
          <div class="dwd-org-row" v-if="detail.hospitalDeptName">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span class="dwd-org-row__value">{{ detail.hospitalDeptName }}</span>
          </div>
        </div>

        <!-- Divider -->
        <div class="dwd-sidebar-rule"></div>

        <!-- Production Info Grid -->
        <div class="dwd-order-grid">
          <div class="dwd-order-grid__label">生产状态</div>
          <div class="dwd-order-grid__value">
            <el-tag size="small" :type="statusTagType(detail.status)" effect="dark">
              {{ detail.statusName }}
            </el-tag>
          </div>

          <div class="dwd-order-grid__label">生产批号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.productionNo || '—' }}
          </div>

          <div class="dwd-order-grid__label">订单编号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.orderCode || '—' }}</div>

          <div class="dwd-order-grid__label">数据包编号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.packageCode || '—' }}</div>

          <div class="dwd-order-grid__label">产品标识</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.productMark || '—' }}</div>

          <div class="dwd-order-grid__label">生产中心</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.centerName || '—' }}
          </div>

          <div class="dwd-order-grid__label">负责人</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.producerName || '—' }}
          </div>

          <div class="dwd-order-grid__label">包装数量</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.packQuantity }} 件</div>

          <div class="dwd-order-grid__label">期望交付</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.expectedDeliveryDate || '—' }}
          </div>

          <div class="dwd-order-grid__label">实际开始</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.actualStartTime || '—' }}
          </div>

          <div class="dwd-order-grid__label">实际完成</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.actualFinishTime || '—' }}
          </div>

          <div class="dwd-order-grid__label">创建时间</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ detail.createTime || '—' }}
          </div>
        </div>

        <!-- Divider -->
        <div class="dwd-sidebar-rule"></div>

        <!-- Flags -->
        <div class="dwd-sidebar-flags">
          <div class="dwd-flag-item dwd-flag-item--urgent" v-if="detail.isUrgent === 1">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            加急
          </div>
        </div>
      </aside>

      <!-- Right Main Content -->
      <main class="dlr-main">
        <!-- 01 重建项目 -->
        <section class="form-section" v-if="detail.productList && detail.productList.length > 0">
          <div class="form-section-header">
            <span class="form-section-num">01</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">产品信息</span>
            <span class="form-section-count">{{ detail.productList.length }}</span>
          </div>
          <div class="dwd-rebuild-grid">
            <div v-for="(item, idx) in detail.productList" :key="idx" class="dwd-rebuild-card">
              <div class="dwd-rebuild-card__header">
                <div class="dwd-rebuild-card__part-chip">规格</div>
                <div class="dwd-rebuild-card__name">{{ item.productName }}</div>
              </div>
              <div class="dwd-rebuild-card__reqs">
                <div v-if="item.specName" class="dwd-rebuild-req">
                  <span class="dwd-rebuild-req__tag">规格</span>
                  <span class="dwd-rebuild-req__text">{{ item.specName }}</span>
                </div>
                <div v-if="item.materialName" class="dwd-rebuild-req">
                  <span class="dwd-rebuild-req__tag">材质</span>
                  <span class="dwd-rebuild-req__text">{{ item.materialName }}</span>
                </div>
                <div v-if="item.quantity" class="dwd-rebuild-req">
                  <span class="dwd-rebuild-req__tag">数量</span>
                  <span class="dwd-rebuild-req__text">{{ item.quantity }} 件</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 02 生产进度 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">02</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">生产进度</span>
          </div>
          <div class="progress-steps">
            <div
              v-for="(step, idx) in progressSteps"
              :key="step.value"
              class="ps-item"
              :class="{
                'is-done': detail.status > step.value,
                'is-active': detail.status === step.value,
                'is-waiting': detail.status < step.value,
              }">
              <div class="ps-dot">
                <svg v-if="detail.status > step.value" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <div class="ps-label">{{ step.label }}</div>
            </div>
          </div>
        </section>

        <!-- 03 指令单 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">03</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">指令单</span>
          </div>
          <template v-if="detail.packageInfo?.latestInstruction">
            <div class="dwd-file-card">
              <div class="dwd-file-card__icon instruction">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div class="dwd-file-card__info">
                <span class="dwd-file-card__name">指令单 {{ detail.packageInfo.latestInstruction.version }}</span>
              </div>
              <div class="dwd-file-card__actions">
                <el-button size="small" plain @click="handlePreview(detail.packageInfo?.latestInstruction?.revisedFileUrl || detail.packageInfo?.latestInstruction?.templateFileUrl || '', '指令单')">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  预览
                </el-button>
                <el-button size="small" plain @click="handleDownload(detail.packageInfo?.latestInstruction?.revisedFileUrl || detail.packageInfo?.latestInstruction?.templateFileUrl || '')">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </el-button>
              </div>
            </div>
          </template>
          <div v-else class="dwd-empty">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span>暂无指令单</span>
          </div>
        </section>

        <!-- 04 图纸 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">04</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">图纸</span>
          </div>
          <template v-if="detail.packageInfo?.latestDrawing">
            <div class="dwd-file-card">
              <div class="dwd-file-card__icon drawing">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <div class="dwd-file-card__info">
                <span class="dwd-file-card__name">图纸 {{ detail.packageInfo.latestDrawing.version }}</span>
              </div>
              <div class="dwd-file-card__actions">
                <el-button size="small" plain @click="handlePreview(detail.packageInfo?.latestDrawing?.revisedFileUrl || detail.packageInfo?.latestDrawing?.templateFileUrl || '', '图纸')">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  预览
                </el-button>
                <el-button size="small" plain @click="handleDownload(detail.packageInfo?.latestDrawing?.revisedFileUrl || detail.packageInfo?.latestDrawing?.templateFileUrl || '')">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </el-button>
              </div>
            </div>
          </template>
          <div v-else class="dwd-empty">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>暂无图纸</span>
          </div>
        </section>

        <!-- 05 数据包下载 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">05</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">数据包下载</span>
          </div>
          <template v-if="detail.packageInfo?.zipFile">
            <div class="dwd-file-card">
              <div class="dwd-file-card__icon download">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </div>
              <div class="dwd-file-card__info">
                <span class="dwd-file-card__name">{{ detail.packageInfo.zipFile.fileName }}</span>
                <span class="dwd-file-card__size">{{ formatSize(detail.packageInfo.zipFile.fileSize) }}</span>
              </div>
              <div class="dwd-file-card__actions">
                <el-button size="small" type="primary" @click="handleDownload(detail.packageInfo?.zipFile?.fileUrl || '')">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  下载
                </el-button>
              </div>
            </div>
          </template>
          <div v-else class="dwd-empty">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            <span>暂无数据包</span>
          </div>
        </section>
      </main>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'

interface ProductListItem {
  productName: string
  specName: string
  materialName: string
  quantity: number
}

interface PackageInfo {
  latestInstruction: { id: number; version: string; revisedFileUrl: string; templateFileUrl: string; isConfirmed: number } | null
  latestDrawing: { id: number; version: string; revisedFileUrl: string; templateFileUrl: string; isConfirmed: number } | null
  zipFile: { fileName: string; fileUrl: string; fileSize: number } | null
}

interface DetailVO {
  id: number
  productionNo: string
  orderCode: string
  packageCode: string
  patientName: string
  hospitalName: string
  hospitalDeptName: string
  productMark: string
  packQuantity: number
  isUrgent: number
  status: number
  statusName: string
  centerName: string
  producerName: string
  expectedDeliveryDate: string
  actualStartTime: string
  actualFinishTime: string
  createTime: string
  productList: ProductListItem[]
  packageInfo: PackageInfo
}

const MOCK_DETAIL: Record<number, DetailVO> = {
  1: {
    id: 1, productionNo: '20260513000001-1', orderCode: '20260513000001', packageCode: '20260513000001-PKG-1',
    patientName: '张伟', hospitalName: '上海市第一人民医院', hospitalDeptName: '口腔科',
    productMark: '定制式3D打印种植导板', packQuantity: 2, isUrgent: 1,
    status: 3010, statusName: '设计完成', centerName: '', producerName: '',
    expectedDeliveryDate: '2026-05-20', actualStartTime: '', actualFinishTime: '',
    createTime: '2026-05-13 08:00:00',
    productList: [
      { productName: '定制式3D打印种植导板', specName: 'L号', materialName: '光敏树脂', quantity: 2 }
    ],
    packageInfo: {
      latestInstruction: { id: 1, version: 'V1', revisedFileUrl: '/static/生产指令单.xlsx', templateFileUrl: '/static/生产指令单.xlsx', isConfirmed: 1 },
      latestDrawing: { id: 1, version: 'V1', revisedFileUrl: '/static/图纸.xlsx', templateFileUrl: '/static/图纸.xlsx', isConfirmed: 0 },
      zipFile: { fileName: '20260513000001-PKG-1.zip', fileUrl: '/static/package.zip', fileSize: 5242880 }
    }
  },
  2: {
    id: 2, productionNo: '20260513000002-1', orderCode: '20260513000002', packageCode: '20260513000002-PKG-1',
    patientName: '赵丽', hospitalName: '广州医科大学附属第一医院', hospitalDeptName: '口腔科',
    productMark: '正畸托槽定位器', packQuantity: 1, isUrgent: 0,
    status: 3020, statusName: '待打印', centerName: '生产中心A', producerName: '李师傅',
    expectedDeliveryDate: '2026-05-22', actualStartTime: '2026-05-14 09:00:00', actualFinishTime: '',
    createTime: '2026-05-13 09:30:00',
    productList: [
      { productName: '正畸托槽定位器', specName: 'M号', materialName: '光敏树脂', quantity: 1 }
    ],
    packageInfo: {
      latestInstruction: { id: 2, version: 'V2', revisedFileUrl: '/static/生产指令单.xlsx', templateFileUrl: '/static/生产指令单.xlsx', isConfirmed: 1 },
      latestDrawing: null,
      zipFile: { fileName: '20260513000002-PKG-1.zip', fileUrl: '/static/package.zip', fileSize: 1048576 }
    }
  },
  3: {
    id: 3, productionNo: '20260513000003-1', orderCode: '20260513000003', packageCode: '20260513000003-PKG-1',
    patientName: '孙杰', hospitalName: '中山大学附属第一医院', hospitalDeptName: '骨科',
    productMark: '骨折复位固定板', packQuantity: 1, isUrgent: 1,
    status: 3030, statusName: '打印中', centerName: '生产中心B', producerName: '王师傅',
    expectedDeliveryDate: '2026-05-18', actualStartTime: '2026-05-13 10:00:00', actualFinishTime: '',
    createTime: '2026-05-13 10:15:00',
    productList: [
      { productName: '骨折复位固定板', specName: 'S号', materialName: 'PLA', quantity: 1 }
    ],
    packageInfo: {
      latestInstruction: { id: 3, version: 'V1', revisedFileUrl: '/static/生产指令单.xlsx', templateFileUrl: '/static/生产指令单.xlsx', isConfirmed: 1 },
      latestDrawing: { id: 2, version: 'V1', revisedFileUrl: '/static/图纸.xlsx', templateFileUrl: '/static/图纸.xlsx', isConfirmed: 1 },
      zipFile: { fileName: '20260513000003-PKG-1.zip', fileUrl: '/static/package.zip', fileSize: 3145728 }
    }
  },
  4: {
    id: 4, productionNo: '20260512000001-1', orderCode: '20260512000001', packageCode: '20260512000001-PKG-1',
    patientName: '刘洋', hospitalName: '武汉大学口腔医院', hospitalDeptName: '口腔科',
    productMark: '全口义齿蜡型', packQuantity: 1, isUrgent: 0,
    status: 3040, statusName: '打印完成', centerName: '生产中心A', producerName: '张师傅',
    expectedDeliveryDate: '2026-05-19', actualStartTime: '2026-05-12 08:00:00', actualFinishTime: '',
    createTime: '2026-05-12 14:00:00',
    productList: [
      { productName: '全口义齿蜡型', specName: '标准', materialName: '光敏树脂', quantity: 1 }
    ],
    packageInfo: {
      latestInstruction: { id: 4, version: 'V1', revisedFileUrl: '/static/生产指令单.xlsx', templateFileUrl: '/static/生产指令单.xlsx', isConfirmed: 1 },
      latestDrawing: { id: 3, version: 'V1', revisedFileUrl: '/static/图纸.xlsx', templateFileUrl: '/static/图纸.xlsx', isConfirmed: 1 },
      zipFile: null
    }
  },
}

const props = defineProps<{ modelValue: boolean; id: number | null }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const detail = ref<DetailVO | null>(null)

const STATUS_TAG: Record<number, string> = {
  3010: 'info', 3020: 'warning', 3030: 'primary',
  3040: 'success', 3050: 'warning', 3060: 'primary', 3070: 'success',
}
const statusTagType = (s: number) => (STATUS_TAG[s] || 'info') as any

const progressSteps = [
  { value: 3010, label: '设计完成' },
  { value: 3020, label: '待打印' },
  { value: 3030, label: '打印中' },
  { value: 3040, label: '打印完成' },
  { value: 3050, label: '后处理' },
  { value: 3060, label: '打包' },
  { value: 3070, label: '入库' },
]

const formatSize = (bytes: number) => {
  if (!bytes) return '—'
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const handlePreview = (url: string, name: string) => {
  if (!url) { ElMessage.warning('文件地址无效'); return }
  window.open(url, '_blank')
}

const handleDownload = (url: string) => {
  if (!url) { ElMessage.warning('文件地址无效'); return }
  window.open(url, '_blank')
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.id) {
    loading.value = true
    setTimeout(() => {
      detail.value = MOCK_DETAIL[props.id!] ?? MOCK_DETAIL[1]
      loading.value = false
    }, 300)
  } else {
    detail.value = null
  }
})

watch(visible, (val) => { if (!val) emit('update:modelValue', false) })
</script>

<style scoped lang="scss">
@use '@/assets/style/dialogLeftRight.scss' as *;

// ── Patient Identity Card ───────────────────────────────────────────────────────
.dwd-pt-card {
  margin: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 14px;
  margin-bottom: 14px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  animation: sidebarSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(14, 165, 233, 0.15) 0%, transparent 70%);
    pointer-events: none;
  }
}

.dwd-pt-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.5px;
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.3);
}

.dwd-pt-meta {
  flex: 1;
  min-width: 0;
}

.dwd-pt-name {
  font-size: 14px;
  font-weight: 800;
  color: #1e293b;
  letter-spacing: 0.3px;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dwd-pt-tags {
  display: flex;
  align-items: center;
  gap: 3px;
}

.dwd-pt-tag {
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
}

.dwd-pt-tag-sep {
  color: #cbd5e1;
  font-size: 10px;
}

.dwd-pt-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;

  &.is-3010 {
    background: #64748b;
    box-shadow: 0 0 6px rgba(100, 116, 139, 0.4);
  }

  &.is-3020 {
    background: #f59e0b;
    box-shadow: 0 0 6px rgba(245, 158, 11, 0.5);
    animation: statusPulse 2s ease-in-out infinite;
  }

  &.is-3030 {
    background: #6366f1;
    box-shadow: 0 0 8px rgba(99, 102, 241, 0.6);
    animation: statusPulse 2s ease-in-out infinite;
  }

  &.is-3040,
  &.is-3070 {
    background: #10b981;
    box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
  }

  &.is-3050 {
    background: #f59e0b;
    box-shadow: 0 0 8px rgba(245, 158, 11, 0.6);
    animation: statusPulse 2s ease-in-out infinite;
  }

  &.is-3060 {
    background: #6366f1;
    box-shadow: 0 0 8px rgba(99, 102, 241, 0.6);
    animation: statusPulse 2s ease-in-out infinite;
  }
}

@keyframes sidebarSlideIn {
  from { opacity: 0; transform: translateX(-12px); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes statusPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

// ── Hospital & Dept ────────────────────────────────────────────────────────────
.dwd-org-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 20px;
  margin-bottom: 14px;
  animation: sidebarSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.06s both;
}

.dwd-org-row {
  display: flex;
  align-items: center;
  gap: 6px;

  svg {
    flex-shrink: 0;
    color: #94a3b8;
    opacity: 0.8;
  }
}

.dwd-org-row__value {
  font-size: 11.5px;
  color: #475569;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── Rule ───────────────────────────────────────────────────────────────────────
.dwd-sidebar-rule {
  height: 1px;
  background: linear-gradient(to right, rgba(14, 165, 233, 0.3), rgba(99, 102, 241, 0.1), transparent);
  margin: 0 10px 10px;
}

// ── Order Info Grid ─────────────────────────────────────────────────────────────
.dwd-order-grid {
  padding: 0 20px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0;
  margin-bottom: 14px;
  animation: sidebarSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
}

.dwd-order-grid__label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  padding: 6px 0;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;

  &:nth-last-child(-n+2) {
    border-bottom: none;
  }
}

.dwd-order-grid__value {
  padding: 6px 8px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  gap: 6px;

  &:nth-last-child(-n+2) {
    border-bottom: none;
  }
}

.dwd-order-grid__value--mono {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', 'Cascadia Code', monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── Flags ──────────────────────────────────────────────────────────────────────
.dwd-sidebar-flags {
  margin: 0 15px;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  animation: sidebarSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.18s both;
}

.dwd-flag-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  border: 1px solid;
  letter-spacing: 0.2px;

  &--urgent {
    background: rgba(239, 68, 68, .08);
    border-color: rgba(239, 68, 68, .25);
    color: #dc2626;
  }
}

// ── Rebuild Projects ────────────────────────────────────────────────────────────
.dwd-rebuild-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 10px;
}

.dwd-rebuild-card {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 14px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: #0ea5e9;
    box-shadow: 0 4px 16px rgba(14, 165, 233, 0.1);
    transform: translateY(-1px);
  }
}

.dwd-rebuild-card__header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.dwd-rebuild-card__part-chip {
  font-size: 9.5px;
  font-weight: 800;
  color: #fff;
  background: #0ea5e9;
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.dwd-rebuild-card__name {
  font-size: 13px;
  font-weight: 800;
  color: #1e293b;
  letter-spacing: 0.2px;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dwd-rebuild-card__reqs {
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-top: 1px solid #f1f5f9;
  padding-top: 8px;
}

.dwd-rebuild-req {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.dwd-rebuild-req__tag {
  font-size: 9.5px;
  font-weight: 800;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: 28px;
  flex-shrink: 0;
  padding-top: 1px;
}

.dwd-rebuild-req__text {
  font-size: 11.5px;
  color: #475569;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-all;
}

// ── Progress Steps ─────────────────────────────────────────────────────────────
.progress-steps {
  display: flex;
  align-items: center;
  gap: 0;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 16px;
  overflow-x: auto;
}

.ps-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 60px;
  position: relative;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 10px;
    left: calc(50% + 12px);
    width: calc(100% - 24px);
    height: 2px;
    background: #e2e8f0;
    z-index: 0;
  }

  &.is-done {
    .ps-dot {
      background: #10b981;
      border-color: #10b981;
      color: #fff;
    }
    .ps-label { color: #10b981; }
    &:not(:last-child)::after { background: #10b981; }
  }

  &.is-active {
    .ps-dot {
      background: #0ea5e9;
      border-color: #0ea5e9;
      color: #fff;
      box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.15);
    }
    .ps-label { color: #0ea5e9; font-weight: 700; }
    &:not(:last-child)::after { background: linear-gradient(to right, #0ea5e9, #e2e8f0); }
  }

  &.is-waiting {
    .ps-dot {
      background: #fff;
      border-color: #e2e8f0;
      color: #94a3b8;
    }
    .ps-label { color: #94a3b8; }
  }
}

.ps-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  transition: all 0.2s;
  z-index: 1;
}

.ps-label {
  font-size: 10px;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
  letter-spacing: 0.3px;
}

// ── File Card ─────────────────────────────────────────────────────────────────
.dwd-file-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: #0ea5e9;
    box-shadow: 0 4px 16px rgba(14, 165, 233, 0.08);
    transform: translateY(-1px);
  }

  &__icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    &.instruction { background: #7c3aed; }
    &.drawing { background: #0369a1; }
    &.download { background: #0d9488; }
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  &__name {
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__size {
    font-size: 11px;
    color: #94a3b8;
  }

  &__actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }
}

// ── Empty ─────────────────────────────────────────────────────────────────────
.dwd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 24px;
  color: #cbd5e1;

  svg { opacity: 0.4; }
  span { font-size: 12px; font-weight: 600; }
}
</style>
