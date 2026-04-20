<template>
  <dialog-modal v-model="visible" title="申请详情" :subtitle="apply?.orderCode || ''" width="720px"
    @modal-close="visible = false">
    <div class="maad-root" v-if="apply">
      <!-- 01 关联订单 -->
      <div class="maad-section">
        <div class="maad-section-header">
          <span class="maad-section-num">01</span>
          <span class="maad-section-title">关联订单</span>
          <el-tag size="small" type="primary" effect="plain">{{ apply.applyTypeNames }}</el-tag>
          <el-tag size="small" type="warning" effect="light">{{ apply.statusText }}</el-tag>
          <span class="maad-section-line"></span>
        </div>
        <div class="maad-fields-grid">
          <div class="maad-field">
            <span class="maad-field-label">订单编号</span>
            <span class="maad-field-value order-code-text">{{ apply.orderCode }}</span>
          </div>
          <div class="maad-field">
            <span class="maad-field-label">医院</span>
            <span class="maad-field-value">{{ apply.hospitalName }}</span>
          </div>
          <div class="maad-field">
            <span class="maad-field-label">患者姓名</span>
            <span class="maad-field-value">{{ apply.patientName }}</span>
          </div>
          <div class="maad-field">
            <span class="maad-field-label">医生</span>
            <span class="maad-field-value">{{ apply.doctorName }}</span>
          </div>
        </div>
      </div>

      <!-- 02 订单阶段/状态 -->
      <div class="maad-section">
        <div class="maad-section-header">
          <span class="maad-section-num">02</span>
          <span class="maad-section-title">订单阶段 / 状态</span>
          <span class="maad-section-line"></span>
        </div>
        <div class="maad-fields-grid">
          <div class="maad-field">
            <span class="maad-field-label">当前阶段</span>
            <span class="maad-field-value">
              <el-tag size="small" type="info" effect="plain">{{ apply.currentPhaseText }}</el-tag>
            </span>
          </div>
          <div class="maad-field">
            <span class="maad-field-label">订单状态</span>
            <span class="maad-field-value">
              <el-tag size="small" type="warning" effect="light">{{ apply.currentStatusText }}</el-tag>
            </span>
          </div>
        </div>
      </div>

      <!-- 03 申请信息 -->
      <div class="maad-section">
        <div class="maad-section-header">
          <span class="maad-section-num">03</span>
          <span class="maad-section-title">申请信息</span>
          <span class="maad-section-line"></span>
        </div>
        <div class="maad-fields-grid">
          <div class="maad-field">
            <span class="maad-field-label">申请类型</span>
            <span class="maad-field-value">
              <el-tag size="small" type="primary" effect="plain">{{ apply.applyTypeNames }}</el-tag>
            </span>
          </div>
          <div class="maad-field">
            <span class="maad-field-label">申请人</span>
            <span class="maad-field-value">{{ apply.applicantName }}</span>
          </div>
          <div class="maad-field" style="grid-column: 1 / -1;">
            <span class="maad-field-label">申请原因</span>
            <span class="maad-field-value maad-reason-text">{{ apply.applyReason || '—' }}</span>
          </div>
        </div>
      </div>

      <!-- 04 申请时间 -->
      <div class="maad-section">
        <div class="maad-section-header">
          <span class="maad-section-num">04</span>
          <span class="maad-section-title">时间信息</span>
          <span class="maad-section-line"></span>
        </div>
        <div class="maad-fields-grid">
          <div class="maad-field">
            <span class="maad-field-label">申请时间</span>
            <span class="maad-field-value">{{ dayjs(apply.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
          </div>
          <div class="maad-field">
            <span class="maad-field-label">更新时间</span>
            <span class="maad-field-value">{{ dayjs(apply.updateTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer-btn>
      <div class="maad-actions">
        <div v-if="showAuditActions" class="maad-action-btn maad-action-approve"
          :class="{ 'is-loading': loading && approveLoading }" @click="handleApprove">
          <div class="maad-action-content">
            <span class="maad-action-label">审核通过</span>
          </div>
        </div>

        <div v-if="showAuditActions" class="maad-action-btn maad-action-reject"
          :class="{ 'is-loading': loading && rejectLoading }" @click="handleReject">
          <div class="maad-action-content">
            <span class="maad-action-label">审核驳回</span>
          </div>
        </div>

        <el-button class="maad-btn-close" @click="visible = false" :disabled="loading">
          关闭
        </el-button>
      </div>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import dialogModal from '@/components/dialogModal.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { modifyApplyAudit } from '@/api/order'
import dayjs from 'dayjs'

defineOptions({ name: 'ModifyApplyAuditDialog' })

interface ApplyDetail {
  id: number
  orderId: number
  orderCode: string
  hospitalName: string
  patientName: string
  doctorName: string
  currentPhase: number
  currentPhaseText: string
  currentStatus: number
  currentStatusText: string
  applyTypeCodes: string
  applyTypeNames: string
  applyReason: string
  status: string
  statusText: string
  applicantId: number
  applicantName: string
  createTime: string
  updateTime: string
}

const props = defineProps<{
  modelValue: boolean
  apply: ApplyDetail | null
  showAuditActions?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'audit-success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const approveLoading = ref(false)
const rejectLoading = ref(false)

// 审核通过
const handleApprove = async () => {
  if (!props.apply) return
  try {
    await ElMessageBox.confirm(
      `确定审核通过订单「${props.apply.orderCode}」的修改申请？`,
      '审核通过',
      { confirmButtonText: '确认通过', cancelButtonText: '取消', type: 'success' }
    )
    approveLoading.value = true
    loading.value = true
    await modifyApplyAudit(props.apply.id, 'APPROVE')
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

// 审核不通过
const handleReject = async () => {
  if (!props.apply) return
  try {
    const { value } = await ElMessageBox.prompt(
      `请填写订单「${props.apply.orderCode}」的驳回原因`,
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
    await modifyApplyAudit(props.apply.id, 'REJECT', value)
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
</script>

<style scoped>
.maad-root {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  color: #1e293b;
}

.maad-section {
  padding: 10px 5px;
  animation: sectionSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.maad-section:nth-child(1) {
  animation-delay: 0.05s;
}

.maad-section:nth-child(2) {
  animation-delay: 0.12s;
}

.maad-section:nth-child(3) {
  animation-delay: 0.19s;
}

.maad-section:nth-child(4) {
  animation-delay: 0.26s;
}

.maad-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.maad-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.maad-section-num {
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

.maad-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.maad-section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
}

.maad-fields-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  padding: 0;
}

.maad-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.maad-field-label {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.maad-field-value {
  font-size: 13px;
  color: #1e293b;
  font-weight: 500;
  word-break: break-all;
  transition: color 0.15s;
}

.maad-reason-text {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  line-height: 1.6;
  color: #475569;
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

.maad-action-approve .maad-action-icon {
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: #fff;
  box-shadow: 0 2px 8px rgba(34, 197, 94, 0.35);
}

.maad-action-approve:hover {
  background: #dcfce7;
  border-color: #86efac;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(34, 197, 94, 0.22);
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

.maad-action-reject .maad-action-icon {
  background: linear-gradient(135deg, #f43f5e, #e11d48);
  color: #fff;
  box-shadow: 0 2px 8px rgba(244, 63, 94, 0.35);
}

.maad-action-reject:hover {
  background: #ffe4e6;
  border-color: #fda4af;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(244, 63, 94, 0.22);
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

.maad-action-icon {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: box-shadow 0.2s;
}

.maad-action-btn:hover .maad-action-icon {
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.18);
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

.maad-action-hint {
  font-size: 10.5px;
  opacity: 0.65;
  font-weight: 400;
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

/* Loading 旋转动画 */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.maad-action-btn.is-loading .maad-action-icon svg {
  animation: spin 0.8s linear infinite;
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
