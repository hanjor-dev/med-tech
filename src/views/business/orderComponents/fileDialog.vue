<template>
  <dialog-modal
    v-model="visible"
    :title="dialogTitle"
    :subtitle="dialogSubtitle"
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
      <el-button class="btn btn-ghost" @click="handlePrev">上一步</el-button>
      <el-button class="btn btn-ghost" @click="handleSaveDraftNoSubmit" :loading="savingDraft">
        保存为草稿
      </el-button>
      <el-button class="btn btn-primary" @click="handleSubmit" :loading="submitting">
        提交订单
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
  draftSave,
  orderDetail,
  orderCreate,
  modifyExecute,
  type DraftDTO,
  type CreateOrderDTO,
  type CreateOrderItemDTO,
  type ImageFileVO,
} from '@/api/order'
import { useUserInfo } from '@/stores/userInfo'

defineOptions({ name: 'FileUploadDialog' })

// ─────────────────────────────────────────────────────────────────
// Props / Emits
// ─────────────────────────────────────────────────────────────────
const props = defineProps<{
  modelValue: boolean
  draftId?: number | null
  draft?: DraftDTO | null
  orderFormData?: DraftDTO | null
  title?: string
  /** 修改申请ID（从修改流程进入时传入，走 modifyExecute 接口） */
  modifyApplyId?: number | null
  /** 订单ID（修改模式需回显已有文件） */
  orderId?: number | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success', orderId: number): void
  (e: 'draftSaved', draftId: number): void
  (e: 'prev', payload: { formData: DraftDTO | null; draftId: number | null }): void
}>()

// ─────────────────────────────────────────────────────────────────
// Dialog control
// ─────────────────────────────────────────────────────────────────
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const dialogTitle = computed(() => props.title || '上传影像文件')
const dialogSubtitle = computed(() => props.draftId ? `草稿 #${props.draftId}` : '')

// ─────────────────────────────────────────────────────────────────
// Upload ref
// ─────────────────────────────────────────────────────────────────
const uploadRef = ref<any>()

// ─────────────────────────────────────────────────────────────────
// File type config (mirrors original imageData / imageReport behavior)
// ─────────────────────────────────────────────────────────────────
const fileTypes = computed<FileTypeConfig[]>(() => [
  {
    type: 'imageData',
    label: '影像数据文件',
    num: '01',
    bizType: '10.1',
    accept: '.dcm,.DCM,.nii,.nii.gz,.nrrd,.mhd,.raw,.stl,.stlb,.obj,.dicom,.dicomdir,.zip,.rar,.7z,.tar',
    required: true,
    dropText: '影像数据文件',
    dropSub: 'CT/MRI等医学影像文件',
    formats: ['DCM', 'NII', 'NRRD', 'MHD', 'RAW', 'STL', 'OBJ', 'DICOM', 'ZIP', 'RAR', '7Z', 'TAR'],
    iconColor: 'pkg',
    uploadApi: '/yi/basic/file/upload-multiple?bizType=10.1',
    uploadBatch: true,
    uploadDebounce: 0,
    initExisting: async () => {
      if (!props.orderId) return []
      const detail = await orderDetail(props.orderId)
      return (detail.imageDataFiles || []).map(mapImageFileToFileItem)
    },
  },
  {
    type: 'imageReport',
    label: '影像报告文件',
    num: '02',
    bizType: '10.2',
    accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.gif,.bmp,.tiff,.tif',
    required: false,
    dropText: '影像报告文件',
    dropSub: '诊断报告、检查单等',
    formats: ['PDF', 'JPG', 'PNG', 'DOC', 'DOCX', 'XLS', 'XLSX', 'PPT', 'PPTX', 'GIF', 'BMP', 'TIFF'],
    iconColor: 'report',
    uploadApi: '/yi/basic/file/upload-multiple?bizType=10.2',
    uploadBatch: true,
    uploadDebounce: 0,
    initExisting: async () => {
      if (!props.orderId) return []
      const detail = await orderDetail(props.orderId)
      return (detail.imageReportFiles || []).map(mapImageFileToFileItem)
    },
  },
  // 测试/代理业务类型需要上传审批文件
  ...(isTestOrAgent.value ? [{
    type: 'approvalFile' as const,
    label: '审批文件',
    num: '03',
    bizType: '10.20',
    accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.zip,.rar,.7z,.tar',
    required: true,
    dropText: '审批文件（必填）',
    dropSub: '测试/代理业务审批文件',
    formats: ['PDF', 'JPG', 'PNG', 'DOC', 'DOCX', 'XLS', 'ZIP', 'RAR', '7Z'],
    iconColor: 'pkg' as const,
    uploadApi: '/yi/basic/file/upload-multiple?bizType=10.20',
    uploadBatch: true,
    uploadDebounce: 0,
    initExisting: async () => {
      if (!props.orderId) return []
      return []
    },
  }] : []),
])

const uploadExtra = computed(() => ({ orderId: props.orderId }))

// ── 是否为测试/代理业务类型（需要上传审批文件） ──────────────────────
const isTestOrAgent = computed(() => {
  const bt = props.orderFormData?.businessType
  return bt === '11.2' || bt === '11.4'
})

// Map API ImageFileVO to uploadFileCustom FileItem
const mapImageFileToFileItem = (f: ImageFileVO) => ({
  uid: Number(f.fileId),
  fileId: f.fileId,
  fileName: f.fileName,
  name: f.fileName,
  status: 'success' as const,
  fileSizeText: f.fileSizeText,
  size: f.fileSize,
  response: { code: 200 } as any,
})

// ─────────────────────────────────────────────────────────────────
// Business state
// ─────────────────────────────────────────────────────────────────
const savingDraft = ref(false)
const submitting = ref(false)

// ─────────────────────────────────────────────────────────────────
// Watch dialog open — init existing files via uploadFileCustom
// ─────────────────────────────────────────────────────────────────
watch(visible, async (val) => {
  if (val) {
    // uploadFileCustom will call initExisting() on mount
  }
})

// ─────────────────────────────────────────────────────────────────
// Confirm handler (called by uploadFileCustom internally after uploads complete)
// ─────────────────────────────────────────────────────────────────
const handleUploadConfirm = async (fileMap: Record<string, any[]>) => {
  // fileMap is ready after uploadFileCustom finishes all pending uploads
  // No-op here; actual submit is triggered by handleSubmit button
}

// ─────────────────────────────────────────────────────────────────
// Get uploaded file IDs from fileMap
const getUploadedFileIds = (): {
  imageDataFileIds: string[];
  imageReportFileIds: string[];
  approvalFileIds: string[];
} => {
  const imageDataFiles = uploadRef.value?.fileMap?.['imageData'] || []
  const imageReportFiles = uploadRef.value?.fileMap?.['imageReport'] || []
  const approvalFiles = uploadRef.value?.fileMap?.['approvalFile'] || []

  const toIds = (list: any[]) =>
    list
      .filter(f => f.status === 'success' || f.response?.code === 200)
      .flatMap((f: any) => {
        if (f.fileId) return [String(f.fileId)]
        if (Array.isArray(f.response?.data)) return f.response.data.map((item: any) => String(item.id))
        if (f.response?.data?.id) return [String(f.response.data.id)]
        return [String(f.uid)]
      })

  return {
    imageDataFileIds: toIds(imageDataFiles),
    imageReportFileIds: toIds(imageReportFiles),
    approvalFileIds: toIds(approvalFiles),
  }
}

// ─────────────────────────────────────────────────────────────────
// Build draft data
// ─────────────────────────────────────────────────────────────────
const buildDraftData = (): DraftDTO => {
  const userInfo = useUserInfo()
  const baseData = props.orderFormData || props.draft || {} as DraftDTO
  return {
    ...baseData,
    orgId: baseData.orgId || userInfo.userInfos.orgId as number,
    orgName: baseData.orgName || userInfo.userInfos.orgName || '',
    operatorName: baseData.operatorName || userInfo.displayName || '',
    operatorPhone: baseData.operatorPhone || userInfo.userInfos.phone || '',
  }
}

// ─────────────────────────────────────────────────────────────────
// Save draft
// ─────────────────────────────────────────────────────────────────
const handleSaveDraft = async () => {
  const { imageDataFileIds, imageReportFileIds, approvalFileIds } = getUploadedFileIds()
  const data = buildDraftData()
  data.imageDataFileIds = imageDataFileIds
  data.imageReportFileIds = imageReportFileIds
  data.approvalFileIds = approvalFileIds
  if (props.draftId) {
    data.id = props.draftId
  }
  const id = await draftSave(data)
  ElMessage.success('草稿保存成功')
  emit('draftSaved', id)
}

const handleSaveDraftNoSubmit = async () => {
  await handleSaveDraft()
  emit('update:modelValue', false)
}

// ─────────────────────────────────────────────────────────────────
// Submit order
// ─────────────────────────────────────────────────────────────────
const handleSubmit = async () => {
  const { imageDataFileIds, imageReportFileIds, approvalFileIds } = getUploadedFileIds()

  if (imageDataFileIds.length === 0) {
    ElMessage.warning('请上传至少一个影像数据文件')
    return
  }

  if (isTestOrAgent.value && approvalFileIds.length === 0) {
    ElMessage.warning('请上传审批文件')
    return
  }

  try {
    submitting.value = true

    if (props.modifyApplyId) {
      await modifyExecute(props.modifyApplyId, { imageDataFileIds, imageReportFileIds })
      ElMessage.success('文件上传成功')
      emit('success', 0)
    } else {
      const baseData = buildDraftData()
      const orderData: CreateOrderDTO = {
        ...baseData,
        imageDataFileIds,
        imageReportFileIds,
        approvalFileIds,
        items: (baseData.items ?? []).filter((item): item is CreateOrderItemDTO =>
          item.bodyPartId != null && item.projectId != null,
        ),
      }
      const orderId = await orderCreate(orderData)
      ElMessage.success('订单创建成功')
      emit('success', orderId)
    }

    emit('update:modelValue', false)
  } catch (err: any) {
    ElMessage.error(err.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

// ─────────────────────────────────────────────────────────────────
// Navigation
// ─────────────────────────────────────────────────────────────────
const handleClose = () => emit('update:modelValue', false)

const handlePrev = () => {
  emit('prev', {
    formData: props.orderFormData ?? null,
    draftId: props.draftId ?? null,
  })
  visible.value = false
}
</script>

<style scoped lang="scss">
@use 'sass:math';
</style>
