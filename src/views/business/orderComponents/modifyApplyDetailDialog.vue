<template>
  <dialog-modal v-model="visible" title="修改申请详情" :subtitle="`申请ID：${applyId}`" width="720px"
    @modal-close="handleClose">
    <div class="dialog-shell">
      <!-- 基本信息 -->
      <div class="info-section">
        <div class="info-row">
          <div class="info-item">
            <span class="info-label">订单编号</span>
            <span class="info-value">{{ detail?.orderCode || '—' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">申请人</span>
            <span class="info-value">{{ detail?.applyUserName || '—' }}</span>
          </div>
        </div>
        <div class="info-row">
          <div class="info-item">
            <span class="info-label">申请时间</span>
            <span class="info-value">{{ detail?.applyTime ? dayjs(detail.applyTime).format('YYYY-MM-DD HH:mm:ss') : '—' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">过期时间</span>
            <span class="info-value">{{ detail?.expireTime ? dayjs(detail.expireTime).format('YYYY-MM-DD HH:mm:ss') : '—' }}</span>
          </div>
        </div>
        <div class="info-row">
          <div class="info-item">
            <span class="info-label">状态</span>
            <el-tag size="small" :type="getStatusType(detail?.status)" effect="light">
              {{ detail?.statusDesc || '—' }}
            </el-tag>
          </div>
        </div>
      </div>

      <!-- 变更详情 -->
      <div class="diff-section" v-loading="detailLoading">
        <div class="section-title">变更详情</div>

        <!-- 基础信息变更 -->
        <div v-if="detail?.diff?.infoFields?.length" class="diff-group">
          <div class="diff-group-title">基础信息</div>
          <el-table :data="detail?.diff?.infoFields || []" border size="small">
            <el-table-column prop="fieldLabel" label="字段名称" width="120" />
            <el-table-column prop="oldValue" label="原值">
              <template #default="{ row }">
                <span class="old-value">{{ row.oldValue || '(空)' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="newValue" label="新值">
              <template #default="{ row }">
                <span class="new-value">{{ row.newValue || '(空)' }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 重建项目变更 -->
        <div v-if="detail?.diff?.rebuildProjectFields?.length" class="diff-group">
          <div class="diff-group-title">重建项目</div>
          <el-table :data="detail?.diff?.rebuildProjectFields || []" border size="small">
            <el-table-column prop="fieldLabel" label="字段名称" width="120" />
            <el-table-column prop="oldValue" label="原值">
              <template #default="{ row }">
                <span class="old-value">{{ row.oldValue || '(空)' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="newValue" label="新值">
              <template #default="{ row }">
                <span class="new-value">{{ row.newValue || '(空)' }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 无变更 -->
        <div v-if="!detail?.diff?.infoFields?.length && !detail?.diff?.rebuildProjectFields?.length" class="empty-diff">
          暂无变更详情
        </div>
      </div>

      <!-- 审核备注 -->
      <div class="remark-section" v-if="detail?.status === 0">
        <div class="section-title">审核备注</div>
        <el-input v-model="auditRemark" type="textarea" :rows="3" placeholder="请输入审核备注（驳回时建议填写）" />
      </div>
    </div>

    <template #footer-btn v-if="detail?.status === 0">
      <div class="dlr-actions">
        <div class="action-btn action-btn-approve" :class="{ 'is-loading': approveLoading }"
          @click="handleApprove">
          <div class="action-content">
            <span class="action-label">审核通过</span>
          </div>
        </div>
        <div class="action-btn action-btn-reject" :class="{ 'is-loading': rejectLoading }"
          @click="handleReject">
          <div class="action-content">
            <span class="action-label">审核驳回</span>
          </div>
        </div>
        <el-button class="btn-ghost" @click="handleClose">取消</el-button>
      </div>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import DialogModal from '@/components/dialogModal.vue'
import { modifyApplyDetail, modifyApplyAudit, type ModifyApplyVO } from '@/api/order'
import dayjs from 'dayjs'

const props = defineProps<{
  modelValue: boolean
  applyId: number
  applyData?: ModifyApplyVO | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const detail = ref<any>(null)
const detailLoading = ref(false)
const auditRemark = ref('')
const approveLoading = ref(false)
const rejectLoading = ref(false)

const getStatusType = (status?: number) => {
  switch (status) {
    case 0: return 'warning'
    case 1: return 'success'
    case 2: return 'danger'
    default: return 'info'
  }
}

const fetchDetail = async () => {
  if (!props.applyId) return
  detailLoading.value = true
  try {
    const res = await modifyApplyDetail(props.applyId)
    detail.value = res
  } catch {
    ElMessage.error('加载详情失败')
  } finally {
    detailLoading.value = false
  }
}

watch(visible, async (v) => {
  if (v) {
    auditRemark.value = ''
    await fetchDetail()
  }
})

const handleClose = () => {
  visible.value = false
}

const handleApprove = async () => {
  try {
    await ElMessageBox.confirm('确认审核通过该修改申请？', '审核确认', {
      confirmButtonText: '确认通过',
      cancelButtonText: '取消',
      type: 'success',
    })
  } catch {
    return
  }
  approveLoading.value = true
  try {
    await modifyApplyAudit(props.applyId, 1, auditRemark.value)
    ElMessage.success('审核通过')
    emit('success')
    handleClose()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    approveLoading.value = false
  }
}

const handleReject = async () => {
  if (!auditRemark.value.trim()) {
    ElMessage.warning('请填写驳回原因')
    return
  }
  try {
    await ElMessageBox.confirm(`确认驳回该修改申请？\n驳回原因：${auditRemark.value}`, '审核确认', {
      confirmButtonText: '确认驳回',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return
  }
  rejectLoading.value = true
  try {
    await modifyApplyAudit(props.applyId, 2, auditRemark.value)
    ElMessage.success('已驳回')
    emit('success')
    handleClose()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    rejectLoading.value = false
  }
}
</script>

<style scoped lang="scss">
.dialog-shell {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 4px;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #dcdfe6;
    border-radius: 2px;
  }
}

.info-section {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  gap: 40px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-label {
  color: #909399;
  font-size: 13px;
  flex-shrink: 0;
}

.info-value {
  color: #303133;
  font-size: 13px;
  font-weight: 500;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #409eff;
}

.diff-section {
  margin-bottom: 20px;
}

.diff-group {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.diff-group-title {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.old-value {
  color: #f56c6c;
  text-decoration: line-through;
}

.new-value {
  color: #67c23a;
}

.empty-diff {
  text-align: center;
  color: #909399;
  padding: 40px 0;
}

.remark-section {
  margin-top: 16px;
}
</style>
