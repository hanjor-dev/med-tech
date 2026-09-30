<template>
  <el-dialog
    v-model="dialogVisible"
    class="announcement-dialog"
    width="680px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    append-to-body
  >
    <template #header>
      <div class="announcement-header">
        <span class="announcement-kicker">SYSTEM NOTICE</span>
        <h2>{{ current?.title }}</h2>
        <span class="announcement-time">{{ formatTime(current?.publishedAt) }}</span>
      </div>
    </template>

    <div v-if="current" class="announcement-body">
      <div class="announcement-content" v-html="safeContent" />
      <div v-if="current.attachments?.length" class="announcement-attachments">
        <div class="attachment-heading">相关附件</div>
        <a
          v-for="attachment in current.attachments"
          :key="attachment.id || attachment.fileUrl"
          :href="attachment.fileUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="attachment-item"
        >
          <el-icon><Paperclip /></el-icon>
          <span>{{ attachment.fileName }}</span>
        </a>
      </div>
    </div>

    <template #footer>
      <div class="announcement-footer">
        <span>请确认已阅读本公告内容</span>
        <el-button type="primary" size="large" @click="handleAcknowledge">我已知晓</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import { Paperclip } from '@element-plus/icons-vue'
import { storeToRefs } from 'pinia'
import { useAnnouncementStore } from '@/stores/announcement'
import { sanitizeAnnouncementHtml } from '@/utils/announcementHtml'

const store = useAnnouncementStore()
const { current, visible } = storeToRefs(store)
const dialogVisible = computed(() => visible.value)
const safeContent = computed(() => sanitizeAnnouncementHtml(current.value?.contentHtml || ''))

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : ''
}

async function handleAcknowledge() {
  try {
    await store.acknowledgeCurrent()
  } catch (error) {
    console.error('确认系统公告失败', error)
  }
}
</script>

<style scoped lang="scss">
.announcement-dialog :deep(.el-dialog) { border-radius: 18px; overflow: hidden; }
.announcement-header { padding: 6px 8px 0; border-bottom: 1px solid #edf0f5; }
.announcement-kicker { color: #5572ff; font-size: 11px; font-weight: 700; letter-spacing: .16em; }
h2 { margin: 8px 0 6px; color: #172033; font-size: 23px; line-height: 1.3; }
.announcement-time { display: block; margin-bottom: 14px; color: #8b95a7; font-size: 12px; }
.announcement-body { max-height: 52vh; overflow: auto; padding: 8px 8px 0; }
.announcement-content { color: #384257; font-size: 15px; line-height: 1.8; word-break: break-word; }
.announcement-content :deep(img) { max-width: 100%; height: auto; border-radius: 8px; }
.announcement-content :deep(a) { color: #5572ff; }
.announcement-attachments { margin-top: 20px; padding-top: 14px; border-top: 1px solid #edf0f5; }
.attachment-heading { margin-bottom: 8px; color: #172033; font-size: 13px; font-weight: 700; }
.attachment-item { display: flex; align-items: center; gap: 6px; margin: 7px 0; color: #5572ff; font-size: 13px; text-decoration: none; }
.announcement-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; color: #8b95a7; font-size: 12px; }
</style>
