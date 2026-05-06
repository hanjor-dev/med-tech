<template>
  <div class="file-upload-comp">
    <!-- 未上传：显示上传按钮 -->
    <div v-if="!currentFileId" class="file-upload-empty" @click="handlePickFile">
      <el-icon class="upload-icon"><UploadFilled /></el-icon>
      <span class="upload-text">点击上传文件</span>
    </div>

    <!-- 已上传：显示文件卡片 -->
    <div v-else class="file-uploaded-card">
      <div class="file-info">
        <el-icon class="file-icon"><Document /></el-icon>
        <div class="file-meta">
          <span class="file-name" :title="currentFileName || '资质文件'">
            {{ currentFileName || '资质文件' }}
          </span>
          <span class="file-size" v-if="currentFileSizeText">{{ currentFileSizeText }}</span>
        </div>
      </div>
      <div class="file-actions">
        <el-tooltip content="预览" placement="top">
          <el-icon class="action-icon" @click="handlePreview"><View /></el-icon>
        </el-tooltip>
        <el-tooltip content="下载" placement="top">
          <el-icon class="action-icon" @click="handleDownload"><Download /></el-icon>
        </el-tooltip>
        <el-tooltip content="删除" placement="top">
          <el-icon class="action-icon delete" @click="handleDelete"><Delete /></el-icon>
        </el-tooltip>
      </div>
    </div>

    <!-- 隐藏的文件 input -->
    <input
      ref="inputRef"
      type="file"
      class="hidden-input"
      :accept="accept"
      @change="handleFileChange"
    />

    <!-- 上传进度遮罩 -->
    <div v-if="uploading" class="upload-overlay">
      <el-icon class="spin-icon"><Loading /></el-icon>
      <span>上传中...</span>
    </div>

    <!-- 预览弹窗 -->
    <el-dialog v-model="previewVisible" title="文件预览" width="800px" destroy-on-close>
      <div class="preview-content">
        <img v-if="isImage" :src="previewUrl" class="preview-image" />
        <div v-else class="preview-other">
          <el-icon size="64" color="#c0c4cc"><Document /></el-icon>
          <p>此文件不支持在线预览，请下载后查看</p>
          <el-button type="primary" @click="handleDownload">下载文件</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Document, View, Download, Delete, Loading } from '@element-plus/icons-vue'
import { fileUpload, fileDelete, fileDetail, fileDownload } from '@/api/file'

// ── Props & Emits ──
interface Props {
  modelValue: string        // 文件ID（v-model）
  bizType: string            // 业务类型，如 10.3
  accept?: string            // 接受的文件类型，如 .pdf,.jpg
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx',
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
  (e: 'success', fileId: string, file: any): void
  (e: 'remove'): void
}>()

// ── State ──
const inputRef = ref<HTMLInputElement>()
const uploading = ref(false)
const currentFileName = ref('')
const currentFileSizeText = ref('')
const previewVisible = ref(false)
const previewUrl = ref('')

// 同步外部 v-model
const currentFileId = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const isImage = computed(() => {
  const ext = currentFileName.value?.split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext || '')
})

// 外部传入 fileId 时，加载文件详情回显
watch(
  () => props.modelValue,
  async (val) => {
    if (val) {
      try {
        const res = await fileDetail(val)
        currentFileName.value = res.fileName || ''
        currentFileSizeText.value = res.fileSizeText || ''
      } catch {
        // ignore
      }
    } else {
      currentFileName.value = ''
      currentFileSizeText.value = ''
    }
  },
  { immediate: true },
)

// ── Actions ──
const handlePickFile = () => {
  if (props.disabled || uploading.value) return
  inputRef.value?.click()
}

const handleFileChange = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  uploading.value = true
  try {
    const res = await fileUpload({ file, bizType: props.bizType })
    currentFileId.value = res.id
    currentFileName.value = res.fileName || file.name
    currentFileSizeText.value = res.fileSizeText || ''
    emit('success', res.id, res)
    ElMessage.success('上传成功')
  } catch {
    ElMessage.error('上传失败，请重试')
  } finally {
    uploading.value = false
    // 清空 input，允许重复选择同一文件
    inputRef.value && (inputRef.value.value = '')
  }
}

const handlePreview = () => {
  if (!currentFileId.value) return
  previewUrl.value = `/api/files/public/${currentFileId.value}.${currentFileName.value?.split('.').pop()}`
  previewVisible.value = true
}

const handleDownload = async () => {
  if (!currentFileId.value) return
  try {
    const res = await fileDownload(currentFileId.value)
    const blob = res as Blob
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = currentFileName.value
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    ElMessage.error('下载失败')
  }
}

const handleDelete = async () => {
  if (!currentFileId.value) return
  try {
    await fileDelete(currentFileId.value)
  } catch {
    // 忽略删除失败，继续清空本地状态
  }
  currentFileId.value = ''
  currentFileName.value = ''
  currentFileSizeText.value = ''
  emit('remove')
}
</script>

<style scoped>
.file-upload-comp {
  position: relative;
  width: 100%;
}

.hidden-input {
  display: none;
}

/* ── Empty State ── */
.file-upload-empty {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  color: #909399;
  transition: all 0.2s;
  background: #fafafa;
}

.file-upload-empty:hover {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}

.upload-icon {
  font-size: 16px;
}

.upload-text {
  font-size: 13px;
}

/* ── Uploaded Card ── */
.file-uploaded-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #f5f7fa;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.file-icon {
  font-size: 18px;
  color: #409eff;
  flex-shrink: 0;
}

.file-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.file-name {
  font-size: 13px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 240px;
}

.file-size {
  font-size: 11px;
  color: #909399;
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.action-icon {
  font-size: 14px;
  color: #909399;
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  transition: all 0.15s;
}

.action-icon:hover {
  color: #409eff;
  background: #ecf5ff;
}

.action-icon.delete:hover {
  color: #f56c6c;
  background: #fef0f0;
}

/* ── Overlay ── */
.upload-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 6px;
  font-size: 13px;
  color: #409eff;
}

.spin-icon {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ── Preview ── */
.preview-content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.preview-image {
  max-width: 100%;
  max-height: 600px;
  object-fit: contain;
}

.preview-other {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #909399;
  text-align: center;
}
</style>
