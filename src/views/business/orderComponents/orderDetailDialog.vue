<template>
  <dialog-modal v-model="visible" :title="isDraft ? '草稿详情' : '订单详情'"
    :subtitle="order?.orderCode || (order?.id ? `草稿 #${order.id}` : '')" width="1100px" :show-footer="!isDraft"
    @modal-close="visible = false">
    <div class="dlr-root" v-if="order">
      <!-- Left Sidebar -->
      <aside class="dlr-slidebar">
        <!-- Patient Identity Card -->
        <div class="dwd-pt-card">
          <div class="dwd-pt-avatar">
            <span>{{ order.patientName?.charAt(0) || '?' }}</span>
          </div>
          <div class="dwd-pt-meta">
            <div class="dwd-pt-name">{{ order.patientName }}</div>
            <div class="dwd-pt-tags">
              <span class="dwd-pt-tag">{{ order.patientGenderName }}</span>
              <span class="dwd-pt-tag-sep">/</span>
              <span class="dwd-pt-tag">{{ order.patientAge }}岁</span>
              <span class="dwd-pt-tag-sep" v-if="!isDraft">/</span>
              <span class="dwd-pt-tag" v-if="!isDraft">{{ order.statusName }}</span>
            </div>
          </div>
          <div class="dwd-pt-indicator" v-if="!isDraft" :class="`is-${(order as any).status}`"></div>
        </div>

        <!-- Hospital & Dept & Doctor -->
        <div class="dwd-org-block">
          <div class="dwd-org-row">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span class="dwd-org-row__value">{{ order.hospitalName }}</span>
          </div>
          <div class="dwd-org-row">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span class="dwd-org-row__value">{{ order.hospitalDeptName }}</span>
          </div>
          <div class="dwd-org-row">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span class="dwd-org-row__value">{{ order.doctorName }}</span>
          </div>
        </div>

        <!-- Divider -->
        <div class="dwd-sidebar-rule"></div>

        <!-- Order Info Grid -->
        <div class="dwd-order-grid">
          <div class="dwd-order-grid__label">订单类型</div>
          <div class="dwd-order-grid__value">
            <el-tag size="small" :type="order.orderType === 1 ? 'primary' : 'warning'" effect="dark">
              {{ order.orderTypeName }}
            </el-tag>
          </div>

          <div class="dwd-order-grid__label">业务类型</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ (order as any).businessTypeName || order.businessType || '—' }}
          </div>

          <div class="dwd-order-grid__label">提单机构</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ order.orgName }}</div>

          <div class="dwd-order-grid__label">操作员</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ safeOperatorName }}</div>

          <div class="dwd-order-grid__label" v-if="!isDraft">设计师</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono" v-if="!isDraft">
            {{ order.designerName || '—' }}
          </div>

          <div class="dwd-order-grid__label" v-if="isDraft">联系电话</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono" v-if="isDraft">
            {{ safeOperatorPhone }}
          </div>

          <div class="dwd-order-grid__label">地区</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ order.fullAreaName || '—' }}</div>

          <div class="dwd-order-grid__label">期望交付</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ order.expectedDeliveryDate ? dayjs(order.expectedDeliveryDate).format('YYYY-MM-DD HH:mm') : '—' }}
          </div>

          <div class="dwd-order-grid__label">创建时间</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">
            {{ order.createTime ? dayjs(order.createTime).format('YYYY-MM-DD HH:mm') : '—' }}
          </div>
        </div>

        <!-- Divider -->
        <div class="dwd-sidebar-rule"></div>

        <!-- Flags -->
        <div class="dwd-sidebar-flags">
          <div class="dwd-flag-item dwd-flag-item--urgent" v-if="order.isUrgent === 1">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            加急
          </div>
          <div class="dwd-flag-item dwd-flag-item--postal" v-if="order.isPostal === 1">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            邮寄
          </div>
          <div class="dwd-flag-item dwd-flag-item--delivery" v-if="order.needsPhysicalDelivery === 1">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
            实体交付
          </div>
        </div>
        <div class="dwd-flag-addr" v-if="order.isPostal === 1 && order.postalAddress">
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span style="flex:1;word-break:break-all">{{ order.postalAddress }}</span>
        </div>
      </aside>

      <!-- Right Main Content -->
      <main class="dlr-main">
        <!-- 01 重建项目 -->
        <section class="dwd-section" v-if="order.items && order.items.length > 0">
          <div class="dwd-section-eyebrow">
            <span class="dwd-section-eyebrow__num">01</span>
            <span class="dwd-section-eyebrow__line"></span>
            <span class="dwd-section-eyebrow__title">重建项目</span>
            <span class="dwd-section-eyebrow__count">{{ order.items.length }}</span>
          </div>
          <div class="dwd-rebuild-grid">
            <div v-for="(item, idx) in order.items" :key="idx" class="dwd-rebuild-card">
              <div class="dwd-rebuild-card__header">
                <div class="dwd-rebuild-card__part-chip">{{ item.bodyPartName }}</div>
                <div class="dwd-rebuild-card__name">{{ item.projectName }}</div>
                <el-tag v-if="item.categoryName" size="small" effect="plain">{{ item.categoryName }}</el-tag>
              </div>
              <div class="dwd-rebuild-card__reqs"
                v-if="item.projectDesc || item.formingRequirement || item.otherRequirement">
                <div v-if="item.projectDesc" class="dwd-rebuild-req">
                  <span class="dwd-rebuild-req__tag">说明</span>
                  <span class="dwd-rebuild-req__text">{{ item.projectDesc }}</span>
                </div>
                <div v-if="item.formingRequirement" class="dwd-rebuild-req">
                  <span class="dwd-rebuild-req__tag">成型</span>
                  <span class="dwd-rebuild-req__text">{{ item.formingRequirement }}</span>
                </div>
                <div v-if="item.otherRequirement" class="dwd-rebuild-req">
                  <span class="dwd-rebuild-req__tag">其他</span>
                  <span class="dwd-rebuild-req__text">{{ item.otherRequirement }}</span>
                </div>
              </div>
              <div class="dwd-rebuild-card__footer" v-if="item.projectEstimatedHours">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {{ item.projectEstimatedHours }}h
              </div>
            </div>
          </div>
        </section>

        <!-- 02 影像文件 -->
        <section class="dwd-section"
          v-if="(order.imageDataFiles && order.imageDataFiles.length > 0) || (order.imageReportFiles && order.imageReportFiles.length > 0)">
          <div class="dwd-section-eyebrow">
            <span class="dwd-section-eyebrow__num">02</span>
            <span class="dwd-section-eyebrow__line"></span>
            <span class="dwd-section-eyebrow__title">影像文件</span>
            <span class="dwd-section-eyebrow__count">
              {{ (order.imageDataFiles?.length || 0) + (order.imageReportFiles?.length || 0) }}
            </span>
          </div>

          <!-- 原始影像数据 -->
          <div v-if="order.imageDataFiles?.length" class="dwd-img-zone">
            <div class="dwd-img-zone__label">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              原始影像数据
            </div>
            <div class="dwd-img-grid">
              <div v-for="f in order.imageDataFiles" :key="f.fileId" class="dwd-img-card">
                <div class="dwd-img-card__thumb">
                  <img v-if="f.thUrl" :src="f.thUrl" :alt="f.fileName"
                    @error="(e) => (e.target as HTMLImageElement).style.display = 'none'" />
                  <div v-else class="dwd-img-card__thumb-empty">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                    </svg>
                  </div>
                </div>
                <div class="dwd-img-card__info">
                  <span class="dwd-img-card__name">{{ f.fileName }}</span>
                  <span class="dwd-img-card__meta">{{ f.fileSizeText }}</span>
                </div>
                <el-button link class="dwd-img-card__dl" @click="handleDownloadFile(f.fileId, f.fileName)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </el-button>
              </div>
            </div>
          </div>

          <!-- 影像报告文件 -->
          <div v-if="order.imageReportFiles?.length" class="dwd-img-zone" style="margin-top:10px">
            <div class="dwd-img-zone__label">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              </svg>
              影像报告文件
            </div>
            <div class="dwd-img-grid">
              <div v-for="f in order.imageReportFiles" :key="f.fileId" class="dwd-img-card">
                <div class="dwd-img-card__thumb dwd-img-card__thumb--doc">
                  <div class="dwd-img-card__thumb-empty" style="color:#0891b2">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="1.5">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    </svg>
                  </div>
                </div>
                <div class="dwd-img-card__info">
                  <span class="dwd-img-card__name">{{ f.fileName }}</span>
                  <span class="dwd-img-card__meta">{{ f.fileSizeText }}</span>
                </div>
                <el-button link class="dwd-img-card__dl" @click="handleDownloadFile(f.fileId, f.fileName)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </el-button>
              </div>
            </div>
          </div>
        </section>

        <!-- 空状态 -->
        <div v-if="(!order.items || order.items.length === 0) && (!order.imageDataFiles?.length) && (!order.imageReportFiles?.length)"
          class="dwd-empty">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span>暂无重建项目或影像文件</span>
        </div>
      </main>
    </div>
    <template #footer-btn>
      <div class="maad-actions">
        <div v-if="(props.order as any).status === 1020" class="maad-action-btn maad-action-approve"
          :class="{ 'is-loading': loading && approveLoading }" @click="handleApprove((props.order as any).status)">
          <div class="maad-action-content">
            <span class="maad-action-label">审核通过</span>
          </div>
        </div>
        <div v-if="(props.order as any).status === 1020" class="maad-action-btn maad-action-reject"
          :class="{ 'is-loading': loading && rejectLoading }" @click="handleReject((props.order as any).status)">
          <div class="maad-action-content">
            <span class="maad-action-label">审核驳回</span>
          </div>
        </div>
        <el-button class="btn btn-warning"
          v-if="showModifyBtn && pendingModifyApplyStatus !== 'PENDING' && pendingModifyApplyStatus !== 'APPROVED'"
          @click="handleApplyModify">
          申请修改
        </el-button>
        <el-button class="btn btn-ghost" @click="visible = false" :disabled="loading">
          关闭
        </el-button>
      </div>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { computed, watch, ref } from 'vue'
import dialogModal from '@/components/dialogModal.vue'
import { ElTag, ElButton, ElMessage, ElMessageBox } from 'element-plus'
import { getApplicableTypes, orderAuditPass, orderAuditReject } from '@/api/order'
import type { OrderVO, OrderDetailVO, DraftDetailVO } from '@/api/order'
import { Session } from '@/utils/storage'
import dayjs from 'dayjs'

defineOptions({ name: 'OrderDetailDialog' })

type DetailData = Partial<OrderDetailVO & DraftDetailVO> & Record<string, any>

const props = defineProps<{
  modelValue: boolean
  order: DetailData | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'action', action: string, order: OrderVO): void
  (e: 'apply-modify', order: OrderDetailVO): void
  (e: 'audit-success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isDraft = computed(() => !props.order?.orderCode)

const safeOperatorName = computed(() => (props.order as any)?.operatorName || '')
const safeOperatorPhone = computed(() => (props.order as any)?.operatorPhone || '—')

const pendingModifyApplyStatus = computed(() => (props.order as any)?.pendingModifyApplyStatus)
const pendingModifyApplyId = computed(() => (props.order as any)?.pendingModifyApplyId)

const allowedTypes = ref<string[]>([])
const loadingAllowedTypes = ref(false)

watch(() => props.modelValue, async (val) => {
  if (val && props.order?.id && !isDraft.value) {
    loadingAllowedTypes.value = true
    try {
      const res = await getApplicableTypes(props.order.id)
      allowedTypes.value = res?.allowedTypes || []
    } catch {
      allowedTypes.value = []
    } finally {
      loadingAllowedTypes.value = false
    }
  } else {
    allowedTypes.value = []
  }
})

const showModifyBtn = computed(() => {
  if (isDraft.value) return false
  if (pendingModifyApplyStatus.value === 'APPROVED') return false
  if (loadingAllowedTypes.value) return false
  return allowedTypes.value.length > 0
})

const handleApplyModify = () => {
  if (props.order && !isDraft.value) {
    emit('apply-modify', props.order as OrderDetailVO)
  }
}

const loading = ref(false)
const approveLoading = ref(false)
const rejectLoading = ref(false)

const handleApprove = async (status: number) => {
  if (status !== 1020 || !props.order) return
  try {
    await ElMessageBox.confirm(
      `确定审核通过订单「${props.order.orderCode}」？`,
      '审核通过',
      { confirmButtonText: '确认通过', cancelButtonText: '取消', type: 'success' }
    )
    approveLoading.value = true
    loading.value = true
    await orderAuditPass((props.order as any).id)
    ElMessage.success('审核通过')
    emit('audit-success')
    visible.value = false
  } catch (err: any) {
    if (err !== 'cancel' && err !== 'close') {
      // no-op
    }
  } finally {
    approveLoading.value = false
    rejectLoading.value = false
    loading.value = false
  }
}

const handleReject = async (status: number) => {
  if (status !== 1020 || !props.order) return
  try {
    const { value } = await ElMessageBox.prompt(
      `请填写订单「${props.order.orderCode}」的驳回原因`,
      '审核不通过',
      {
        confirmButtonText: '确认驳回',
        cancelButtonText: '取消',
        type: 'warning',
        inputPattern: /\S+/,
        inputErrorMessage: '驳回原因不能为空',
      }
    )
    rejectLoading.value = true
    loading.value = true
    await orderAuditReject((props.order as any).id, value)
    ElMessage.success('已驳回')
    emit('audit-success')
    visible.value = false
  } catch (err: any) {
    if (err !== 'cancel' && err !== 'close') {
      // no-op
    }
  } finally {
    approveLoading.value = false
    rejectLoading.value = false
    loading.value = false
  }
}

const orderStatusTagType = (status: number) => {
  if (status >= 1000 && status < 2000) return 'warning'
  if (status >= 2000 && status < 3000) return 'primary'
  if (status >= 3000 && status < 4000) return 'success'
  if (status >= 4000) return 'info'
  return 'info'
}

// ── 文件下载 ──────────────────────────────────────────────────────
const handleDownloadFile = (fileId: string, fileName: string) => {
  const token = Session.get('token') || ''
  const url = `/yi/basic/file/download/${fileId}`
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  if (token) a.setAttribute('Authorization', token)
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
</script>

<style scoped lang="scss">
@use '@/assets/style/business.scss' as *;
@use '@/assets/style/dialogLeftRight.scss' as *;

@keyframes sidebarSlideIn {
  from {
    opacity: 0;
    transform: translateX(-12px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes statusPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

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
    background: radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 70%);
    pointer-events: none;
  }
}

.dwd-pt-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #06b6d4, #3b82f6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.5px;
  box-shadow: 0 4px 14px rgba(6, 182, 212, 0.3);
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

  &.is-1000 {
    background: #64748b;
    box-shadow: 0 0 6px rgba(100, 116, 139, 0.4);
  }

  &.is-1010 {
    background: #64748b;
    box-shadow: 0 0 6px rgba(100, 116, 139, 0.4);
  }

  &.is-1020 {
    background: #f59e0b;
    box-shadow: 0 0 6px rgba(245, 158, 11, 0.5);
    animation: statusPulse 2s ease-in-out infinite;
  }

  &.is-2000,
  &.is-2010 {
    background: #06b6d4;
    box-shadow: 0 0 8px rgba(6, 182, 212, 0.6);
    animation: statusPulse 2s ease-in-out infinite;
  }

  &.is-2020,
  &.is-3000 {
    background: #10b981;
    box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
    animation: statusPulse 2s ease-in-out infinite;
  }

  &.is-4000 {
    background: #94a3b8;
    box-shadow: 0 0 6px rgba(148, 163, 184, 0.4);
  }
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
  background: linear-gradient(to right, rgba(6, 182, 212, 0.3), rgba(59, 130, 246, 0.1), transparent);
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

  &--postal {
    background: rgba(16, 185, 129, .08);
    border-color: rgba(16, 185, 129, .25);
    color: #059669;
  }

  &--delivery {
    background: rgba(6, 182, 212, .08);
    border-color: rgba(6, 182, 212, .25);
    color: #0891b2;
  }
}

.dwd-flag-addr {
  font-size: 10px;
  color: #64748b;
  padding: 4px 8px;
  background: #f8fafc;
  border: 1px solid #e8edf5;
  border-radius: 6px;
  line-height: 1.4;
  margin: 0 10px 10px;
  display: flex;
  align-items: flex-start;
  gap: 5px;
  animation: sidebarSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;

  svg {
    flex-shrink: 0;
    margin-top: 1px;
    color: #94a3b8;
  }
}

// ── Sections ────────────────────────────────────────────────────────────────────
.dwd-section {
  padding: 20px 20px 16px;
  border-bottom: 1px solid #f1f5f9;
  animation: sectionSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;

  &:last-child {
    border-bottom: none;
  }
}

// ── Section Eyebrow ─────────────────────────────────────────────────────────────
.dwd-section-eyebrow {
  display: flex;
  align-items: center;
  gap: 0;
  margin-bottom: 14px;
}

.dwd-section-eyebrow__num {
  font-size: 10px;
  font-weight: 900;
  color: #fff;
  background: #0891b2;
  letter-spacing: 0.5px;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  flex-shrink: 0;
}

.dwd-section-eyebrow__line {
  display: block;
  width: 16px;
  height: 1px;
  background: #cbd5e1;
  margin: 0 10px;
}

.dwd-section-eyebrow__title {
  font-size: 13px;
  font-weight: 800;
  color: #1e293b;
  letter-spacing: 0.5px;
  flex: 1;
}

.dwd-section-eyebrow__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  background: #e0f2fe;
  color: #0891b2;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.3px;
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
    border-color: #0891b2;
    box-shadow: 0 4px 16px rgba(8, 145, 178, 0.1);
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
  background: #0891b2;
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
}

.dwd-rebuild-card__footer {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid #f1f5f9;
  font-size: 10.5px;
  font-weight: 700;
  color: #94a3b8;

  svg {
    flex-shrink: 0;
  }
}

// ── Image Files ────────────────────────────────────────────────────────────────
.dwd-img-zone__label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 800;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 8px;

  svg {
    color: #0891b2;
  }
}

.dwd-img-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
}

.dwd-img-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: #0891b2;
    box-shadow: 0 2px 10px rgba(8, 145, 178, 0.08);
    transform: translateY(-1px);
  }
}

.dwd-img-card__thumb {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f8fafc;
  border: 1px solid #f1f5f9;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &--doc {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f0fdfa;
    border-color: #ccfbf1;
  }
}

.dwd-img-card__thumb-empty {
  color: #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.dwd-img-card__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dwd-img-card__name {
  font-size: 11.5px;
  font-weight: 600;
  color: #1e293b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dwd-img-card__meta {
  font-size: 10px;
  color: #94a3b8;
}

.dwd-img-card__dl {
  color: #94a3b8;
  padding: 4px;
  border-radius: 6px;
  transition: all 0.15s;

  &:hover {
    color: #0891b2;
    background: rgba(8, 145, 178, 0.06);
  }
}

// ── Empty ───────────────────────────────────────────────────────────────────────
.dwd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 24px;
  color: #cbd5e1;

  svg {
    opacity: 0.4;
  }

  span {
    font-size: 12px;
    font-weight: 600;
  }
}

// ── Footer ──────────────────────────────────────────────────────────────────────
.maad-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.maad-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px;
  border-radius: 9px;
  border: 1.5px solid transparent;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: inherit;
  user-select: none;

  &:active {
    transform: scale(0.97);
  }
}

.maad-action-approve {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #15803d;

  &:hover {
    background: #dcfce7;
    border-color: #86efac;
    box-shadow: 0 4px 12px rgba(34, 197, 94, .2);
    transform: translateY(-1px);
  }

  &.is-loading {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
}

.maad-action-reject {
  background: #fff1f2;
  border-color: #fecdd3;
  color: #be123c;

  &:hover {
    background: #ffe4e6;
    border-color: #fda4af;
    box-shadow: 0 4px 12px rgba(244, 63, 94, .2);
    transform: translateY(-1px);
  }

  &.is-loading {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
}

.maad-action-label {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.2px;
}
</style>
