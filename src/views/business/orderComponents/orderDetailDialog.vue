<template>
  <dialog-modal v-model="visible" :title="isDraft ? '草稿详情' : '订单详情'"
    :subtitle="order?.orderCode || (order?.id ? `草稿 #${order.id}` : '')" width="860px" :show-footer="!isDraft"
    @modal-close="visible = false">
    <div class="odm-root" v-if="order">
      <!-- 基本信息 -->
      <div class="odm-section">
        <div class="odm-section-header">
          <span class="odm-section-num">01</span>
          <span class="odm-section-title">基本信息</span>
          <el-tag v-if="!isDraft" size="small" :type="orderStatusTagType(order.status ?? 0)" effect="light">
            {{ order.statusName }}
          </el-tag>
          <el-tag v-else size="small" type="info" effect="plain">草稿</el-tag>
          <el-tag size="small" type="info" effect="plain" round>{{ order.orderTypeName }}</el-tag>
          <span class="odm-section-line"></span>
        </div>
        <div class="odm-fields-grid">
          <div class="odm-field">
            <span class="odm-field-label">业务类型</span>
            <span class="odm-field-value">{{ (order as any).businessTypeName || order.businessType }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">提单机构</span>
            <span class="odm-field-value">{{ order.orgName }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">操作员</span>
            <span class="odm-field-value">{{ safeOperatorName }}</span>
          </div>
          <div class="odm-field" v-if="!isDraft">
            <span class="odm-field-label">设计师</span>
            <span class="odm-field-value">{{ order.designerName || '—' }}</span>
          </div>
          <div class="odm-field" v-if="isDraft">
            <span class="odm-field-label">联系电话</span>
            <span class="odm-field-value">{{ safeOperatorPhone }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">期望交付</span>
            <span class="odm-field-value">{{ order.expectedDeliveryDate || '—' }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">创建时间</span>
            <span class="odm-field-value">{{ order.createTime || '—' }}</span>
          </div>
        </div>
      </div>

      <!-- 患者信息 -->
      <div class="odm-section">
        <div class="odm-section-header">
          <span class="odm-section-num">02</span>
          <span class="odm-section-title">患者信息</span>
          <span class="odm-section-line"></span>
        </div>
        <div class="odm-fields-grid">
          <div class="odm-field">
            <span class="odm-field-label">患者姓名</span>
            <span class="odm-field-value">{{ order.patientName }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">性别/年龄</span>
            <span class="odm-field-value">{{ order.patientGenderName }} · {{ order.patientAge }}岁</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">医生</span>
            <span class="odm-field-value">{{ order.doctorName }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">科室</span>
            <span class="odm-field-value">{{ order.hospitalDeptName }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">医院</span>
            <span class="odm-field-value">{{ order.hospitalName }}</span>
          </div>
          <div class="odm-field">
            <span class="odm-field-label">地区</span>
            <span class="odm-field-value">{{ order.fullAreaName }}</span>
          </div>
        </div>
        <div class="odm-flag-row" v-if="order.isUrgent === 1 || order.isPostal === 1">
          <el-tag v-if="order.isUrgent === 1" size="small" type="danger" effect="light" class="odm-flag-tag">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
              style="margin-right:4px;vertical-align:middle">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>加急
          </el-tag>
          <el-tag v-if="order.isPostal === 1" size="small" type="success" effect="light" class="odm-flag-tag">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
              style="margin-right:4px;vertical-align:middle">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>邮寄
          </el-tag>
          <span v-if="order.isPostal === 1" class="odm-flag-address">{{ order.postalAddress }}</span>
        </div>
      </div>

      <!-- 重建项目 -->
      <div class="odm-section" v-if="order.items && order.items.length > 0">
        <div class="odm-section-header">
          <span class="odm-section-num">03</span>
          <span class="odm-section-title">重建项目</span>
          <span class="odm-section-badge">{{ order.items.length }}</span>
          <span class="odm-section-line"></span>
        </div>
        <div class="odm-items-grid">
          <div v-for="(item, idx) in order.items" :key="idx" class="odm-item-card">
            <div class="odm-item-top">
              <div class="odm-item-meta">
                <span class="odm-item-part">{{ item.bodyPartName }}</span>
                <span class="odm-item-sep">/</span>
                <span class="odm-item-name">{{ item.projectName }}</span>
              </div>
              <div class="odm-item-hours" v-if="item.projectEstimatedHours">
                <span>{{ item.projectEstimatedHours }}h</span>
              </div>
            </div>
            <div class="odm-item-category" v-if="item.categoryName">{{ item.categoryName }}</div>
            <div class="odm-item-req" v-if="item.formingRequirement">
              <span class="odm-item-req-label">成形需求：</span>{{ item.formingRequirement }}
            </div>
          </div>
        </div>
      </div>

      <!-- 影像文件 -->
      <div class="odm-section"
        v-if="(order.imageDataFiles && order.imageDataFiles.length > 0) || (order.imageReportFiles && order.imageReportFiles.length > 0)">
        <div class="odm-section-header">
          <span class="odm-section-num">04</span>
          <span class="odm-section-title">影像文件</span>
          <span class="odm-section-line"></span>
        </div>
        <div class="odm-files-list">
          <div v-for="f in [...(order.imageDataFiles || []), ...(order.imageReportFiles || [])]" :key="f.fileId"
            class="odm-file-item">
            <div class="odm-file-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              </svg>
            </div>
            <div class="odm-file-info">
              <span class="odm-file-name">{{ f.fileName }}</span>
              <span class="odm-file-size">{{ f.fileSizeText }}</span>
            </div>
          </div>
        </div>
      </div>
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
        <el-button
          v-if="showModifyBtn && pendingModifyApplyStatus !== 'PENDING' && pendingModifyApplyStatus !== 'APPROVED'"
          type="warning" @click="handleApplyModify">
          申请修改
        </el-button>
        <el-button class="maad-btn-close" @click="visible = false" :disabled="loading">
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

defineOptions({ name: 'OrderDetailDialog' })

// 订单和草稿详情共用同一个弹窗，数据结构大部分重叠
// 使用 Record<string, any> 避免 Partial 联合类型访问冲突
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

// 是否为草稿（无 orderCode 字段即草稿）
const isDraft = computed(() => !props.order?.orderCode)

// 兼容订单/草稿的字段差异
const safeOrderCode = computed(() => props.order?.orderCode || (props.order as any)?.id ? `草稿 #${(props.order as any).id}` : '')
const safeOperatorName = computed(() => (props.order as any)?.operatorName || '')
const safeOperatorPhone = computed(() => (props.order as any)?.operatorPhone || '—')

// 修改申请相关
const pendingModifyApplyStatus = computed(() => (props.order as any)?.pendingModifyApplyStatus)
const pendingModifyApplyId = computed(() => (props.order as any)?.pendingModifyApplyId)

// 可申请的修改类型
const allowedTypes = ref<string[]>([])
const loadingAllowedTypes = ref(false)

// 弹窗打开时查询可申请类型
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

// 是否显示申请修改按钮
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
      ElMessage.error(err.message || '操作失败')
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
      ElMessage.error(err.message || '操作失败')
    }
  } finally {
    approveLoading.value = false
    rejectLoading.value = false
    loading.value = false
  }
}
// // 审核修改申请
// const handleAudit = async () => {
//   if (!pendingModifyApplyId.value) return
//   try {
//     await ElMessageBox.confirm(
//       '请选择审核操作',
//       '数据审核',
//       {
//         confirmButtonText: '审核通过',
//         cancelButtonText: '审核不通过',
//         type: 'warning',
//         distinguishCancelAndClose: true,
//       }
//     )
//     // 审核通过
//     await orderAuditPass(pendingModifyApplyId.value)
//     ElMessage.success('审核通过')
//     emit('audit-success')
//     visible.value = false
//   } catch (err: any) {
//     // 点击"审核不通过"触发取消，进入驳回流程
//     if (err !== 'cancel' && err !== 'close') {
//       ElMessage.error('操作失败')
//     } else if (err === 'cancel') {
//       // 用户选择"审核不通过"
//       handleReject()
//     }
//   } finally {
//     visible.value = false
//   }
// }

// // 驳回修改申请
// const handleReject = async () => {
//   if (!pendingModifyApplyId.value) return

//   try {
//     const { value } = await ElMessageBox.prompt(
//       '请填写驳回原因',
//       '数据审核 - 驳回',
//       {
//         confirmButtonText: '确认驳回',
//         cancelButtonText: '取消',
//         type: 'warning',
//         inputPattern: /\S+/,
//         inputErrorMessage: '驳回原因不能为空',
//       }
//     )
//     await orderAuditReject(pendingModifyApplyId.value, value)
//     ElMessage.success('已驳回')
//     emit('audit-success')
//     visible.value = false
//   } catch (err: any) {
//     if (err !== 'cancel') ElMessage.error('操作失败')
//   }
// }

const orderStatusTagType = (status: number) => {
  if (status >= 1000 && status < 2000) return 'warning'
  if (status >= 2000 && status < 3000) return 'primary'
  if (status >= 3000 && status < 4000) return 'success'
  if (status >= 4000) return 'info'
  return 'info'
}

const actionLabel = (action: string) => {
  const map: Record<string, string> = {
    SUBMIT_ORDER: '提交订单',
    WITHDRAW: '撤回',
    DATA_AUDIT_PASS: '审核通过',
    DATA_AUDIT_REJECT: '驳回',
    DELETE: '删除',
  }
  return map[action] || action
}

const actionConfirmBtnType = (action: string) => {
  if (action.includes('PASS')) return 'success'
  if (action.includes('REJECT') || action.includes('DELETE')) return 'danger'
  return 'primary'
}
</script>

<style scoped>
.odm-root {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  color: #1e293b;
}

.odm-section {
  padding: 10px 5px;
  animation: sectionSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.odm-section:nth-child(1) {
  animation-delay: 0.05s;
}

.odm-section:nth-child(2) {
  animation-delay: 0.12s;
}

.odm-section:nth-child(3) {
  animation-delay: 0.19s;
}

.odm-section:nth-child(4) {
  animation-delay: 0.26s;
}

.odm-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.odm-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.odm-section-num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  color: #818cf8;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.odm-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.odm-section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
}

.odm-section-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #818cf8;
  color: #fff;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}

.odm-fields-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  padding: 0;
}

.odm-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.odm-field-label {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.odm-field-value {
  font-size: 13px;
  color: #1e293b;
  font-weight: 500;
  word-break: break-all;
  transition: color 0.15s;
}

.odm-flag-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 4px 4px;
  flex-wrap: wrap;
}

.odm-flag-tag {
  display: inline-flex;
  align-items: center;
}

.odm-flag-address {
  font-size: 12px;
  color: #6b7280;
  padding: 2px 8px;
  background: #f1f5f9;
  border-radius: 20px;
}

.odm-items-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 4px;
}

.odm-item-card {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 14px;
  transition: all 0.2s ease;
}

.odm-item-card:hover {
  border-color: #0f766e;
  box-shadow: 0 2px 8px rgba(15, 118, 110, 0.1);
  transform: translateY(-1px);
}

.odm-item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.odm-item-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  flex-wrap: wrap;
}

.odm-item-part {
  font-size: 11px;
  color: #64748b;
  background: #e0f2fe;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.odm-item-sep {
  color: #cbd5e1;
  font-size: 11px;
}

.odm-item-name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.odm-item-hours {
  font-size: 11px;
  color: #f59e0b;
  background: #fffbeb;
  border: 1px solid #fde68a;
  padding: 1px 6px;
  border-radius: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.odm-item-category {
  font-size: 11.5px;
  color: #64748b;
  margin-bottom: 2px;
}

.odm-item-req {
  font-size: 11.5px;
  color: #94a3b8;
  padding-top: 6px;
  border-top: 1px dashed #e2e8f0;
  margin-top: 4px;
  line-height: 1.5;
}

.odm-item-req-label {
  font-weight: 600;
  color: #64748b;
}

.odm-files-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 4px;
}

.odm-file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  transition: all 0.15s;
}

.odm-file-item:hover {
  background: #f0fdf4;
  border-color: #86efac;
}

.odm-file-icon {
  color: #64748b;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.odm-file-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.odm-file-name {
  font-size: 13px;
  color: #1e293b;
  font-weight: 500;
}

.odm-file-size {
  font-size: 11px;
  color: #94a3b8;
}

.odm-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px 0 4px;
}

.odm-footer-close {
  min-width: 100px;
}

/* ── 审核操作按钮 ───────────────────────────────── */
.maad-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.maad-action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 8px;
  border: 1.5px solid transparent;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;
  user-select: none;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.maad-action-btn::before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.2s;
}

.maad-action-btn:active {
  transform: scale(0.97);
}

/* 通过按钮 - 绿色系 */
.maad-action-approve {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #15803d;
}

.maad-action-approve:hover {
  background: #dcfce7;
  border-color: #86efac;
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(34, 197, 94, 0.2);
}

.maad-action-approve:hover::before {
  opacity: 1;
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.06), transparent);
}

.maad-action-approve.is-loading {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 驳回按钮 - 红色系 */
.maad-action-reject {
  background: #fff1f2;
  border-color: #fecdd3;
  color: #be123c;
}

.maad-action-reject:hover {
  background: #ffe4e6;
  border-color: #fda4af;
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(244, 63, 94, 0.2);
}

.maad-action-reject:hover::before {
  opacity: 1;
  background: linear-gradient(135deg, rgba(244, 63, 94, 0.06), transparent);
}

.maad-action-reject.is-loading {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.maad-action-content {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.maad-action-label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1.3;
}

/* 关闭按钮 */
.maad-btn-close {
  border: 1.5px solid #e2e8f0 !important;
  background: #fff !important;
  color: #64748b !important;
  border-radius: 8px !important;
  padding: 6px 14px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  letter-spacing: 0.2px;
  transition: all 0.2s ease !important;
  min-height: unset;
}

.maad-btn-close:hover {
  border-color: #94a3b8 !important;
  color: #334155 !important;
  background: #f8fafc !important;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.maad-btn-close:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

@keyframes sectionSlideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
