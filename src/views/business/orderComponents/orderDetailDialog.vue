<template>
  <dialog-modal v-model="visible" :title="isDraft ? '草稿详情' : '订单详情'"
    :subtitle="order?.orderCode || (order?.id ? `草稿 #${order.id}` : '')" width="860px" :show-footer="!isDraft"
    @modal-close="visible = false">
    <div class="dlr-root">
      <div class="dlr-main" v-if="order">
        <!-- 基本信息 -->
        <section class="form-section">
          <div class="form-section-header">
            <span class="form-section-num">01</span>
            <span class="form-section-title">基础信息</span>
            <el-tag v-if="!isDraft" size="small" :type="orderStatusTagType(order.status ?? 0)" effect="light">
              {{ order.statusName }}
            </el-tag>
            <el-tag v-else size="small" type="info" effect="plain">草稿</el-tag>
            <el-tag size="small" type="primary" effect="plain" round>{{ order.orderTypeName }}</el-tag>
            <span class="form-section-line"></span>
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
              <span class="odm-field-value">{{ dayjs(order.createTime).format('YYYY-MM-DD HH:mm:ss') || '—' }}</span>
            </div>
          </div>
        </section>
        <!-- 患者信息 -->
        <section class="form-section"">
          <div class=" form-section-header">
            <span class="form-section-num">02</span>
            <span class="form-section-title">患者信息</span>
            <span class="form-section-line"></span>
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
        </section>

        <!-- 重建项目 -->
        <section class="form-section" v-if="order.items && order.items.length > 0">
          <div class="form-section-header">
            <span class="form-section-num">03</span>
            <span class="form-section-title">重建项目</span>
            <span class="form-section-badge">{{ order.items.length }}</span>
            <span class="form-section-line"></span>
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
              <div class="odm-item-req" v-if="item.projectDesc">
                <span class="odm-item-req-label">项目说明：</span>{{ item.projectDesc }}
              </div>
              <div class="odm-item-req" v-if="item.formingRequirement">
                <span class="odm-item-req-label">成形需求：</span>{{ item.formingRequirement }}
              </div>
              <div class="odm-item-req" v-if="item.otherRequirement">
                <span class="odm-item-req-label">其他要求：</span>{{ item.otherRequirement }}
              </div>
            </div>
          </div>
        </section>

        <!-- 影像文件 -->
        <section class="form-section"
          v-if="(order.imageDataFiles && order.imageDataFiles.length > 0) || (order.imageReportFiles && order.imageReportFiles.length > 0)">
          <div class="form-section-header">
            <span class="form-section-num">04</span>
            <span class="form-section-title">影像文件</span>
            <span class="form-section-line"></span>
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
        </section>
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
import dayjs from 'dayjs'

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

<style scoped lang="scss">
@use '@/assets/style/business.scss' as *;
@use '@/assets/style/dialogLeftRight.scss' as *;
</style>
