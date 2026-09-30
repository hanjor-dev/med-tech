<template>
  <list-template page-class="announcement" hero-eyebrow="系统管理" hero-title="公告发布" hero-desc="发布需要强制确认的系统公告，独立于站内消息通知。">
    <template #filter-bar-custom>
      <div class="filter-bar announcement-filter">
        <el-input v-model="query.title" clearable placeholder="搜索公告标题" @keyup.enter="load" />
        <el-select v-model="query.status" clearable placeholder="全部状态" @change="load">
          <el-option label="草稿" value="DRAFT" />
          <el-option label="已发布" value="PUBLISHED" />
          <el-option label="已撤回" value="REVOKED" />
        </el-select>
        <el-button type="primary" @click="openCreate" v-permission="'notification:announcement:create'">新建公告</el-button>
      </div>
    </template>
    <div class="page-body-panel">
      <el-card shadow="never" class="list-card">
        <el-table v-loading="loading" :data="rows" stripe>
          <el-table-column prop="title" label="标题" min-width="260" show-overflow-tooltip />
          <el-table-column label="目标" width="120">
            <template #default="{ row }">{{ targetLabel(row.targetType || row.target?.targetType) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="110">
            <template #default="{ row }"><el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag></template>
          </el-table-column>
          <el-table-column prop="targetCount" label="目标人数" width="100" />
          <el-table-column label="确认率" width="100">
            <template #default="{ row }">{{ row.targetCount ? `${Math.round(row.acknowledgedCount / row.targetCount * 100)}%` : '—' }}</template>
          </el-table-column>
          <el-table-column prop="publishedAt" label="发布时间" width="180" />
          <el-table-column label="操作" width="190" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="openEdit(row)" v-permission="row.status === 'DRAFT' ? 'notification:announcement:update' : 'notification:announcement:view'">{{ row.status === 'DRAFT' ? '编辑' : '查看' }}</el-button>
              <el-button v-if="row.status !== 'DRAFT'" link type="primary" @click="openStatistics(row)" v-permission="'notification:announcement:statistics'">统计</el-button>
              <el-button v-if="row.status !== 'DRAFT'" link @click="copyDraft(row)" v-permission="'notification:announcement:create'">复制</el-button>
              <el-button v-if="row.status === 'DRAFT'" link type="success" @click="handlePublish(row)" v-permission="'notification:announcement:publish'">发布</el-button>
              <el-button v-if="row.status === 'PUBLISHED'" link type="danger" @click="handleRevoke(row)" v-permission="'notification:announcement:revoke'">撤回</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination v-model:current-page="query.pageNum" v-model:page-size="query.pageSize" class="pager" layout="total, sizes, prev, pager, next" :total="total" @change="load" />
      </el-card>
    </div>
  </list-template>

  <el-dialog v-model="editorVisible" :title="editingId ? '编辑公告' : '新建公告'" width="760px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="公告标题" required><el-input v-model="form.title" maxlength="120" show-word-limit /></el-form-item>
      <el-form-item label="推送范围" required>
        <el-radio-group v-model="form.target.targetType">
          <el-radio value="ALL">全员</el-radio><el-radio value="ROLE">按角色</el-radio><el-radio value="USER">指定账户</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="form.target.targetType === 'ROLE'" label="目标角色"><el-select v-model="form.target.roleIds" multiple filterable style="width:100%"><el-option v-for="item in roleOptions" :key="item.id" :label="item.roleName" :value="item.id" /></el-select></el-form-item>
      <el-form-item v-if="form.target.targetType === 'USER'" label="目标账户"><el-select v-model="form.target.userIds" multiple filterable remote :remote-method="searchUsers" :loading="userLoading" collapse-tags style="width:100%"><el-option v-for="item in userOptions" :key="item.id" :label="`${item.realName || item.username}（${item.username}）`" :value="item.id" /></el-select></el-form-item>
      <el-form-item label="公告内容" required>
        <div class="editor-toolbar"><el-button size="small" @click="formatText('bold')"><strong>B</strong></el-button><el-button size="small" @click="formatText('insertUnorderedList')">列表</el-button><el-button size="small" @click="formatText('createLink')">链接</el-button></div>
        <div ref="editorRef" class="rich-editor" contenteditable="true" @input="syncEditor" @paste="onPaste" />
      </el-form-item>
      <el-form-item label="附件链接">
        <div v-for="(attachment, index) in form.attachments" :key="index" class="attachment-row">
          <el-input v-model="attachment.fileName" placeholder="附件名称" />
          <el-input v-model="attachment.fileUrl" placeholder="https://..." />
          <el-button text type="danger" @click="form.attachments.splice(index, 1)">删除</el-button>
        </div>
          <el-button plain @click="form.attachments.push({ fileName: '', fileUrl: '', sort: form.attachments.length })">添加链接附件</el-button>
          <el-button plain @click="fileInput?.click()">上传文件</el-button>
          <input ref="fileInput" type="file" hidden @change="uploadAttachment" />
      </el-form-item>
      <el-alert title="公告发布后不可修改；发布后只能撤回。前端将强制用户确认。" type="warning" :closable="false" />
    </el-form>
    <template #footer><el-button @click="editorVisible = false">取消</el-button><el-button @click="previewCurrent">预览</el-button><el-button type="primary" :loading="saving" @click="saveDraft">保存草稿</el-button></template>
  </el-dialog>

  <el-dialog v-model="previewVisible" title="公告预览" width="680px"><div class="preview-content" v-html="previewHtml" /></el-dialog>

  <el-dialog v-model="statisticsVisible" title="公告确认统计" width="820px">
    <div class="stats-grid" v-if="statistics">
      <div><strong>{{ statistics.targetCount }}</strong><span>目标人数</span></div>
      <div><strong>{{ statistics.acknowledgedCount }}</strong><span>已确认</span></div>
      <div><strong>{{ statistics.pendingCount }}</strong><span>待确认</span></div>
      <div><strong>{{ statistics.acknowledgeRate }}%</strong><span>确认率</span></div>
    </div>
    <el-table v-loading="statisticsLoading" :data="recipients" size="small">
      <el-table-column prop="userNameSnapshot" label="姓名" />
      <el-table-column prop="usernameSnapshot" label="账号" />
      <el-table-column prop="roleSnapshot" label="角色" />
      <el-table-column label="状态"><template #default="{ row }"><el-tag>{{ recipientStatusLabel(row.deliveryStatus) }}</el-tag></template></el-table-column>
      <el-table-column prop="acknowledgedAt" label="确认时间" />
    </el-table>
    <el-pagination v-model:current-page="recipientPage" v-model:page-size="recipientPageSize" class="pager" layout="total, prev, pager, next" :total="recipientTotal" @change="loadRecipients" />
    <el-divider />
    <div class="audit-title">发布/撤回日志</div>
    <el-table :data="auditLogs" size="small">
      <el-table-column label="操作"><template #default="{ row }">{{ row.operationType === 'PUBLISH' ? '发布' : '撤回' }}</template></el-table-column>
      <el-table-column prop="operatorId" label="操作人 ID" />
      <el-table-column prop="targetCount" label="目标人数" />
      <el-table-column prop="clientIp" label="IP" />
      <el-table-column prop="operationTime" label="操作时间" />
    </el-table>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import listTemplate from '@/components/listTemplate.vue'
import { announcementPage, announcementDetail, createAnnouncementDraft, updateAnnouncementDraft, publishAnnouncement, revokeAnnouncement, announcementStatistics, announcementRecipients, announcementAuditLogs, previewAnnouncement, type AnnouncementRecord, type AnnouncementStatistics, type AnnouncementRecipient } from '@/api/announcement'
import { fileUpload } from '@/api/file'
import { roleAll } from '@/api/role'
import { userList, type UserVO } from '@/api/user'

const loading = ref(false)
const saving = ref(false)
const rows = ref<AnnouncementRecord[]>([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 20, title: '', status: '' })
const editorVisible = ref(false)
const editingId = ref<number | null>(null)
const roleInput = ref('')
const userInput = ref('')
const statisticsVisible = ref(false)
const statisticsLoading = ref(false)
const statistics = ref<AnnouncementStatistics | null>(null)
const recipients = ref<AnnouncementRecipient[]>([])
const recipientAnnouncementId = ref<number | null>(null)
const recipientPage = ref(1)
const recipientPageSize = ref(20)
const recipientTotal = ref(0)
const fileInput = ref<HTMLInputElement>()
const auditLogs = ref<any[]>([])
const form = reactive<any>({ title: '', contentHtml: '', target: { targetType: 'ALL', roleIds: [], userIds: [] } })
const editorRef = ref<HTMLElement>()
const previewVisible = ref(false)
const previewHtml = ref('')
const roleOptions = ref<any[]>([])
const userOptions = ref<UserVO[]>([])
const userLoading = ref(false)

const load = async () => { loading.value = true; try { const res: any = await announcementPage(query); rows.value = res.records || []; total.value = res.total || 0 } finally { loading.value = false } }
const resetForm = () => { form.title = ''; form.contentHtml = ''; form.attachments = []; form.target = { targetType: 'ALL', roleIds: [], userIds: [] }; roleInput.value = ''; userInput.value = ''; requestAnimationFrame(() => { if (editorRef.value) editorRef.value.innerHTML = '' }) }
const openCreate = () => { editingId.value = null; resetForm(); editorVisible.value = true }
const openEdit = async (row: AnnouncementRecord) => { if (row.status !== 'DRAFT') return; const detail: any = await announcementDetail(row.id); editingId.value = row.id; form.title = detail.title; form.contentHtml = detail.contentHtml; form.attachments = detail.attachments || []; form.target = { targetType: detail.targetType || 'ALL', roleIds: detail.targetRoleIds ? JSON.parse(detail.targetRoleIds) : [], userIds: detail.targetUserIds ? JSON.parse(detail.targetUserIds) : [] }; roleInput.value = (form.target.roleIds || []).join(','); userInput.value = (form.target.userIds || []).join(','); editorVisible.value = true; requestAnimationFrame(() => { if (editorRef.value) editorRef.value.innerHTML = form.contentHtml }) }
const toPayload = () => ({ title: form.title.trim(), contentHtml: form.contentHtml, attachments: form.attachments.filter((item: any) => item.fileName && item.fileUrl), target: { targetType: form.target.targetType, roleIds: form.target.roleIds || roleInput.value.split(',').map(Number).filter(Boolean), userIds: form.target.userIds || userInput.value.split(',').map(Number).filter(Boolean) } })
const saveDraft = async () => { if (!form.title.trim() || !form.contentHtml.trim()) return ElMessage.warning('请填写标题和公告内容'); saving.value = true; try { const payload = toPayload(); if (editingId.value) await updateAnnouncementDraft(editingId.value, payload); else await createAnnouncementDraft(payload); ElMessage.success('草稿已保存'); editorVisible.value = false; await load() } finally { saving.value = false } }
const handlePublish = async (row: AnnouncementRecord) => { await ElMessageBox.confirm('发布后不可修改，确认立即发布？', '发布确认'); await publishAnnouncement(row.id); ElMessage.success('公告已发布'); await load() }
const syncEditor = () => { form.contentHtml = editorRef.value?.innerHTML || '' }
const onPaste = (event: ClipboardEvent) => { event.preventDefault(); const text = event.clipboardData?.getData('text/plain') || ''; document.execCommand('insertText', false, text) }
const formatText = (command: string) => { if (command === 'createLink') { const url = window.prompt('请输入链接地址'); if (!url) return; document.execCommand(command, false, url) } else document.execCommand(command); syncEditor() }
const previewCurrent = async () => { syncEditor(); const result: any = await previewAnnouncement(toPayload()); previewHtml.value = result.contentHtml; previewVisible.value = true }
const handleRevoke = async (row: AnnouncementRecord) => { await ElMessageBox.confirm('撤回后已打开的弹窗会被关闭，确认撤回？', '撤回确认'); await revokeAnnouncement(row.id); ElMessage.success('公告已撤回'); await load() }
const copyDraft = async (row: AnnouncementRecord) => { const detail: any = await announcementDetail(row.id); await createAnnouncementDraft({ title: `${detail.title}（副本）`, contentHtml: detail.contentHtml, attachments: detail.attachments || [], target: { targetType: detail.targetType || 'ALL', roleIds: detail.targetRoleIds ? JSON.parse(detail.targetRoleIds) : [], userIds: detail.targetUserIds ? JSON.parse(detail.targetUserIds) : [] } }); ElMessage.success('已复制为新草稿'); await load() }
const openStatistics = async (row: AnnouncementRecord) => { recipientAnnouncementId.value = row.id; recipientPage.value = 1; statisticsVisible.value = true; statisticsLoading.value = true; try { const [stats, page, logs]: any[] = await Promise.all([announcementStatistics(row.id), announcementRecipients(row.id, { pageNum: 1, pageSize: recipientPageSize.value }), announcementAuditLogs(row.id)]); statistics.value = stats; recipients.value = page.records || []; recipientTotal.value = page.total || 0; auditLogs.value = logs.records || [] } finally { statisticsLoading.value = false } }
const loadRecipients = async () => { if (!recipientAnnouncementId.value) return; const page: any = await announcementRecipients(recipientAnnouncementId.value, { pageNum: recipientPage.value, pageSize: recipientPageSize.value }); recipients.value = page.records || []; recipientTotal.value = page.total || 0 }
const uploadAttachment = async (event: Event) => { const input = event.target as HTMLInputElement; const file = input.files?.[0]; if (!file) return; try { const uploaded = await fileUpload({ file, bizType: '10.17' }); form.attachments.push({ fileId: uploaded.id, fileName: uploaded.fileName, fileUrl: uploaded.fileUrl, fileType: uploaded.fileType, fileSize: uploaded.fileSize, sort: form.attachments.length }); ElMessage.success('附件上传成功') } catch (error: any) { ElMessage.error(error?.message || '附件上传失败') } finally { input.value = '' } }
const searchUsers = async (keyword: string) => { userLoading.value = true; try { const result: any = await userList({ pageNum: 1, pageSize: 100, status: 1, keyword: keyword || undefined }); const selectedIds = new Set(form.target.userIds || []); const selectedOptions = userOptions.value.filter(item => selectedIds.has(item.id)); const fetchedOptions = result.records || []; userOptions.value = [...selectedOptions, ...fetchedOptions.filter(item => !selectedIds.has(item.id))] } finally { userLoading.value = false } }
const statusLabel = (v: string) => ({ DRAFT: '草稿', PUBLISHED: '已发布', REVOKED: '已撤回' } as any)[v] || v
const statusType = (v: string) => ({ DRAFT: 'info', PUBLISHED: 'success', REVOKED: 'danger' } as any)[v] || 'info'
const targetLabel = (v: string) => ({ ALL: '全员', ROLE: '按角色', USER: '指定账户' } as any)[v] || '—'
const recipientStatusLabel = (v: string) => ({ PENDING: '待确认', ACKNOWLEDGED: '已确认', REVOKED: '已撤回' } as any)[v] || v
onMounted(async () => { await load(); const [roles, users]: any[] = await Promise.all([roleAll(), userList({ pageNum: 1, pageSize: 100, status: 1 })]); roleOptions.value = roles || []; userOptions.value = users.records || [] })
</script>

<style scoped>
.announcement-filter { display: flex; gap: 12px; align-items: center; }
.announcement-filter .el-input { max-width: 300px; }
.announcement-filter .el-select { width: 150px; }
.pager { justify-content: flex-end; margin-top: 18px; }
.attachment-row { display: flex; gap: 8px; width: 100%; margin-bottom: 8px; }
.attachment-row .el-input:first-child { width: 220px; }
.attachment-row .el-input:nth-child(2) { flex: 1; }
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 18px; }
.stats-grid div { padding: 14px; border-radius: 10px; background: #f7f9fc; text-align: center; }
.stats-grid strong, .stats-grid span { display: block; }
.stats-grid strong { font-size: 22px; color: #2f5bff; }
.stats-grid span { margin-top: 4px; color: #64748b; font-size: 12px; }
.audit-title { margin: 10px 0; font-weight: 600; color: #334155; }
.editor-toolbar { padding: 6px; border: 1px solid #dcdfe6; border-bottom: 0; }
.rich-editor { min-height: 220px; padding: 12px; border: 1px solid #dcdfe6; outline: none; line-height: 1.7; }
.preview-content { line-height: 1.8; }
</style>
