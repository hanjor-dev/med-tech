<template>
  <dialog-modal
    v-model="visible"
    title="上传设计文件"
    :subtitle="subtitle"
    width="960px"
    @modal-close="handleClose"
  >
    <uploadFileCustom
      ref="uploadRef"
      :types="fileTypes"
      :extra="uploadExtra"
      :on-confirm="handleUploadConfirm"
    />

    <template #footer-btn>
      <el-button class="btn btn-ghost" @click="handleClose">取消</el-button>
      <el-button
        type="primary"
        class="btn btn-primary"
        @click="handleConfirm"
        :loading="submitting"
      >
        完成上传
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import uploadFileCustom from '@/components/uploadFileCustom.vue'
import type { FileTypeConfig } from '@/components/uploadFileCustom'
import {
  designPackageList,
  designModelList,
  designModelLink,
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

// ─────────────────────────────────────────────────────────────────
// Dialog control
// ─────────────────────────────────────────────────────────────────
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const subtitle = computed(() => props.orderCode ? `订单号：${props.orderCode}` : '')

// ─────────────────────────────────────────────────────────────────
// Upload ref
// ─────────────────────────────────────────────────────────────────
const uploadRef = ref<any>()

// ─────────────────────────────────────────────────────────────────
// File type config — mirrors original printPackage / model / designReport behavior
// ─────────────────────────────────────────────────────────────────
const fileTypes = computed<FileTypeConfig[]>(() => [
  {
    type: 'printPackage',
    label: '打印文件（数据包）',
    num: '01',
    bizType: '',
    accept: '.zip,.tar,.rar,.7z',
    required: true,
    dropText: '打印文件包',
    dropSub: '每个数据包单独上传',
    formats: ['ZIP', 'TAR', 'RAR', '7Z'],
    iconColor: 'pkg',
    uploadApi: `/yi/design/package/upload?orderId=${props.orderId}`,
    uploadBatch: false,
    uploadDebounce: 0,
    uploadFileField: 'file',
    initExisting: async () => {
      if (!props.orderId) return []
      const packages = await designPackageList(props.orderId)
      return packages.map((pkg: PackageListItem) => ({
      uid: -pkg.id,
        fileId: pkg.fileId,
      fileName: pkg.fileName,
        name: pkg.fileName,
      status: 'success' as const,
      size: pkg.fileSize,
      url: pkg.fileUrl,
      fileSizeText: formatFileSize(pkg.fileSize),
      packageNo: `包 ${pkg.packageSeq ?? 1}`,
        response: { code: 200 } as any,
      isExisting: true,
    }))
    },
    onDelete: async (file: any) => {
      if (file.isExisting && file.fileId && props.orderId) {
        await designPackageDelete(Number(file.fileId), props.orderId)
      }
    },
  },
  {
    type: 'model',
    label: '可视化模型',
    num: '02',
    bizType: '10.6',
    accept: '.3dpdf,.ply,.stl,.obj,.pdf',
    required: true,
    dropText: '可视化模型',
    dropSub: '用于医患沟通展示',
    formats: ['3DPDF', 'PLY', 'STL', 'OBJ', 'PDF'],
    iconColor: 'model',
    uploadApi: '/yi/basic/file/upload-multiple?bizType=10.6',
    uploadBatch: true,
    uploadDebounce: 150,
    initExisting: async () => {
      if (!props.orderId) return []
      const models = await designModelList(props.orderId)
      return models.map((m: ModelListItem) => ({
      uid: -m.id,
        fileId: m.fileId,
      fileName: m.fileName,
        name: m.fileName,
      status: 'success' as const,
      size: m.fileSize,
      url: m.fileUrl,
      fileSizeText: formatFileSize(m.fileSize),
        response: { code: 200 } as any,
      isExisting: true,
    }))
    },
    onDelete: async (file: any) => {
      if (file.isExisting && file.fileId && props.orderId) {
        await designModelDelete(Number(file.fileId), props.orderId)
      }
    },
  },
  {
    type: 'designReport',
    label: '设计报告',
    num: '03',
    bizType: '10.5',
    accept: '.pdf,.doc,.docx',
    required: true,
    dropText: '设计报告',
    dropSub: '设计说明、设计参数等文档',
    formats: ['PDF', 'DOC', 'DOCX'],
    iconColor: 'report',
    uploadApi: `/yi/basic/file/upload-and-link?bizType=10.5&bizId=${props.orderId}`,
    uploadBatch: false,
    uploadDebounce: 0,
    uploadFileField: 'file',
    initExisting: async () => {
      if (!props.orderId) return []
      const report = await designReportGet(props.orderId)
      if (!report) return []
      return [{
        uid: -Number(report.id),
        fileId: report.id,
        fileName: report.fileName,
        name: report.fileName,
        status: 'success' as const,
        size: report.fileSize,
        url: report.fileUrl,
        fileSizeText: formatFileSize(report.fileSize),
        response: { code: 200 } as any,
        isExisting: true,
      }]
    },
    onDelete: async (file: any) => {
      if (file.isExisting && file.fileId && props.orderId) {
        await designReportDelete(Number(file.fileId), props.orderId)
      }
    },
  },
])

const uploadExtra = computed(() => ({ orderId: props.orderId }))

const formatFileSize = (bytes: number): string => {
  if (!bytes) return ''
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// ─────────────────────────────────────────────────────────────────
// State
// ─────────────────────────────────────────────────────────────────
const submitting = ref(false)

// ─────────────────────────────────────────────────────────────────
// Upload confirm callback — called after all pending uploads finish
// ─────────────────────────────────────────────────────────────────
const handleUploadConfirm = async (_fileMap: Record<string, any[]>) => {
  // uploadFileCustom handles upload completion internally;
  // actual linking / submit logic is in handleConfirm (below)
}

// ─────────────────────────────────────────────────────────────────
// Confirm — trigger upload, then link models and emit success
// ─────────────────────────────────────────────────────────────────
const handleConfirm = async () => {
  const fileMap = uploadRef.value?.fileMap ?? {}

  const modelFiles = fileMap['model'] || []
  const newModelIds = modelFiles
    .filter((f: any) => (f.status === 'success' || f.response?.code === 200) && !f.isExisting)
    .map((f: any) => String(f.fileId ?? f.uid))
    .filter((id: string) => id && id !== 'undefined' && id !== 'null')

  try {
    submitting.value = true

    // Link newly uploaded model files to the order
    if (newModelIds.length > 0 && props.orderId) {
      try {
        await designModelLink(props.orderId, newModelIds)
      } catch (e) {
        console.warn('[designModelLink] failed', e)
      }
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

// ─────────────────────────────────────────────────────────────────
// Navigation
// ─────────────────────────────────────────────────────────────────
const handleClose = () => emit('update:modelValue', false)
</script>
