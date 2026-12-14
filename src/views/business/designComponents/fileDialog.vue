<template>
  <dialog-modal v-model="visible" title="上传设计文件" :subtitle="subtitle" :width="width" :show-footer="true"
    :close-on-press-escape="!uploadRef?.uploading && !submitting" @modal-close="handleClose">
    <uploadFileCustom
      :key="order.id"
      ref="uploadRef"
      :types="fileTypes"
      :extra="uploadExtra"
    >
      <template #model-footer>
        <div style="margin-top: 12px">
          <label for="design-model-remark">备注</label>
          <el-input id="design-model-remark" type="textarea" v-model="modelRemark" aria-label="备注" placeholder="填写可视化模型整体备注（选填）"
            maxlength="500" show-word-limit :disabled="submitting || !remarkLoaded" />
        </div>
      </template>
    </uploadFileCustom>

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
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import uploadFileCustom from '@/components/uploadFileCustom.vue'
import type { FileTypeConfig } from '@/components/uploadFileCustom'
import type { FileItem } from '@/components/uploadFileCustom'
import {
  designPackageList,
  designModelList,
  designModelLink,
  updateVisualModelRemark,
  designReportLink,
  designReportGet,
  designPackageDelete,
  designModelDelete,
  designReportDelete,
  designPackageListForBatch,
  designPackageDeleteForBatch,
  type PackageListItem,
  type ModelListItem,
} from '@/api/design'
import { getConfigDetailByKey } from '@/api/param'
import type { ProductionOrder } from '../productionBranch'

defineOptions({ name: 'DesignFileUploadDialog' })

// ─────────────────────────────────────────────────────────────────
// Props / Emits
// ─────────────────────────────────────────────────────────────────
const props = defineProps<{
  modelValue: boolean
  order: ProductionOrder
  mode?: 'NORMAL' | 'APPEND_BATCH'
  batchId?: number | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => { if (!val) handleClose() },
})

const subtitle = computed(() => props.order.orderCode ? `订单号：${props.order.orderCode}` : '')
const width = '960px'

// ─────────────────────────────────────────────────────────────────
// Upload ref
// ─────────────────────────────────────────────────────────────────
const modelRemark = ref('')
const savedModelRemark = ref('')
const remarkLoaded = ref(false)
let modelListRequest: symbol | undefined
const remarkChanged = computed(() => remarkLoaded.value && modelRemark.value.trim() !== savedModelRemark.value)
const uploadRef = ref<InstanceType<typeof uploadFileCustom> | null>(null)

// ─────────────────────────────────────────────────────────────────
// Submit state
// ─────────────────────────────────────────────────────────────────
const submitting = ref(false)

// ─────────────────────────────────────────────────────────────────
// 配置加载
// ─────────────────────────────────────────────────────────────────
const parseConfigNumber = (val: unknown, fallback: number): number => {
  if (typeof val === 'number') return val
  if (typeof val === 'string') {
    const parsed = parseInt(val.trim(), 10)
    return isNaN(parsed) ? fallback : parsed
  }
  return fallback
}

// 打印文件配置
const packageAccept = ref('.zip,.tar,.rar,.7z')
const packageMaxSizeMb = ref(3072)
// 追加模式下，上传进度卡片需要区分历史数据包和当前追加批次数据包。
const packageHistoryCount = ref(0)
const packagesChanged = ref(false)
// 可视化模型配置
const modelAccept = ref('.3dpdf,.ply,.stl,.obj,.pdf')
const modelMaxSizeMb = ref(3072)

// 设计报告配置
const reportAccept = ref('.pdf,.doc,.docx')
const reportMaxSizeMb = ref(3072)

const loadDesignConfig = async () => {
  try {
    const [pkgAcceptRes, pkgMaxRes, modelAcceptRes, modelMaxRes, reportAcceptRes, reportMaxRes] = await Promise.all([
      getConfigDetailByKey('design.package.archive_extensions'),
      getConfigDetailByKey('design.package.max_size_mb'),
      getConfigDetailByKey('design.model.allowed_extensions'),
      getConfigDetailByKey('design.model.max_size_mb'),
      getConfigDetailByKey('design.report.allowed_extensions'),
      getConfigDetailByKey('design.report.max_size_mb'),
    ])
    packageAccept.value = (pkgAcceptRes as any)?.configValue || '.zip,.tar,.rar,.7z'
    packageMaxSizeMb.value = parseConfigNumber((pkgMaxRes as any)?.configValue, 3072)
    modelAccept.value = (modelAcceptRes as any)?.configValue || '.3dpdf,.ply,.stl,.obj,.pdf'
    modelMaxSizeMb.value = parseConfigNumber((modelMaxRes as any)?.configValue, 3072)
    reportAccept.value = (reportAcceptRes as any)?.configValue || '.pdf,.doc,.docx'
    reportMaxSizeMb.value = parseConfigNumber((reportMaxRes as any)?.configValue, 3072)
  } catch {
    // 使用默认值
  }
}

// 解析 accept 字符串生成 formats 数组
const parseAcceptToFormats = (accept: string): string[] => {
  return accept
    .split(',')
    .map(e => e.trim().toUpperCase().replace(/^\./, ''))
    .filter(Boolean)
}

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
  if (!orderCode) return () => '缺少订单编号，无法上传数据包'
  const safePrefix = orderCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`^${safePrefix}-[0-9]{1,9}$`, 'u')
  return (fileName: string) => {
    const base = fileName.includes('.') ? fileName.slice(0, fileName.lastIndexOf('.')) : fileName
    if (!pattern.test(base)) {
      return `文件名格式不正确，需为订单编号-1至9位数字`
    }
    return null
  }
}

// 监听弹框打开，加载配置
watch([visible, () => props.order.id], ([open, orderId]) => {
  modelListRequest = undefined
  remarkLoaded.value = false
  modelRemark.value = ''
  savedModelRemark.value = ''
  packagesChanged.value = false
  if (open && orderId) void loadDesignConfig()
}, { immediate: true })

const printPackageConfig = computed<FileTypeConfig>(() => {
  return {
    type: 'printPackage',
    label: '打印文件（数据包）',
    num: '01',
    bizType: '20.1',
    accept: packageAccept.value,
    required: false,
    dropText: '打印文件（数据包）',
    dropSub: '每个数据包单独上传',
    formats: parseAcceptToFormats(packageAccept.value),
    iconColor: 'pkg',
    uploadApi: '/yi/design/package/upload',
    uploadBatch: false,
    uploadFileField: 'file',
    uploadExtraParams: {
      orderId: props.order.id,
      batchId: props.mode === 'APPEND_BATCH' ? props.batchId ?? undefined : undefined,
    },
    mapSingleUploadResult: pkg => {
      packagesChanged.value = true
      return {
        packageId: pkg.id,
        packageNo: pkg.packageSeq == null ? undefined : `包 ${pkg.packageSeq}`,
        canDelete: !pkg.printCancellationHistory && pkg.canDelete !== false,
      }
    },
    validateFileName: buildPackageNameRule(props.order.orderCode),
    maxSizeMb: packageMaxSizeMb.value,
    initExisting: async () => {
      if (!props.order.id) return []
      let list: PackageListItem[]
      if (props.mode === 'APPEND_BATCH' && props.batchId) {
        const [allPackages, batchPackages] = await Promise.all([
          designPackageList(props.order.id),
          designPackageListForBatch(props.order.id, props.batchId),
        ])
        packageHistoryCount.value = Math.max(allPackages.length - batchPackages.length, 0)
        // 追加模式下完整展示历史数据包，但历史数据包仅可查看，当前批次才可删除。
        list = allPackages
      } else {
        packageHistoryCount.value = 0
        list = await designPackageList(props.order.id)
      }
      return list.map((pkg: PackageListItem, idx: number): FileItem => ({
        uid: -pkg.id,
        name: pkg.fileName,
        packageId: pkg.id,
        fileName: pkg.fileName,
        status: 'success',
        size: pkg.fileSize,
        url: pkg.downloadUrl,
        fileId: pkg.fileId,
        fileSizeText: formatFileSize(pkg.fileSize),
        packageNo: `包 ${pkg.packageSeq ?? idx + 1}`,
        response: { code: 200 },
        isExisting: true,
        isCurrentBatch: props.mode === 'APPEND_BATCH' && props.batchId
          ? pkg.batchId === props.batchId
          : true,
        canDelete: !pkg.printCancellationHistory && pkg.canDelete !== false && (props.mode !== 'APPEND_BATCH' || pkg.batchId === props.batchId),
      }))
    },
    countBreakdown: props.mode === 'APPEND_BATCH'
      ? (files: FileItem[]) => ({
        base: packageHistoryCount.value,
        current: files.filter(file => !file.isExisting || file.isCurrentBatch).length,
      })
      : undefined,
    onDelete: async (file: FileItem) => {
      if (!props.order.id || !file.packageId) return
      if (props.mode === 'APPEND_BATCH' && props.batchId) {
        await designPackageDeleteForBatch(Number(file.packageId), props.order.id, props.batchId)
      } else {
        await designPackageDelete(Number(file.packageId), props.order.id)
      }
      packagesChanged.value = true
    },
  }
})

const fileTypes = computed<FileTypeConfig[]>(() => [
  printPackageConfig.value,
  {
    type: 'model',
    label: '可视化模型',
    num: '02',
    bizType: '10.6',
    accept: modelAccept.value,
    required: false,
    dropText: '可视化模型',
    dropSub: '支持多文件批量上传',
    formats: parseAcceptToFormats(modelAccept.value),
    iconColor: 'model',
    uploadApi: '/yi/basic/file/upload-multiple',
    uploadBatch: true,
    uploadDebounce: 150,
    maxSizeMb: modelMaxSizeMb.value,
    initExisting: async () => {
      if (!props.order.id) return []
      const request = Symbol()
      modelListRequest = request
      const { data, remark } = await designModelList(props.order.id)
      if (modelListRequest !== request || !visible.value) return []

      savedModelRemark.value = remark ?? ''
      modelRemark.value = savedModelRemark.value
      remarkLoaded.value = true
      return data.map((m: ModelListItem): FileItem => ({
        uid: -m.id,
        id: m.id,
        name: m.fileName,
        fileName: m.fileName,
        status: 'success',
        size: m.fileSize,
        url: m.downloadUrl,
        fileId: m.fileId,
        fileSizeText: formatFileSize(m.fileSize),
        response: { code: 200 },
        isExisting: true,
      }))
    },
    onDelete: async (file: FileItem) => {
      if (!props.order.id || !file.id) return
      try {
        await designModelDelete(file.id as string, props.order.id)
        ElMessage.success('删除成功')
      } catch (error) {
        ElMessage.error('删除失败')
        throw error
      }
    },
  },
  {
    type: 'designReport',
    label: '设计报告',
    num: '03',
    bizType: '10.5',
    accept: reportAccept.value,
    required: false,
    dropText: '设计报告',
    dropSub: '支持多文件批量上传',
    formats: parseAcceptToFormats(reportAccept.value),
    iconColor: 'report',
    uploadApi: '/yi/basic/file/upload-multiple',
    uploadBatch: true,
    uploadDebounce: 150,
    maxSizeMb: reportMaxSizeMb.value,
    initExisting: async () => {
      if (!props.order.id) return []
      const reports = await designReportGet(props.order.id)
      return reports.map((report, index) => ({
        uid: -(index + 1),
        id: report.id,
        name: report.fileName,
        fileName: report.fileName,
        status: 'success' as const,
        size: report.fileSize,
        url: report.downloadUrl,
        fileId: report.id,
        fileSizeText: formatFileSize(report.fileSize),
        response: { code: 200 },
        isExisting: true,
      }))
    },
    onDelete: async (file: FileItem) => {
      if (!props.order.id || !file.id) return
      try {
        await designReportDelete(file.id as string, props.order.id)
        ElMessage.success('删除成功')
      } catch (error) {
        ElMessage.error('删除失败')
        throw error
      }
    },
  },
])

const uploadExtra = computed(() => ({ orderId: props.order.id }))

const canConfirm = computed(() => {
  const fm = uploadRef.value?.fileMap
  if (!fm) return false
  return true
})

// ─────────────────────────────────────────────────────────────────
// Dialog close
// ─────────────────────────────────────────────────────────────────
const handleClose = () => {
  if (uploadRef.value?.uploading || submitting.value) {
    ElMessage.warning('请等待文件上传完成')
    return
  }
  if (packagesChanged.value) emit('success')
  emit('update:modelValue', false)
}

const hasAnyFile = computed(() => {
  const fm = uploadRef.value?.fileMap
  if (!fm) return false
  return Object.values(fm).some(list => list.length > 0)
})

const handleConfirm = async () => {
  if (!uploadRef.value) return

  if (!hasAnyFile.value && !remarkChanged.value) {
    handleClose()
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
    const remark = remarkChanged.value ? modelRemark.value.trim() : undefined
    if (props.order.id && newModelFileIds.length > 0) {
      const linkedModels = await designModelLink(props.order.id, newModelFileIds, remark)
      const linkedByFileId = new Map<string, ModelListItem>(linkedModels.map((model: ModelListItem) => [String(model.fileId), model]))
      for (const file of modelFiles) {
        const model = linkedByFileId.get(String(file.fileId))
        if (!model) continue
        file.id = model.id
        file.url = model.downloadUrl
        file.isExisting = true
      }
    } else if (props.order.id && remark !== undefined) {
      await updateVisualModelRemark(props.order.id, remark)
    }
    if (remark !== undefined) savedModelRemark.value = remark

    // 追加关联本次新上传的设计报告，保留已有报告
    const reportFiles: FileItem[] = fm['designReport'] || []
    const newReportFileIds = reportFiles
      .filter(f => f.status === 'success' && !f.isExisting && f.fileId)
      .map(f => String(f.fileId))
    if (props.order.id && newReportFileIds.length > 0) {
      try {
        await designReportLink(props.order.id, newReportFileIds)
      } catch (error) {
        if (remark === undefined) throw error
        ElMessage.error('备注已保存，设计报告关联失败')
        return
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
</script>
