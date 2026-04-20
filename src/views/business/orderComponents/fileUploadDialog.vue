<template>
  <dialog-modal
    v-model="visible"
    :title="dialogTitle"
    :subtitle="dialogSubtitle"
    :width="width"
    :show-footer="true"
    @modal-close="handleClose"
  >
    <!-- 上传中全局 Loading 遮罩 -->
    <div v-if="uploading" class="fud-upload-overlay">
      <div class="fud-upload-overlay__content">
        <el-icon class="fud-upload-overlay__icon" :size="40"><Loading /></el-icon>
        <span class="fud-upload-overlay__text">文件上传中，请勿关闭弹窗...</span>
      </div>
    </div>
    <div class="fud-root">
      <!-- 影像数据文件区域 -->
      <div class="fud-section">
        <div class="fud-section-header">
          <span class="fud-section-num">01</span>
          <span class="fud-section-title">影像数据文件</span>
          <span class="fud-section-desc">CT/MRI等医学影像文件</span>
          <span class="fud-section-badge">{{ imageDataFiles.length }}</span>
          <span class="fud-section-line"></span>
          <el-button link type="primary" size="small" @click="handleClearFiles('imageData')"
            v-if="imageDataFiles.length > 0">
            清空
          </el-button>
        </div>
        <div class="fud-upload-area">
          <el-upload
            ref="imageDataUploadRef"
            class="fud-upload-list"
            :action="'/yi/basic/file/upload-multiple'"
            :headers="uploadHeaders"
            :file-list="imageDataFiles"
            :multiple="true"
            :limit="maxFiles"
            accept=".tar,.zip,.rar,.7z"
            :auto-upload="false"
            :http-request="(options: any) => uploadWithBizType(options, 'imageData', '10.1')"
            :on-change="(file: FileItem, files: FileItem[]) => handleFileChange(file, files, 'imageData')"
            :on-remove="(file: FileItem, files: FileItem[]) => handleImageDataRemove(file, files)"
            :on-exceed="handleExceed"
            :show-file-list="false"
            drag
          >
            <div class="fud-upload-dragger">
              <el-icon class="fud-upload-icon"><UploadFilled /></el-icon>
              <div class="fud-upload-text">
                <span class="fud-upload-main">点击或拖拽上传影像数据</span>
                <span class="fud-upload-sub">支持tar、zip、rar、7z格式</span>
              </div>
            </div>
          </el-upload>
          <div class="fud-file-list" v-if="imageDataFiles.length > 0">
            <div v-for="file in imageDataFiles" :key="file.uid || file.fileId" class="fud-file-item">
              <div class="fud-file-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div class="fud-file-info">
                <span class="fud-file-name">{{ file.name || file.fileName }}</span>
                <span class="fud-file-size" v-if="file.size !== undefined">{{ formatFileSize(file.size) }}</span>
                <span class="fud-file-size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
              </div>
              <div class="fud-file-status" v-if="file.status === 'uploading'">
                <el-icon class="fud-spin"><Loading /></el-icon>
              </div>
              <div class="fud-file-status" v-else-if="file.status === 'success' || file.response?.code === 200">
                <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
              </div>
              <div class="fud-file-status" v-else-if="file.status === 'fail' || file.response?.code !== 200">
                <el-icon color="#f56c6c"><CircleCloseFilled /></el-icon>
              </div>
              <div class="fud-file-status" @click="handleRemoveFile('imageData', file)">
                <el-icon color="#f56c6c"><CircleCloseFilled /></el-icon>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 影像报告文件区域 -->
      <div class="fud-section">
        <div class="fud-section-header">
          <span class="fud-section-num">02</span>
          <span class="fud-section-title">影像报告文件</span>
          <span class="fud-section-desc">诊断报告、检查单等</span>
          <span class="fud-section-badge">{{ imageReportFiles.length }}</span>
          <span class="fud-section-line"></span>
          <el-button link type="primary" size="small" @click="handleClearFiles('imageReport')"
            v-if="imageReportFiles.length > 0">
            清空
          </el-button>
        </div>
        <div class="fud-upload-area">
          <el-upload
            ref="imageReportUploadRef"
            class="fud-upload-list"
            :action="'/yi/basic/file/upload-multiple'"
            :headers="uploadHeaders"
            :file-list="imageReportFiles"
            :multiple="true"
            :limit="maxFiles"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.gif,.bmp,.tiff,.tif"
            :auto-upload="false"
            :http-request="(options: any) => uploadWithBizType(options, 'imageReport', '10.2')"
            :on-change="(file: FileItem, files: FileItem[]) => handleFileChange(file, files, 'imageReport')"
            :on-remove="(file: FileItem, files: FileItem[]) => handleImageReportRemove(file, files)"
            :on-exceed="handleExceed"
            :show-file-list="false"
            drag
          >
            <div class="fud-upload-dragger">
              <el-icon class="fud-upload-icon"><UploadFilled /></el-icon>
              <div class="fud-upload-text">
                <span class="fud-upload-main">点击或拖拽上传报告文件</span>
                <span class="fud-upload-sub">支持 PDF、图片、Word、Excel、PPT 等格式</span>
              </div>
            </div>
          </el-upload>
          <div class="fud-file-list" v-if="imageReportFiles.length > 0">
            <div v-for="file in imageReportFiles" :key="file.uid || file.fileId" class="fud-file-item">
              <div class="fud-file-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div class="fud-file-info">
                <span class="fud-file-name">{{ file.name || file.fileName }}</span>
                <span class="fud-file-size" v-if="file.size !== undefined">{{ formatFileSize(file.size) }}</span>
                <span class="fud-file-size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
              </div>
              <div class="fud-file-status" v-if="file.status === 'uploading'">
                <el-icon class="fud-spin"><Loading /></el-icon>
              </div>
              <div class="fud-file-status" v-else-if="file.status === 'success' || file.response?.code === 200">
                <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
              </div>
              <div class="fud-file-status" v-else-if="file.status === 'fail' || file.response?.code !== 200">
                <el-icon color="#f56c6c"><CircleCloseFilled /></el-icon>
              </div>
              <div class="fud-file-status" @click="handleRemoveFile('imageReport', file)">
                <el-icon color="f56c6c"><Close /></el-icon>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="fud-summary">
        <div class="fud-summary-item">
          <span class="fud-summary-label">影像数据文件</span>
          <span class="fud-summary-value">{{ imageDataFiles.length }} 个</span>
        </div>
        <div class="fud-summary-item">
          <span class="fud-summary-label">影像报告文件</span>
          <span class="fud-summary-value">{{ imageReportFiles.length }} 个</span>
        </div>
        <div class="fud-summary-item">
          <span class="fud-summary-label">文件总数</span>
          <span class="fud-summary-value fud-summary-value--total">{{ imageDataFiles.length + imageReportFiles.length }} 个</span>
        </div>
      </div>
    </div>

    <template #footer-btn>
      <el-button @click="handleClose">取消</el-button>
      <el-button @click="handleSaveDraftNoSubmit" :loading="savingDraft">
        保存为草稿
      </el-button>
      <el-button type="primary" size="large" @click="handleSubmit" :loading="submitting"
        :disabled="totalFileCount === 0">
        提交订单
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import type { Ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, CircleCheckFilled, CircleCloseFilled, Loading, Close } from '@element-plus/icons-vue'
import type { UploadFile, UploadRawFile } from 'element-plus'
import type { UploadInstance } from 'element-plus'

/** 上传文件的业务扩展字段（非 element-plus 标准字段，运行时动态挂载） */
interface FileUploadResponse {
  code?: number
  message?: string
  data?: { id?: number | string }
}

interface FileItem extends UploadFile {
  fileId?: number | string
  fileName?: string
  fileSizeText?: string
  response?: FileUploadResponse
}
import dialogModal from '@/components/dialogModal.vue'
import { draftSave, draftSubmit, orderCreate, orderDetail, modifyExecute, type DraftDTO, type CreateOrderDTO, type CreateOrderItemDTO, type ImageFileVO } from '@/api/order'
import { useUserInfo } from '@/stores/userInfo'
import type { DraftDetailVO } from '@/api/order'

defineOptions({ name: 'FileUploadDialog' })

// ============================================================
// Props / Emits
// ============================================================
const props = defineProps<{
  modelValue: boolean
  draftId?: number | null
  draft?: DraftDetailVO | null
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
}>()

// ============================================================
// 弹框控制
// ============================================================
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const dialogTitle = computed(() => props.title || '上传影像文件')
const dialogSubtitle = computed(() => props.draftId ? `草稿 #${props.draftId}` : '')
const width = '800px'

// ============================================================
// 上传相关
// ============================================================
const uploadHeaders = ref<Record<string, string>>({})
const maxFiles = ref(20)

// ============================================================
// 文件列表
// ============================================================
const imageDataFiles = ref<FileItem[]>([])
const imageReportFiles = ref<FileItem[]>([])
const imageDataUploadRef = ref<UploadInstance>()
const imageReportUploadRef = ref<UploadInstance>()

// ============================================================
// 文件变更处理（收集到队列后批量上传）
// ============================================================
const handleFileChange = (file: FileItem, files: FileItem[], type: 'imageData' | 'imageReport') => {
  const fileList = type === 'imageData' ? imageDataFiles : imageReportFiles
  const beforeUpload = type === 'imageData' ? beforeImageDataUpload : beforeImageReportUpload
  const bizType = type === 'imageData' ? '10.1' : '10.2'
  const validFiles: FileItem[] = []
  for (const f of files) {
    if (!f.raw) continue
    if (beforeUpload(f.raw) === false) continue
    validFiles.push(f)
  }
  // 保留已有的成功文件，追加新上传的文件（而不是覆盖）
  const existingSuccessful = fileList.value.filter(f => f.status === 'success' || f.response?.code === 200)
  fileList.value = [...existingSuccessful, ...validFiles]
  for (const f of validFiles) {
    uploadWithBizType({ file: f.raw, onProgress: () => { }, onSuccess: () => { }, onError: () => { } }, type, bizType)
  }
}
const uploadWithBizType = async (options: any, type: 'imageData' | 'imageReport', bizType: string) => {
  const { file, onProgress, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('files', file)

  const list = type === 'imageData' ? imageDataFiles : imageReportFiles
  const idx = list.value.findIndex(f => (f.raw as any)?.uid === file.uid || f.uid === (file as any).uid)
  if (idx !== -1) {
    list.value[idx] = { ...list.value[idx], status: 'uploading' }
  }

  try {
    uploading.value = true
    const res = await fetch(`/yi/basic/file/upload-multiple?bizType=${bizType}`, {
      method: 'POST',
      headers: { ...uploadHeaders.value },
      body: formData,
    })
    const data = await res.json()
    if (data.code === 200) {
      if (idx !== -1) {
        list.value[idx] = { ...list.value[idx], status: 'success', response: data }
      }
      onSuccess(data, file as any, [])
    } else {
      if (idx !== -1) {
        list.value[idx] = { ...list.value[idx], status: 'fail', response: data }
      }
      ElMessage.error(`${(file as any).name} 上传失败: ${data.message || '未知错误'}`)
      onError(new Error(data.message), file as any)
    }
  } catch (err: any) {
    if (idx !== -1) {
      list.value[idx] = { ...list.value[idx], status: 'fail' }
    }
    ElMessage.error(`${(file as any).name} 上传失败`)
    onError(err, file as any)
  } finally {
    uploading.value = false
  }
}

// ============================================================
// 上传状态
// ============================================================
const savingDraft = ref(false)
const submitting = ref(false)
const uploading = ref(false)

// ============================================================
// 计算属性
// ============================================================
const totalFileCount = computed(() => imageDataFiles.value.length + imageReportFiles.value.length)

const isAnyUploading = computed(() =>
  imageDataFiles.value.some(f => f.status === 'uploading') ||
  imageReportFiles.value.some(f => f.status === 'uploading')
)

watch(isAnyUploading, (val) => {
  uploading.value = val
})

// ============================================================
// 上传前校验
// ============================================================
const maxFileSize = 500 * 1024 * 1024 // 500MB

const beforeImageDataUpload = (file: UploadRawFile) => {
  const allowedExts = ['.dcm', '.DCM', '.nii', '.nii.gz', '.nrrd', '.mhd', '.raw', '.stl', '.stlb', '.obj', '.dicom', '.dicomdir', '.zip', '.rar', '.7z']
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  if (!allowedExts.includes(ext)) {
    ElMessage.warning('不支持的影像数据文件格式')
    return false
  }
  if (file.size > maxFileSize) {
    ElMessage.warning('文件大小不能超过 500MB')
    return false
  }
  return true
}

const beforeImageReportUpload = (file: UploadRawFile) => {
  const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.gif', '.bmp', '.tiff', '.tif']
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  if (!allowedExts.includes(ext)) {
    ElMessage.warning('不支持的报告文件格式')
    return false
  }
  if (file.size > maxFileSize) {
    ElMessage.warning('文件大小不能超过 500MB')
    return false
  }
  return true
}

// ============================================================
// 上传进度 / 成功 / 失败处理（保留类型签名，由 http-request 接管）
// ============================================================

// ============================================================
// 文件移除处理
// ============================================================
const handleRemoveFile = (type: 'imageData' | 'imageReport', file: FileItem) => {
  if (type === 'imageData') {
    imageDataFiles.value = imageDataFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
  } else {
    imageReportFiles.value = imageReportFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
  }
}

const handleImageDataRemove = (file: FileItem, fileList: FileItem[]) => {
  imageDataFiles.value = [...fileList]
}

const handleImageReportRemove = (file: FileItem, fileList: FileItem[]) => {
  imageReportFiles.value = [...fileList]
}

const handleExceed = () => {
  ElMessage.warning(`最多只能上传 ${maxFiles.value} 个文件`)
}

// ============================================================
// 清空文件
// ============================================================
const handleClearFiles = (type: 'imageData' | 'imageReport') => {
  if (type === 'imageData') {
    imageDataFiles.value = []
    imageDataUploadRef.value?.clearFiles()
  } else {
    imageReportFiles.value = []
    imageReportUploadRef.value?.clearFiles()
  }
}

// ============================================================
// 工具函数
// ============================================================
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// ============================================================
// 获取已上传成功的文件ID列表
// ============================================================
const getUploadedFileIds = (fileList: FileItem[]): string[] => {
  return fileList
    .filter(f => f.status === 'success' || f.response?.code === 200)
    .flatMap(f => {
      if (f.fileId) return [String(f.fileId)]
      if (Array.isArray(f.response?.data)) {
        return f.response.data.map((item: any) => String(item.id))
      }
      if (f.response?.data?.id) return [String(f.response.data.id)]
      return [String(f.uid)]
    })
}

// ============================================================
// 保存草稿
// ============================================================
const handleSaveDraft = async () => {
  try {
    savingDraft.value = true
    const data = buildDraftData()
    // 添加已上传的附件 ID
    const imageDataFileIds = getUploadedFileIds(imageDataFiles.value)
    const imageReportFileIds = getUploadedFileIds(imageReportFiles.value)
    data.imageDataFileIds = imageDataFileIds
    data.imageReportFileIds = imageReportFileIds
    // 更新草稿时传入 id
    if (props.draftId) {
      data.id = props.draftId
    }
    const id = await draftSave(data)
    ElMessage.success('草稿保存成功')
    emit('draftSaved', id)
  } catch (err: any) {
    ElMessage.error(err.message || '保存草稿失败')
  } finally {
    savingDraft.value = false
  }
}

const handleSaveDraftNoSubmit = async () => {
  await handleSaveDraft()
  emit('update:modelValue', false)
}

// ============================================================
// 构建草稿数据
// ============================================================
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

// ============================================================
// 提交订单
// ============================================================
const handleSubmit = async () => {
  if (totalFileCount.value === 0) {
    ElMessage.warning('请至少上传一个文件')
    return
  }

  const hasUploadedFiles = imageDataFiles.value.some(f => f.status === 'success' || f.response?.code === 200) ||
    imageReportFiles.value.some(f => f.status === 'success' || f.response?.code === 200)

  if (!hasUploadedFiles) {
    ElMessage.warning('请等待文件上传完成后再提交')
    return
  }

  try {
    submitting.value = true

    const imageDataFileIds = getUploadedFileIds(imageDataFiles.value)
    const imageReportFileIds = getUploadedFileIds(imageReportFiles.value)

    // 修改模式：只传文件ID
    if (props.modifyApplyId) {
      await modifyExecute(props.modifyApplyId, {
        imageDataFileIds,
        imageReportFileIds,
      })
      ElMessage.success('文件上传成功')
      emit('success', 0)
    } else {
      // 创建模式：走完整订单创建流程
      const baseData = buildDraftData()
      const orderData: CreateOrderDTO = {
        ...baseData,
        imageDataFileIds,
        imageReportFileIds,
        items: (baseData.items ?? []).filter((item): item is CreateOrderItemDTO =>
          item.bodyPartId != null && item.projectId != null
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

// ============================================================
// 关闭弹窗
// ============================================================
const handleClose = () => {
  emit('update:modelValue', false)
}

// ============================================================
// 重置文件列表
// ============================================================
const resetFileLists = () => {
  imageDataFiles.value = []
  imageReportFiles.value = []
}

// ============================================================
// 监听弹窗打开
// ============================================================
watch(visible, async (val) => {
  if (val) {
    resetFileLists()
    // 修改模式：回显已有文件
    if (props.modifyApplyId && props.orderId) {
      try {
        const detail = await orderDetail(props.orderId)
        imageDataFiles.value = (detail.imageDataFiles || []).map(mapImageFileToFileItem)
        imageReportFiles.value = (detail.imageReportFiles || []).map(mapImageFileToFileItem)
      } catch {
        // 忽略加载失败
      }
    }
  }
})

// 将接口返回的 ImageFileVO 映射为 FileItem（已有文件，标记为 success）
const mapImageFileToFileItem = (f: ImageFileVO): FileItem => ({
  uid: Number(f.fileId),
  fileId: f.fileId,
  fileName: f.fileName,
  name: f.fileName,
  status: 'success' as const,
  fileSizeText: f.fileSizeText,
  size: f.fileSize,
  response: { code: 200 },
})

// ============================================================
// 暴露方法
// ============================================================
defineExpose({
  getImageDataFileIds: () => getUploadedFileIds(imageDataFiles.value),
  getImageReportFileIds: () => getUploadedFileIds(imageReportFiles.value),
})
</script>

<style scoped lang="scss">
@use 'sass:math';

.fud-root {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  color: #1e293b;
  padding: 8px 4px;
  position: relative;
}
.fud-upload-overlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 12px;
}

.fud-upload-overlay__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 32px 40px;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 8px 32px rgba(129, 140, 248, 0.2);
  border: 1px solid #e0e7ff;
}

.fud-upload-overlay__icon {
  color: #818cf8;
  animation: spin 1s linear infinite;
}

.fud-upload-overlay__text {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
}

.fud-section {
  padding: 16px 4px;
  border-bottom: 1px dashed #e2e8f0;
  animation: fudSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;

  &:last-of-type {
    border-bottom: none;
  }

  &:nth-child(1) { animation-delay: 0.05s; }
  &:nth-child(2) { animation-delay: 0.15s; }
}

.fud-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.fud-section-num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  color: #818cf8;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.fud-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.fud-section-desc {
  font-size: 11px;
  color: #94a3b8;
  flex-shrink: 0;
}

.fud-section-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: #818cf8;
  color: #fff;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.fud-section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
}

.fud-upload-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fud-upload-dragger {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.fud-upload-icon {
  font-size: 28px;
  color: #818cf8;
  flex-shrink: 0;
}

.fud-upload-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fud-upload-main {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.fud-upload-sub {
  font-size: 11px;
  color: #94a3b8;
}

.fud-file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fud-file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #ffffff;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  transition: all 0.2s ease;

  &:hover {
    border-color: #818cf8;
    box-shadow: 0 2px 8px rgba(99, 102, 241, 0.1);
  }
}

.fud-file-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  border-radius: 6px;
  color: #818cf8;
  flex-shrink: 0;
}

.fud-file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.fud-file-name {
  font-size: 12.5px;
  font-weight: 500;
  color: #1e293b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fud-file-size {
  font-size: 11px;
  color: #94a3b8;
}

.fud-file-status {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

// .fud-file-delete {
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   width: 22px;
//   height: 22px;
//   border-radius: 50%;
//   color: #c0c7d4;
//   cursor: pointer;
//   flex-shrink: 0;
//   transition: all 0.15s ease;
//   font-size: 14px;

//   &:hover {
//     color: #fff;
//     background: #f56c6c;
//   }
// }

.fud-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.fud-summary {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  padding: 16px 4px 4px;
  border-top: 1px solid #e2e8f0;
  margin-top: 8px;
}

.fud-summary-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.fud-summary-label {
  font-size: 11px;
  color: #94a3b8;
  text-transform: uppercase;
  font-weight: 600;
}

.fud-summary-value {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.fud-summary-value--total {
  color: #818cf8;
}

@keyframes fudSlideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.el-upload-list) {
  display: none;
}

:deep(.el-upload) {
  width: 100%;
}

:deep(.el-upload__input) {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  opacity: 0;
  pointer-events: none;
}
</style>