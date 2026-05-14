<template>
  <dialog-modal v-model="visible" title="申请详情" :subtitle="`订单号：#${apply?.orderCode || ''}`" width="720px"
    @modal-close="visible = false">
    <div class="dlr-root">
      <div class="dlr-main" v-if="apply">
        <!-- 01 关联订单 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">01</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">关联订单</span>
            <span class="form-section-count">{{ apply.statusText }}</span>
          </div>
          <div class="form-section-grid">
            <div class="grid-field">
              <span class="grid-field-label">订单编号</span>
              <span class="grid-field-value">{{ apply.orderCode }}</span>
            </div>
            <div class="grid-field">
              <span class="grid-field-label">医院</span>
              <span class="grid-field-value">{{ apply.hospitalName }}</span>
            </div>
            <div class="grid-field">
              <span class="grid-field-label">患者姓名</span>
              <span class="grid-field-value">{{ apply.patientName }}</span>
            </div>
            <div class="grid-field">
              <span class="grid-field-label">医生</span>
              <span class="grid-field-value">{{ apply.doctorName }}</span>
            </div>
          </div>
        </section>

        <!-- 02 订单阶段/状态 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">02</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">订单阶段 / 状态</span>
          </div>
          <div class="form-section-grid">
            <div class="grid-field">
              <span class="grid-field-label">当前阶段</span>
              <span class="grid-field-value">
                <el-tag size="small" type="success" effect="light">{{ apply.currentPhaseText }}</el-tag>
              </span>
            </div>
            <div class="grid-field">
              <span class="grid-field-label">订单状态</span>
              <span class="grid-field-value">
                <el-tag size="small" type="warning" effect="light">{{ apply.currentStatusText }}</el-tag>
              </span>
            </div>
          </div>
        </section>

        <!-- 03 申请信息 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">03</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">申请信息</span>
          </div>
          <div class="form-section-grid">
            <div class="grid-field">
              <span class="grid-field-label">申请类型</span>
              <span class="grid-field-value">
                <el-tag size="small" type="primary" effect="plain">{{ apply.applyTypeNames }}</el-tag>
              </span>
            </div>
            <div class="grid-field">
              <span class="grid-field-label">申请人</span>
              <span class="grid-field-value">{{ apply.applicantName }}</span>
            </div>
            <div class="grid-field" style="grid-column: 1 / -1;">
              <span class="grid-field-label">申请原因</span>
              <span class="grid-field-value grid-field-reason">{{ apply.applyReason || '—' }}</span>
            </div>
          </div>
        </section>

        <!-- 04 申请时间 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">04</span>
            <span class="form-section-line"></span>
            <span class="form-section-title">时间信息</span>
          </div>
          <div class="form-section-grid">
            <div class="grid-field">
              <span class="grid-field-label">申请时间</span>
              <span class="grid-field-value">{{ dayjs(apply.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
            <div class="grid-field">
              <span class="grid-field-label">更新时间</span>
              <span class="grid-field-value">{{ dayjs(apply.updateTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
    <template #footer-btn>
      <div class="dlr-actions">
        <div v-if="showAuditActions" class="action-btn action-btn-approve"
          :class="{ 'is-loading': loading && approveLoading }" @click="handleApprove" v-permission="'audit:Approve'">
          <div class="action-content">
            <span class="action-label">审核通过</span>
          </div>
        </div>
        <div v-if="showAuditActions" class="action-btn action-btn-reject"
          :class="{ 'is-loading': loading && rejectLoading }" @click="handleReject" v-permission="'audit:Reject'">
          <div class="action-content">
            <span class="action-label">审核驳回</span>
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

<style lang="scss" scoped >
@use '@/assets/style/dialogLeftRight.scss' as *;

.grid-field-reason {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12.5px;
  line-height: 1.6;
  color: #475569;
  font-weight: 500;
}
</style>
