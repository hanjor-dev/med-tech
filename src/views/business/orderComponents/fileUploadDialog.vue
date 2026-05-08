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
    <div v-if="uploading" class="dfud-upload-overlay">
      <div class="dfud-upload-overlay__content">
        <div class="dfud-upload-overlay__spinner"></div>
        <span class="dfud-upload-overlay__text">文件上传中，请勿关闭弹窗...</span>
      </div>
    </div>
    <div class="dfud-body">
      <!-- 左侧信息面板 -->
      <div class="dfud-info-panel">
        <div class="dfud-info-panel__section">
          <div class="dfud-info-panel__eyebrow">Order Detail</div>
          <div class="dfud-info-panel__title">订单信息</div>
          <div class="dfud-info-panel__sub">支持影像数据和影像报告两类文件上传</div>
        </div>
        <div class="dfud-info-panel__bar">
          <div class="dfud-order-field">
            <span class="dfud-order-field__label">数据包</span>
            <div class="dfud-order-tags">
              <span class="dfud-order-tag dfud-order-tag--amber" v-if="imageDataFiles.length > 0">
                {{ imageDataFiles.length }} 个文件
              </span>
              <span class="dfud-order-tag dfud-order-tag--gray" v-else>暂无数据</span>
            </div>
          </div>
          <div class="dfud-order-field">
            <span class="dfud-order-field__label">文件状态</span>
            <div class="dfud-order-tags">
              <span class="dfud-order-tag dfud-order-tag--teal" v-if="allFilesUploaded && totalFileCount > 0">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
                  style="margin-right:2px">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                全部上传成功
              </span>
              <span class="dfud-order-tag dfud-order-tag--amber" v-else-if="totalFileCount > 0">
                上传中
              </span>
              <span class="dfud-order-tag dfud-order-tag--gray" v-else>
                等待上传
              </span>
            </div>
          </div>
        </div>

        <!-- 统计面板 -->
        <div class="dfud-stats-panel">
          <div class="dfud-stats-panel__header">
            <span class="dfud-stats-panel__title">上传进度</span>
            <span class="dfud-stats-panel__total"
              :class="{ 'dfud-stats-panel__total--done': allFilesUploaded && totalFileCount > 0 }">
              {{ totalFileCount }} 个文件
            </span>
          </div>

          <div class="dfud-stats-grid">
            <!-- 影像数据文件 -->
            <div class="dfud-stat-card"
              :class="{ 'dfud-stat-card--active': imageDataFiles.length > 0, 'dfud-stat-card--done': imageDataFiles.length > 0 && imageDataFiles.every(f => f.status === 'success' || f.response?.code === 200) }">
              <div class="dfud-stat-card__top">
                <div class="dfud-stat-card__icon dfud-stat-card__icon--pkg">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <span class="dfud-stat-card__count">{{ imageDataFiles.length }}</span>
              </div>
              <span class="dfud-stat-card__name">影像数据文件</span>
              <div class="dfud-stat-card__bar">
                <div class="dfud-stat-card__bar-fill dfud-stat-card__bar-fill--pkg"
                  :style="{ width: imageDataFiles.length > 0 ? '100%' : '0%' }"></div>
              </div>
            </div>

            <!-- 影像报告文件 -->
            <div class="dfud-stat-card"
              :class="{ 'dfud-stat-card--active': imageReportFiles.length > 0, 'dfud-stat-card--done': imageReportFiles.length > 0 && imageReportFiles.every(f => f.status === 'success' || f.response?.code === 200) }">
              <div class="dfud-stat-card__top">
                <div class="dfud-stat-card__icon dfud-stat-card__icon--report">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <span class="dfud-stat-card__count">{{ imageReportFiles.length }}</span>
              </div>
              <span class="dfud-stat-card__name">影像报告文件</span>
              <div class="dfud-stat-card__bar">
                <div class="dfud-stat-card__bar-fill dfud-stat-card__bar-fill--report"
                  :style="{ width: imageReportFiles.length > 0 ? '100%' : '0%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧上传面板 -->
      <div class="dfud-upload-panel">
        <!-- 影像数据文件区域 -->
        <div class="dfud-upload-section">
        <div class="dfud-upload-section__header">
          <div class="dfud-upload-section__title">
            <span class="dfud-upload-section__num">01</span>
            <span class="dfud-upload-section__name">影像数据文件</span>
          </div>
          <div class="dfud-upload-section__meta">
            <span class="dfud-upload-section__badge dfud-upload-section__badge--required">必填</span>
            <span class="dfud-upload-section__badge dfud-upload-section__badge--count">{{ imageDataFiles.length }}</span>
            <el-button link type="primary" size="small" @click="handleClearFiles('imageData')"
              v-if="imageDataFiles.length > 0" class="dfud-clear-btn">清空</el-button>
          </div>
        </div>
        <div class="dfud-upload-section__content">
          <el-upload
            ref="imageDataUploadRef"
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
            class="dfud-upload-dragger-wrap"
          >
            <div class="dfud-drop-zone">
              <div class="dfud-drop-zone__icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div class="dfud-drop-zone__text">
                <span class="dfud-drop-zone__main">点击或拖拽上传影像数据</span>
                <span class="dfud-drop-zone__sub">CT/MRI等医学影像文件</span>
              </div>
              <div class="dfud-drop-zone__formats">
                <span class="dfud-drop-zone__format">TAR</span>
                <span class="dfud-drop-zone__format">ZIP</span>
                <span class="dfud-drop-zone__format">RAR</span>
                <span class="dfud-drop-zone__format">7Z</span>
              </div>
            </div>
          </el-upload>
          <div class="dfud-file-list" v-if="imageDataFiles.length > 0">
            <div v-for="file in imageDataFiles" :key="file.uid || file.fileId"
              class="dfud-file-card dfud-file-card--pkg">
              <div class="dfud-file-card__icon-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div class="dfud-file-card__info">
                <span class="dfud-file-card__name">{{ file.name || file.fileName }}</span>
                <div class="dfud-file-card__meta">
                  <span class="dfud-file-card__size" v-if="file.size !== undefined">{{ formatFileSize(file.size) }}</span>
                  <span class="dfud-file-card__size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
                </div>
              </div>
              <div class="dfud-file-card__status" v-if="file.status === 'uploading'">
                <div class="dfud-spinner"></div>
              </div>
              <div class="dfud-file-card__status dfud-file-card__status--done"
                v-else-if="file.status === 'success' || file.response?.code === 200">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <div class="dfud-file-card__status dfud-file-card__status--fail"
                v-else-if="file.status === 'fail' || file.response?.code !== 200">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>
              <button class="dfud-file-card__action" @click="handleRemoveFile('imageData', file)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 影像报告文件区域 -->
      <div class="dfud-upload-section">
        <div class="dfud-upload-section__header">
          <div class="dfud-upload-section__title">
            <span class="dfud-upload-section__num">02</span>
            <span class="dfud-upload-section__name">影像报告文件</span>
          </div>
          <div class="dfud-upload-section__meta">
            <span class="dfud-upload-section__badge dfud-upload-section__badge--optional">选填</span>
            <span class="dfud-upload-section__badge dfud-upload-section__badge--count">{{ imageReportFiles.length }}</span>
            <el-button link type="primary" size="small" @click="handleClearFiles('imageReport')"
              v-if="imageReportFiles.length > 0" class="dfud-clear-btn">清空</el-button>
          </div>
        </div>
        <div class="dfud-upload-section__content">
          <el-upload
            ref="imageReportUploadRef"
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
            class="dfud-upload-dragger-wrap"
          >
            <div class="dfud-drop-zone">
              <div class="dfud-drop-zone__icon dfud-drop-zone__icon--amber">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div class="dfud-drop-zone__text">
                <span class="dfud-drop-zone__main">点击或拖拽上传报告文件</span>
                <span class="dfud-drop-zone__sub">诊断报告、检查单等</span>
              </div>
              <div class="dfud-drop-zone__formats">
                <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">PDF</span>
                <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">JPG</span>
                <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">PNG</span>
                <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">DOC</span>
                <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">XLS</span>
              </div>
            </div>
          </el-upload>
          <div class="dfud-file-list" v-if="imageReportFiles.length > 0">
            <div v-for="file in imageReportFiles" :key="file.uid || file.fileId"
              class="dfud-file-card dfud-file-card--report">
              <div class="dfud-file-card__icon-wrap dfud-file-card__icon-wrap--amber">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div class="dfud-file-card__info">
                <span class="dfud-file-card__name">{{ file.name || file.fileName }}</span>
                <div class="dfud-file-card__meta">
                  <span class="dfud-file-card__size" v-if="file.size !== undefined">{{ formatFileSize(file.size) }}</span>
                  <span class="dfud-file-card__size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
                </div>
              </div>
              <div class="dfud-file-card__status" v-if="file.status === 'uploading'">
                <div class="dfud-spinner"></div>
              </div>
              <div class="dfud-file-card__status dfud-file-card__status--done"
                v-else-if="file.status === 'success' || file.response?.code === 200">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <div class="dfud-file-card__status dfud-file-card__status--fail"
                v-else-if="file.status === 'fail' || file.response?.code !== 200">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>
              <button class="dfud-file-card__action" @click="handleRemoveFile('imageReport', file)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 说明提示 -->
      <div class="dfud-tips-bar">
        <svg class="dfud-tips-bar__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>影像数据文件为必填项，报告文件为选填项，请耐心等待所有文件上传完成后再提交</span>
      </div>
      </div>
    </div>

    <template #footer-btn>
      <el-button class="btn btn-ghost" @click="handleClose">取消</el-button>
      <el-button class="btn btn-ghost" @click="handleSaveDraftNoSubmit" :loading="savingDraft">
        保存为草稿
      </el-button>
      <el-button class="btn btn-ghost" @click="handlePrev">上一步</el-button>
      <el-button class="btn btn-primary" @click="handleSubmit" :loading="submitting"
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
  (e: 'prev', payload: { formData: DraftDTO | null; draftId: number | null }): void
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
const width = '960px'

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

const allFilesUploaded = computed(() => {
  if (totalFileCount.value === 0) return false
  return imageDataFiles.value.every(f => f.status === 'success' || f.response?.code === 200) &&
    imageReportFiles.value.every(f => f.status === 'success' || f.response?.code === 200)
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

const handlePrev = () => {
  emit('prev', {
    formData: props.orderFormData ?? null,
    draftId: props.draftId ?? null,
  })
  visible.value = false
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

// ─── Loading Overlay ──────────────────────────────────────
.dfud-upload-overlay {
  position: absolute;
  inset: 0;
  background: rgba(238, 243, 249, 0.88);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 12px;
}

.dfud-upload-overlay__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 32px 40px;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 8px 32px rgba(30, 111, 217, 0.15);
  border: 1px solid #d0dfe9;
}

.dfud-upload-overlay__spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #dbeeff;
  border-top-color: #1e6fd9;
  border-radius: 50%;
  animation: dfud-spin 0.9s linear infinite;
}

.dfud-upload-overlay__text {
  font-size: 13px;
  font-weight: 600;
  color: #4a6a8a;
}

// ─── Body ─────────────────────────────────────────────────
.dfud-body {
  display: flex;
  flex: 1;
  overflow: hidden;
  max-height: 600px;
}

// ─── Info Panel (Left) ────────────────────────────────────
.dfud-info-panel {
  width: 260px;
  flex-shrink: 0;
  background: #f4f8fd;
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
}

.dfud-info-panel__section {
  padding: 16px 18px 14px;
  border-bottom: 1px solid #d0dfe9;
}

.dfud-info-panel__eyebrow {
  font-size: 10px;
  font-weight: 700;
  color: #1e6fd9;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.dfud-info-panel__eyebrow::before {
  content: '';
  width: 10px;
  height: 2px;
  background: #1e6fd9;
  border-radius: 1px;
}

.dfud-info-panel__title {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
  letter-spacing: -0.3px;
  line-height: 1.3;
}

.dfud-info-panel__sub {
  font-size: 12px;
  color: #4a6a8a;
  line-height: 1.5;
}

.dfud-info-panel__bar {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dfud-order-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dfud-order-field__label {
  font-size: 10px;
  font-weight: 600;
  color: #7a9ab8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dfud-order-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
}

.dfud-order-tag {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
}

.dfud-order-tag--teal {
  background: #e0f5f3;
  color: #0f766e;
}

.dfud-order-tag--amber {
  background: #dbeeff;
  color: #1557b0;
}

.dfud-order-tag--gray {
  background: #d0dfe9;
  color: #4a6a8a;
  border: 1px solid #d0dfe9;
}

// ─── Stats Panel ────────────────────────────────────────────
.dfud-stats-panel {
  padding: 14px 18px;
  border-top: 1px solid #d0dfe9;
  flex: 1;
}

.dfud-stats-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.dfud-stats-panel__title {
  font-size: 10px;
  font-weight: 700;
  color: #7a9ab8;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.dfud-stats-panel__total {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #7a9ab8;
  background: #d0dfe9;
  padding: 1px 7px;
  border-radius: 9999px;
  transition: all 0.3s ease;

  &--done {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stats-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dfud-stat-card {
  background: #ffffff;
  border: 1.5px solid #d0dfe9;
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: #d0dfe9;
    border-radius: 0 2px 2px 0;
    transition: background 0.25s ease;
  }

  &--active {
    border-color: #aec5db;
    background: #f8faff;

    &::before {
      background: #1e6fd9;
    }
  }

  &--done {
    border-color: #a3d9a5;
    background: #f0faf2;

    &::before {
      background: #059669;
    }
  }
}

.dfud-stat-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dfud-stat-card__icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #d0dfe9;
  color: #4a6a8a;
  transition: all 0.2s ease;
}

.dfud-stat-card__icon--pkg {
  .dfud-stat-card--active & {
    background: #dbeeff;
    color: #1557b0;
  }
  .dfud-stat-card--done & {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stat-card__icon--report {
  .dfud-stat-card--active & {
    background: #fef3c7;
    color: #b45309;
  }
  .dfud-stat-card--done & {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stat-card__count {
  font-family: 'DM Mono', monospace;
  font-size: 16px;
  font-weight: 700;
  color: #d0dfe9;
  line-height: 1;
  transition: color 0.25s ease;

  .dfud-stat-card--active & {
    color: #1e6fd9;
  }
  .dfud-stat-card--done & {
    color: #059669;
  }
}

.dfud-stat-card__name {
  font-size: 11px;
  color: #4a6a8a;
  font-weight: 500;
  margin-top: -2px;
}

.dfud-stat-card__bar {
  height: 3px;
  background: #e8eef5;
  border-radius: 9999px;
  overflow: hidden;
}

.dfud-stat-card__bar-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  width: 0;

  &--pkg {
    background: linear-gradient(90deg, #1e6fd9, #3b8af5);
    .dfud-stat-card--done & {
      background: linear-gradient(90deg, #059669, #10b981);
    }
  }

  &--report {
    background: linear-gradient(90deg, #d97706, #f59e0b);
    .dfud-stat-card--done & {
      background: linear-gradient(90deg, #059669, #10b981);
    }
  }
}

// ─── Upload Panel (Right) ────────────────────────────────
.dfud-upload-panel {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 600px;
}

// ─── Upload Section ────────────────────────────────────────
.dfud-upload-section {
  animation: dfud-slide-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;

  &:nth-child(1) { animation-delay: 0.05s; }
  &:nth-child(2) { animation-delay: 0.12s; }
}

@keyframes dfud-slide-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dfud-upload-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.dfud-upload-section__title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dfud-upload-section__num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #1557b0;
  background: #dbeeff;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.dfud-upload-section__name {
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 0.3px;
  text-transform: uppercase;
}

.dfud-upload-section__meta {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dfud-upload-section__badge {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
}

.dfud-upload-section__badge--required {
  background: #fee2e2;
  color: #dc2626;
}

.dfud-upload-section__badge--optional {
  background: #d0dfe9;
  color: #4a6a8a;
  border: 1px solid #d0dfe9;
}

.dfud-upload-section__badge--count {
  background: #dbeeff;
  color: #1557b0;
  font-family: 'DM Mono', monospace;
}

.dfud-clear-btn {
  font-size: 12px !important;
  font-weight: 500 !important;
  padding: 2px 6px !important;
  color: #78716c !important;
  transition: color 0.15s;

  &:hover {
    color: #dc2626 !important;
  }
}

.dfud-upload-section__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

// ─── Drop Zone ────────────────────────────────────────────
.dfud-upload-dragger-wrap {
  width: 100%;
}

.dfud-drop-zone {
  border: 2px dashed #aec5db;
  border-radius: 12px;
  background: #f4f8fd;
  padding: 28px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;
}

.dfud-drop-zone:hover {
  border-color: #1e6fd9;
  background: #f4f8fd;
  box-shadow: 0 0 0 4px rgba(30, 111, 217, 0.06), 0 2px 8px rgba(28, 25, 23, 0.06);
  transform: translateY(-1px);
}

.dfud-drop-zone__icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: linear-gradient(135deg, #dbeeff, #f0f8ff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1e6fd9;
  flex-shrink: 0;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.dfud-drop-zone:hover .dfud-drop-zone__icon {
  background: linear-gradient(135deg, #1e6fd9, #1557b0);
  color: white;
  transform: scale(1.08) translateY(-2px);
  box-shadow: 0 4px 16px rgba(30, 111, 217, 0.3);
}

.dfud-drop-zone__icon--amber {
  background: linear-gradient(135deg, #fef3c7, #fffbeb);
  color: #d97706;
}

.dfud-drop-zone:hover .dfud-drop-zone__icon--amber {
  background: linear-gradient(135deg, #d97706, #b45309);
  color: white;
  box-shadow: 0 4px 16px rgba(217, 119, 6, 0.3);
}

.dfud-drop-zone__text {
  text-align: center;
}

.dfud-drop-zone__main {
  font-size: 13.5px;
  font-weight: 600;
  color: #1e3a5f;
  margin-bottom: 3px;
  display: block;
}

.dfud-drop-zone__sub {
  font-size: 11.5px;
  color: #7a9ab8;
  display: block;
}

.dfud-drop-zone__formats {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  justify-content: center;
}

.dfud-drop-zone__format {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #1557b0;
  background: #f0f8ff;
  padding: 1px 5px;
  border-radius: 3px;
  border: 1px solid rgba(30, 111, 217, 0.2);
}

.dfud-drop-zone__format--amber {
  color: #d97706;
  background: #fef3c7;
}

// ─── File List ────────────────────────────────────────────
.dfud-file-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dfud-file-card {
  background: #ffffff;
  border: 1.5px solid #d0dfe9;
  border-radius: 10px;
  padding: 11px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s ease;
  animation: file-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: #1e6fd9;
    box-shadow: 0 2px 8px rgba(30, 111, 217, 0.08);
    transform: translateX(2px);
  }
}

.dfud-file-card--pkg {
  border-left: 3px solid #1e6fd9;

  .dfud-file-card__icon-wrap {
    background: linear-gradient(135deg, #dbeeff, #f0f8ff);
    color: #1e6fd9;
  }
}

.dfud-file-card--report {
  border-left: 3px solid #d97706;

  &:hover {
    border-color: #d97706;
    box-shadow: 0 2px 8px rgba(217, 119, 6, 0.1);
  }

  .dfud-file-card__icon-wrap {
    background: linear-gradient(135deg, #fef3c7, #fffbeb);
    color: #d97706;
  }
}

@keyframes file-in {
  from {
    opacity: 0;
    transform: translateX(-12px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.dfud-file-card__icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dfud-file-card__icon-wrap--amber {
  background: linear-gradient(135deg, #fef3c7, #fffbeb);
  color: #d97706;
}

.dfud-file-card__info {
  flex: 1;
  min-width: 0;
}

.dfud-file-card__name {
  font-size: 12.5px;
  font-weight: 600;
  color: #1e3a5f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 3px;
  display: block;
}

.dfud-file-card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dfud-file-card__size {
  font-family: 'DM Mono', monospace;
  font-size: 10.5px;
  color: #7a9ab8;
}

.dfud-file-card__progress {
  margin-top: 5px;
}

.dfud-file-card__progress-bar {
  height: 3px;
  background: #d0dfe9;
  border-radius: 9999px;
  overflow: hidden;
}

.dfud-file-card__progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b8af5, #1e6fd9);
  border-radius: 9999px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.dfud-file-card__status {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.dfud-file-card__status--done {
  color: #0d9488;
}

.dfud-file-card__status--fail {
  color: #dc2626;
}

.dfud-file-card__action {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #7a9ab8;
  transition: all 0.15s;
  flex-shrink: 0;

  &:hover {
    background: #fee2e2;
    color: #dc2626;
  }
}

.dfud-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid #dbeeff;
  border-top-color: #1e6fd9;
  border-radius: 50%;
  animation: dfud-spin 0.8s linear infinite;
}

@keyframes dfud-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

// ─── Tips Bar ─────────────────────────────────────────────
.dfud-tips-bar {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  background: #f0f8ff;
  border: 1px solid rgba(30, 111, 217, 0.25);
  border-radius: 8px;
}

.dfud-tips-bar__icon {
  color: #0d9488;
  flex-shrink: 0;
  margin-top: 1px;
}

.dfud-tips-bar span {
  font-size: 12px;
  color: #1557b0;
  line-height: 1.5;
}

// Element Plus overrides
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

:deep(.el-upload-list) {
  display: none;
}
</style>
<style lang="scss">
.el-upload-dragger {
  border: 0 !important;
  padding: 0 !important;
}
</style>