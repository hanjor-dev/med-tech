<template>
  <dialog-modal v-model="visible" title="申请详情" :subtitle="apply?.orderCode || ''" width="720px"
    @modal-close="visible = false">
    <div class="dlr-root">
      <div class="dlr-main" v-if="apply">
        <!-- 01 关联订单 -->
        <section class="dwd-section">
          <div class="dwd-section-eyebrow">
            <span class="dwd-section-eyebrow__num">01</span>
            <span class="dwd-section-eyebrow__line"></span>
            <span class="dwd-section-eyebrow__title">关联订单</span>
            <el-tag size="small" type="primary" effect="plain">{{ apply.applyTypeNames }}</el-tag>
            <el-tag size="small" type="warning" effect="light">{{ apply.statusText }}</el-tag>
          </div>
          <div class="maad-fields-grid">
            <div class="maad-field">
              <span class="maad-field-label">订单编号</span>
              <span class="maad-field-value maad-field-value--mono">{{ apply.orderCode }}</span>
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
        </section>

        <!-- 02 订单阶段/状态 -->
        <section class="dwd-section">
          <div class="dwd-section-eyebrow">
            <span class="dwd-section-eyebrow__num">02</span>
            <span class="dwd-section-eyebrow__line"></span>
            <span class="dwd-section-eyebrow__title">订单阶段 / 状态</span>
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
        </section>

        <!-- 03 申请信息 -->
        <section class="dwd-section">
          <div class="dwd-section-eyebrow">
            <span class="dwd-section-eyebrow__num">03</span>
            <span class="dwd-section-eyebrow__line"></span>
            <span class="dwd-section-eyebrow__title">申请信息</span>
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
              <span class="maad-field-reason">{{ apply.applyReason || '—' }}</span>
            </div>
          </div>
        </section>

        <!-- 04 申请时间 -->
        <section class="dwd-section">
          <div class="dwd-section-eyebrow">
            <span class="dwd-section-eyebrow__num">04</span>
            <span class="dwd-section-eyebrow__line"></span>
            <span class="dwd-section-eyebrow__title">时间信息</span>
          </div>
          <div class="maad-fields-grid">
            <div class="maad-field">
              <span class="maad-field-label">申请时间</span>
              <span class="maad-field-value maad-field-value--mono">{{ dayjs(apply.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
            <div class="maad-field">
              <span class="maad-field-label">更新时间</span>
              <span class="maad-field-value maad-field-value--mono">{{ dayjs(apply.updateTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
          </div>
        </section>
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
        <el-button class="btn btn-ghost" @click="visible = false" :disabled="loading">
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
      // no-op
    }
  } finally {
    approveLoading.value = false
    rejectLoading.value = false
    loading.value = false
  }
}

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
      // no-op
    }
  } finally {
    approveLoading.value = false
    rejectLoading.value = false
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
@use '@/assets/style/dialogLeftRight.scss' as *;

// ── Sections ────────────────────────────────────────────────────────────────────
.dwd-section {
  padding: 18px 20px 14px;
  border-bottom: 1px solid #f1f5f9;
  animation: sidebarSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;

  &:last-child {
    border-bottom: none;
  }
}

// ── Section Eyebrow ─────────────────────────────────────────────────────────────
.dwd-section-eyebrow {
  display: flex;
  align-items: center;
  gap: 0;
  margin-bottom: 16px;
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

// ── Fields Grid ──────────────────────────────────────────────────────────────
.maad-fields-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.maad-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.maad-field-label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.maad-field-value {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  word-break: break-all;
  transition: color 0.15s;
}

.maad-field-value--mono {
  font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #475569;
}

.maad-field-reason {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12.5px;
  line-height: 1.6;
  color: #475569;
  font-weight: 500;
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

.maad-action-content {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.maad-action-label {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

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
</style>
