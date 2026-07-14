<template>
  <dialog-modal v-model="visible" title="上传设计文件" :subtitle="subtitle" :width="width" :show-footer="true"
    @modal-close="handleClose">
    <uploadFileCustom
      ref="uploadRef"
      :types="fileTypes"
      :extra="uploadExtra"
    />

    <template #footer-btn>
      <el-button @click="handleClose" class="btn btn-ghost">取消</el-button>
      <el-button type="primary" class="btn btn-primary" @click="handleConfirm" :loading="submitting"
        :disabled="!canConfirm">
        完成上传
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import uploadFileCustom from '@/components/uploadFileCustom.vue'
import type { FileTypeConfig } from '@/components/uploadFileCustom'
import type { FileItem } from '@/components/uploadFileCustom'
import {
  designPackageList,
  designModelList,
  designModelLink,
  designReportLink,
  designReportGet,
  designPackageDelete,
  designModelDelete,
  designReportDelete,
  type PackageListItem,
  type ModelListItem,
} from '@/api/design'

defineOptions({ name: 'DesignFileUploadDialog' })

// ─────────────────────────────────────────────────────────────────
// Props / Emits
// ─────────────────────────────────────────────────────────────────
const props = defineProps<{
  modelValue: boolean
  orderId: number | null
  orderCode?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const subtitle = computed(() => props.orderId ? `订单号：${props.orderCode}` : '')
const width = '960px'

// ─────────────────────────────────────────────────────────────────
// Upload ref
// ─────────────────────────────────────────────────────────────────
const uploadRef = ref<InstanceType<typeof uploadFileCustom> | null>(null)

// ─────────────────────────────────────────────────────────────────
// Submit state
// ─────────────────────────────────────────────────────────────────
const submitting = ref(false)

// ─────────────────────────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────────────────────────
const formatFileSize = (bytes: number): string => {
  if (!bytes) return ''
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// ─────────────────────────────────────────────────────────────────
// File type config
// ─────────────────────────────────────────────────────────────────
const buildPackageNameRule = (orderCode: string | undefined) => {
  if (!orderCode) return undefined
  const safePrefix = orderCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`^${safePrefix}-\\d+$`)
  return (fileName: string) => {
    const base = fileName.includes('.') ? fileName.slice(0, fileName.lastIndexOf('.')) : fileName
    if (!pattern.test(base)) {
      return `打印文件（数据包）文件名格式不正确，需为：${orderCode}-{数字}`
    }
    return null
  }
}

const fileTypes = computed<FileTypeConfig[]>(() => [
  {
    type: 'printPackage',
    label: '打印文件（数据包）',
    num: '01',
    bizType: '20.1',
    accept: '.zip,.tar,.rar,.7z',
    required: false,
    dropText: '打印文件（数据包）',
    dropSub: '每个数据包单独上传',
    formats: ['ZIP', 'TAR', 'RAR', '7Z'],
    iconColor: 'pkg',
    uploadApi: '/yi/design/package/upload',
    uploadBatch: false,
    uploadFileField: 'file',
    uploadExtraParams: { orderId: props.orderId ?? undefined },
    validateFileName: buildPackageNameRule(props.orderCode),
    initExisting: async () => {
      if (!props.orderId) return []
      const list = await designPackageList(props.orderId)
      return list.map((pkg: PackageListItem, idx: number): FileItem => ({
        uid: -pkg.id,
        name: pkg.fileName,
        packageId: pkg.id,
        fileName: pkg.fileName,
        status: 'success',
        size: pkg.fileSize,
        url: pkg.fileUrl,
        fileId: pkg.fileId,
        fileSizeText: formatFileSize(pkg.fileSize),
        packageNo: `包 ${pkg.packageSeq ?? idx + 1}`,
        response: { code: 200 },
        isExisting: true,
      }))
    },
    onDelete: async (file: FileItem) => {
      if (!props.orderId || !file.packageId) return
      await designPackageDelete(Number(file.packageId), props.orderId)
    },
  },
  {
    type: 'model',
    label: '可视化模型',
    num: '02',
    bizType: '10.6',
    accept: '.3dpdf,.ply,.stl,.obj,.pdf',
    required: false,
    dropText: '可视化模型',
    dropSub: '支持多文件批量上传',
    formats: ['3DPDF', 'PLY', 'STL', 'OBJ', 'PDF'],
    iconColor: 'model',
    uploadApi: '/yi/basic/file/upload-multiple',
    uploadBatch: true,
    uploadDebounce: 150,
    initExisting: async () => {
      if (!props.orderId) return []
      const list = await designModelList(props.orderId)
      console.log(list, 'list')
      return list.map((m: ModelListItem): FileItem  => ({
        uid: -m.id,
        id: m.id,
        name: m.fileName,
        fileName: m.fileName,
        status: 'success',
        size: m.fileSize,
        url: m.fileUrl,
        fileId: m.fileId,
        fileSizeText: formatFileSize(m.fileSize),
        response: { code: 200 },
        isExisting: true,
      }))
    },
    onDelete: async (file: FileItem) => {
      if (!props.orderId || !file.id) return
      designModelDelete(file.id as string, props.orderId).then(() => {
        ElMessage.success('删除成功')
      }).catch(() => {
        ElMessage.error('删除失败')
      })
    },
  },
  {
    type: 'designReport',
    label: '设计报告',
    num: '03',
    bizType: '10.5',
    accept: '.pdf,.doc,.docx',
    required: false,
    dropText: '设计报告',
    dropSub: 'PDF 格式',
    formats: ['PDF', 'DOC', 'DOCX'],
    iconColor: 'report',
    uploadApi: '/yi/basic/file/upload',
    uploadBatch: false,
    uploadFileField: 'file',
    initExisting: async () => {
      if (!props.orderId) return []
      const report = await designReportGet(props.orderId)
      if (!report) return []
      return [{
        uid: -Number(report.id),
        id: report.id,
        name: report.fileName,
        fileName: report.fileName,
        status: 'success',
        size: report.fileSize,
        url: report.fileUrl,
        fileId: report.id,
        fileSizeText: formatFileSize(report.fileSize),
        response: { code: 200 },
        isExisting: true,
      }]
    },
    onDelete: async (file: FileItem) => {
      if (!props.orderId || !file.id) return
      designReportDelete(file.id as string, props.orderId).then(() => {
        ElMessage.success('删除成功')
      }).catch(() => {
        ElMessage.error('删除失败')
      })
    },
  },
])

const uploadExtra = computed(() => ({ orderId: props.orderId }))

const canConfirm = computed(() => {
  const fm = uploadRef.value?.fileMap
  if (!fm) return false
  return true
})

// ─────────────────────────────────────────────────────────────────
// Dialog close
// ─────────────────────────────────────────────────────────────────
const handleClose = () => {
  emit('update:modelValue', false)
}

const hasAnyFile = computed(() => {
  const fm = uploadRef.value?.fileMap
  if (!fm) return false
  return Object.values(fm).some(list => list.length > 0)
})

const handleConfirm = async () => {
  if (!uploadRef.value) return

  if (!hasAnyFile.value) {
    emit('update:modelValue', false)
    return
  }
  if (uploadRef.value.uploading) {
    ElMessage.warning('请等待所有文件上传完成后再提交')
    return
  }
  try {
    submitting.value = true
    await uploadRef.value.handleConfirm()
    const fm = uploadRef.value.fileMap || {}
    // 关联本次新上传的可视化模型
    const modelFiles: FileItem[] = fm['model'] || []
    const newModelFileIds = modelFiles
      .filter(f => f.status === 'success' && !f.isExisting && f.fileId)
      .map(f => String(f.fileId))
    if (props.orderId && newModelFileIds.length > 0) {
      await designModelLink(props.orderId, newModelFileIds)
    }

    // 关联本次新上传的设计报告（覆盖已有报告）
    const reportFiles: FileItem[] = fm['designReport'] || []
    const newReportFileIds = reportFiles
      .filter(f => f.status === 'success' && !f.isExisting && f.fileId)
      .map(f => String(f.fileId))
    if (props.orderId && newReportFileIds.length > 0) {
      await designReportLink(props.orderId, newReportFileIds)
    }

    ElMessage.success('设计文件上传成功')
    emit('success')
    emit('update:modelValue', false)
  } catch (err: any) {
    ElMessage.error(err.message || '上传失败')
  } finally {
    submitting.value = false
  }
}
</script>
