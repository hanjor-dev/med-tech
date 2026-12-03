<template>
  <dialog-modal v-model="visible" title="在线预览" width="1000px" :show-footer="false" @modal-close="visible = false">
    <div class="xlsx-preview">
      <div class="xlsx-preview__loading" v-if="loading">
        <div class="xlsx-preview__spinner"></div>
        <span>正在加载文件…</span>
      </div>
      <div class="xlsx-preview__error" v-else-if="loadError">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span class="xlsx-preview__error-title">文件加载失败</span>
        <span class="xlsx-preview__error-msg">{{ loadError }}</span>
      </div>
      <template v-else-if="fileBlob">
        <div class="xlsx-preview__toolbar">
          <div class="xlsx-preview__toolbar-info">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
            </svg>
            <span>{{ file?.fileName || '文件预览' }}</span>
          </div>
        </div>
        <vue-office-excel v-if="previewType === 'workbook'" :src="fileBlob" :key="fileBlobUrl" class="xlsx-preview__viewer" />
        <iframe v-else-if="previewType === 'application/pdf'" :src="fileBlobUrl" title="PDF 文书预览" class="document-preview" />
        <img v-else-if="previewType.startsWith('image/')" :src="fileBlobUrl" :alt="file?.fileName" class="document-image" />
        <p v-else>此格式暂不支持在线预览，请下载后查看。</p>
      </template>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import VueOfficeExcel from '@vue-office/excel'
import '@vue-office/excel/lib/index.css'
import dialogModal from '@/components/dialogModal.vue'
import type { FileInfo } from '@/api/production'
import { Session } from '@/utils/storage'

const props = defineProps<{
  modelValue: boolean
  file: FileInfo | null
}>()

const emit = defineEmits<{ (e: 'update:modelValue', val: boolean): void }>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const loading = ref(false)
const loadError = ref('')
const fileBlob = ref<Blob | null>(null)
const fileBlobUrl = ref('')

const previewType = ref('')
const mimeTypes: Record<string, string> = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  xlsx: 'workbook',
}
function getPreviewType(file: FileInfo, responseType: string) {
  const extension = file.fileExt || file.fileName?.match(/\.([^.]+)$/)?.[1]
    || file.fileUrl.split(/[?#]/)[0]?.match(/\.([^./]+)$/)?.[1]
  if (extension && mimeTypes[extension.toLowerCase()]) return mimeTypes[extension.toLowerCase()]!
  for (const type of [file.fileType, responseType]) {
    const mime = type?.split(';')[0]?.trim().toLowerCase()
    if (mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') return 'workbook'
    if (mime && Object.values(mimeTypes).includes(mime)) return mime
  }
  return ''
}

watch(() => [props.modelValue, props.file] as const, async ([open, file], _, onCleanup) => {
  fileBlob.value = null
  fileBlobUrl.value = ''
  loadError.value = ''
  if (!open || !file?.fileUrl) return
  const controller = new AbortController()
  let objectUrl = ''
  onCleanup(() => {
    controller.abort()
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  })
  loading.value = true
  try {
    const raw = file.fileUrl
    const direct = /^(?:https?:\/\/|\/(?:static|public|api|yi)\/)/i.test(raw)
    const url = new URL(direct ? raw : '/yi/' + raw.replace(/^\/+/, ''), window.location.origin)
    if (!direct) url.searchParams.set('satoken', Session.get('token') || '')
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const blob = await response.blob()
    if (controller.signal.aborted) return
    previewType.value = getPreviewType(file, blob.type)
    fileBlob.value = blob
    const type = previewType.value
    objectUrl = URL.createObjectURL(type && type !== 'workbook' ? blob.slice(0, blob.size, type) : blob)
    fileBlobUrl.value = objectUrl
  } catch (err) {
    if (!controller.signal.aborted) loadError.value = err instanceof Error ? err.message : '无法加载文件'
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
}, { immediate: true })
</script>

<style lang="scss" scoped>
.document-preview { width: 100%; height: 65vh; border: 0; }
.document-image { display: block; max-width: 100%; max-height: 65vh; margin: auto; }
.xlsx-preview {
  padding: 20px;
}
.xlsx-preview__loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 280px;
  color: #7a9ab8;
  font-size: 13px;
}
.xlsx-preview__spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #dbeeff;
  border-top-color: #1e6fd9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
.xlsx-preview__error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 260px;
  text-align: center;
  &-title { font-size: 14px; font-weight: 600; color: #dc2626; }
  &-msg { font-size: 12px; color: #7a9ab8; }
}
.xlsx-preview__toolbar {
  display: flex;
  align-items: center;
  padding: 0 0 10px;
  border-bottom: 1.5px solid #d0dfe9;
  margin-bottom: 10px;
  &-info {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #4a6a8a;
  }
}
.xlsx-preview__viewer {
  width: 100%;
  height: 480px;
  overflow: auto;
  :deep(.vue-office-excel) { height: 100%; }
}
</style>
