<template>
  <dialog-modal
    v-model="visible"
    title="自定义导出"
    width="520px"
    :show-footer="true"
    @modal-close="visible = false"
  >
    <div class="dialog-shell">
      <div class="export-tip">
        <el-icon><InfoFilled /></el-icon>
        <span>请勾选需要导出的字段，确认后开始导出。</span>
      </div>

      <div class="export-fields-header">
        <el-checkbox
          v-model="checkAll"
          :indeterminate="isIndeterminate"
          @change="handleCheckAllChange"
        >
          全选
        </el-checkbox>
        <span class="export-count">已选 {{ checkedFields.length }} / {{ fieldList.length }} 项</span>
      </div>

      <el-checkbox-group v-model="checkedFields" class="export-fields-grid">
        <el-checkbox
          v-for="field in fieldList"
          :key="field.field"
          :value="field.field"
          :label="field.field"
          class="export-field-item"
        >
          {{ field.label }}
        </el-checkbox>
      </el-checkbox-group>

      <div v-if="loading" class="export-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载导出字段中...</span>
      </div>
    </div>

    <template #footer-btn>
      <el-button class="btn btn-ghost" @click="visible = false">取消</el-button>
      <el-button class="btn btn-primary" :loading="exporting" :disabled="checkedFields.length === 0" @click="handleConfirm">
        确认导出
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { InfoFilled, Loading } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import { orderExportFields, orderCustomExport, type ExportFieldItem, type OrderCustomExportDTO } from '@/api/order'

const props = defineProps<{
  queryParams: Record<string, any>
}>()

const visible = ref(false)
const loading = ref(false)
const exporting = ref(false)
const fieldList = ref<ExportFieldItem[]>([])
const checkedFields = ref<string[]>([])

const checkAll = computed({
  get: () => fieldList.value.length > 0 && checkedFields.value.length === fieldList.value.length,
  set: (val: boolean) => {
    checkedFields.value = val ? fieldList.value.map(f => f.field) : []
  },
})

const isIndeterminate = computed(
  () => checkedFields.value.length > 0 && checkedFields.value.length < fieldList.value.length,
)

const handleCheckAllChange = (val: boolean) => {
  checkedFields.value = val ? fieldList.value.map(f => f.field) : []
}

const open = async () => {
  visible.value = true
  checkedFields.value = []
  loading.value = true
  try {
    const data = await orderExportFields()
    fieldList.value = data
    checkedFields.value = data.filter(f => f.checked !== false).map(f => f.field)
  } catch {
    ElMessage.error('加载导出字段失败')
  } finally {
    loading.value = false
  }
}

const handleConfirm = async () => {
  if (checkedFields.value.length === 0) {
    ElMessage.warning('请至少选择一项导出字段')
    return
  }
  exporting.value = true
  try {
    const params: OrderCustomExportDTO = {
      exportFields: checkedFields.value,
    }
    if (props.queryParams.createTime && props.queryParams.createTime.length === 2) {
      params.createTimeStart = `${props.queryParams.createTime[0]}`
      params.createTimeEnd = `${props.queryParams.createTime[1]}`
    }
    const { blob, fileName } = await orderCustomExport(params)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
    visible.value = false
  } catch (e: any) {
    ElMessage.error(e?.message || '导出失败')
  } finally {
    exporting.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.export-dialog-body {
  padding: 4px 0;
}

.export-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #f4f7ff;
  border-radius: 6px;
  color: #3b82f6;
  font-size: 13px;
  margin-bottom: 16px;
}

.export-fields-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.export-count {
  font-size: 12px;
  color: #909399;
}

.export-fields-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-height: 340px;
  overflow-y: auto;
  padding: 4px 2px;
}

.export-field-item {
  margin: 0;
  padding: 6px 8px;
  border-radius: 4px;
  transition: background 0.15s;
}

.export-field-item:hover {
  background: #f5f7fa;
}

.export-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  color: #909399;
  font-size: 13px;
}
</style>
