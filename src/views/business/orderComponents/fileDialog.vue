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
      :initial-file-map="cachedFileMap"
      :on-confirm="handleUploadConfirm"
    />

    <template #footer-btn>
      <el-button class="btn btn-ghost" @click="handleClose">取消</el-button>
      <el-button class="btn btn-ghost" v-if="showPrevButton" @click="handlePrev">上一步</el-button>
      <el-button class="btn btn-ghost" v-if="!isModifyMode" @click="handleSaveDraftNoSubmit" :loading="savingDraft">
        保存为草稿
      </el-button>
      <el-button class="btn btn-primary" @click="handleSubmit" :loading="submitting">
        {{ isModifyMode ? '确认修改' : '提交订单' }}
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import uploadFileCustom from '@/components/uploadFileCustom.vue'
import type { FileTypeConfig, FileMap } from '@/components/uploadFileCustom'
import {
  draftSave,
  draftDetail,
  orderDetail,
  orderCreate,
  orderModifyFullV2,
  type DraftDTO,
  type CreateOrderDTO,
  type CreateOrderItemDTO,
  type ImageFileVO,
  type OrderModifyFullDTO,
} from '@/api/order'  
import { getConfigDetailByKey } from '@/api/param'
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
  /** 修改订单 ID（走 orderModifyFullV2） */
  modifyOrderId?: number | null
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

const isModifyMode = computed(() => !!props.modifyOrderId)
const showPrevButton = computed(() => isModifyMode.value && !!props.orderFormData)

const dialogTitle = computed(() => {
  if (props.title) return props.title
  return isModifyMode.value ? '修改影像文件' : '上传影像文件'
})
const dialogSubtitle = computed(() => {
  if (isModifyMode.value && props.modifyOrderId) {
    return props.orderFormData?.patientName
      ? `订单修改 · ${props.orderFormData.patientName}`
      : '订单修改'
  }
  return props.draftId ? `草稿 #${props.draftId}` : ''
})

// ─────────────────────────────────────────────────────────────────
// Upload ref
// ─────────────────────────────────────────────────────────────────
const uploadRef = ref<InstanceType<typeof uploadFileCustom>>()

// 影像数据是否必填（系统配置 order.image.required）
const imageDataRequired = ref(true)

const parseConfigBoolean = (val: unknown): boolean => {
  if (val === true || val === 1) return true
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase()
    return normalized === 'true' || normalized === '1'
  }
  return false
}

const loadImageRequiredConfig = async () => {
  try {
    const config: any = await getConfigDetailByKey('order.image.required')
    imageDataRequired.value = parseConfigBoolean(config?.configValue)
  } catch {
    imageDataRequired.value = true
  }
}

// 返回上一步后再进入时恢复已上传文件
const cachedFileMap = ref<FileMap>({})

const syncFileMapCache = () => {
  const fm = uploadRef.value?.fileMap as FileMap | undefined
  if (!fm) return
  const map: FileMap = {}
  for (const [type, list] of Object.entries(fm)) {
    map[type] = (list || []).map((f) => {
      const { raw, ...rest } = f as any
      return { ...rest }
    })
  }
  cachedFileMap.value = map
}

const clearFileMapCache = () => {
  cachedFileMap.value = {}
}

// ─────────────────────────────────────────────────────────────────
// File type config
// ─────────────────────────────────────────────────────────────────
const fileTypes = computed<FileTypeConfig[]>(() => {
  const types: FileTypeConfig[] = []

  types.push({
    type: 'imageData',
    label: '影像数据文件',
    num: '01',
    bizType: '10.1',
    accept: '.zip,.rar,.7z,.tar',
    required: isModifyMode.value ? true : imageDataRequired.value,
    dropText: '影像数据文件',
    dropSub: 'CT/MRI等医学影像文件',
    formats: [ 'ZIP', 'RAR', '7Z', 'TAR'],
    iconColor: 'pkg',
    uploadApi: '/yi/basic/file/upload-multiple?bizType=10.1',
    uploadBatch: true,
    uploadDebounce: 0,
    initExisting: async () => {
      if (cachedFileMap.value.imageData?.length) return []
      if (props.orderId) {
        const detail = await orderDetail(props.orderId)
        return (detail.imageDataFiles || []).map(mapImageFileToFileItem)
      }
      if (props.draftId) {
        const detail = await draftDetail(props.draftId)
        return (detail.imageDataFiles || []).map(mapImageFileToFileItem)
      }
      return []
    },
  })

  types.push({
    type: 'imageReport',
    label: '影像报告文件',
    num: '02',
    bizType: '10.2',
    accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.ppt,.pptx',
    required: false,
    dropText: '影像报告文件',
    dropSub: '诊断报告、检查单等',
    formats: ['PDF', 'JPG', 'PNG', 'DOC', 'DOCX', 'XLS', 'XLSX', 'PPT', 'PPTX', ],
    iconColor: 'report',
    uploadApi: '/yi/basic/file/upload-multiple?bizType=10.2',
    uploadBatch: true,
    uploadDebounce: 0,
    initExisting: async () => {
      if (cachedFileMap.value.imageReport?.length) return []
      if (props.orderId) {
        const detail = await orderDetail(props.orderId)
        return (detail.imageReportFiles || []).map(mapImageFileToFileItem)
      }
      if (props.draftId) {
        const detail = await draftDetail(props.draftId)
        return (detail.imageReportFiles || []).map(mapImageFileToFileItem)
      }
      return []
    },
  })

  return types
})

const uploadExtra = computed(() => ({ orderId: props.orderId }))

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

watch(visible, (val) => {
  if (val) {
    loadImageRequiredConfig()
  }
})

// ─────────────────────────────────────────────────────────────────
// Confirm handler (called by uploadFileCustom internally after uploads complete)
// ─────────────────────────────────────────────────────────────────
const handleUploadConfirm = async (_fileMap: Record<string, any[]>) => {
  // fileMap is ready after uploadFileCustom finishes all pending uploads
  // No-op here; actual submit is triggered by handleSubmit button
}

// ─────────────────────────────────────────────────────────────────
// Get uploaded file IDs from uploadFileCustom
// ─────────────────────────────────────────────────────────────────
const getUploadedFileIds = (): {
  imageDataFileIds: string[]
  imageReportFileIds: string[]
} => ({
  imageDataFileIds: uploadRef.value?.getFileIdsByType('imageData') ?? [],
  imageReportFileIds: uploadRef.value?.getFileIdsByType('imageReport') ?? [],
})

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
  if (uploadRef.value?.uploading) {
    ElMessage.warning('请等待所有文件上传完成')
    return
  }
  const { imageDataFileIds, imageReportFileIds } = getUploadedFileIds()
  const data = buildDraftData()
  data.imageDataFileIds = imageDataFileIds
  data.imageReportFileIds = imageReportFileIds
  if (props.draftId) {
    data.id = props.draftId
  }
  const id = await draftSave(data)
  syncFileMapCache()
  ElMessage.success('草稿保存成功')
  emit('draftSaved', id)
}

const handleSaveDraftNoSubmit = async () => {
  savingDraft.value = true
  try {
    await handleSaveDraft()
    emit('update:modelValue', false)
  } catch (err: any) {
    ElMessage.error(err.message || '保存草稿失败')
  } finally {
    savingDraft.value = false
  }
}

// ─────────────────────────────────────────────────────────────────
// Submit order
// ─────────────────────────────────────────────────────────────────
const buildModifyFullPayload = (): OrderModifyFullDTO => {
  const base = (props.orderFormData || {}) as OrderModifyFullDTO
  const { imageDataFileIds, imageReportFileIds } = getUploadedFileIds()
  return {
    ...base,
    imageDataFileIds,
    imageReportFileIds,
  }
}

const handleSubmit = async () => {
  if (uploadRef.value?.uploading) {
    ElMessage.warning('请等待所有文件上传完成后再提交')
    return
  }

  const { imageDataFileIds } = getUploadedFileIds()

  // 新建订单：影像数据必填
  if (!isModifyMode.value && imageDataRequired.value && imageDataFileIds.length === 0) {
    ElMessage.warning('请上传至少一个影像数据文件')
    return
  }

  try {
    submitting.value = true

    if (isModifyMode.value && props.modifyOrderId) {
      const payload = buildModifyFullPayload()
      await orderModifyFullV2(props.modifyOrderId, payload)
      ElMessage.success('修改成功')
      emit('success', props.modifyOrderId)
    } else {
      const baseData = buildDraftData()
      const { imageDataFileIds: ids, imageReportFileIds: reportIds } = getUploadedFileIds()
      const orderData: CreateOrderDTO = {
        ...baseData,
        imageDataFileIds: ids,
        imageReportFileIds: reportIds,
        items: (baseData.items ?? []).filter((item): item is CreateOrderItemDTO =>
          item.bodyPartId != null && item.projectId != null,
        ),
      }
      const orderId = await orderCreate(orderData)
      ElMessage.success('订单创建成功')
      emit('success', orderId)
    }

    clearFileMapCache()
    emit('update:modelValue', false)
  } catch (err: any) {
    // ElMessage.error(err.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

// ─────────────────────────────────────────────────────────────────
// Navigation
// ─────────────────────────────────────────────────────────────────
const handleClose = () => {
  clearFileMapCache()
  emit('update:modelValue', false)
}

const handlePrev = () => {
  if (uploadRef.value?.uploading) {
    ElMessage.warning('请等待所有文件上传完成')
    return
  }
  syncFileMapCache()
  emit('prev', {
    formData: props.orderFormData ?? null,
    draftId: isModifyMode.value ? props.modifyOrderId ?? null : props.draftId ?? null,
  })
  visible.value = false
}
</script>

<style scoped lang="scss">
@use 'sass:math';
</style>
