<template>
  <list-template
    page-class="registration-cert"
    hero-eyebrow="基础数据"
    hero-title="注册证管理"
    hero-desc="管理产品注册证信息，支持按注册证号、注册证名称、状态等条件筛选。"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索注册证号或名称..."
    :filter-selects="filterSelects"
    filter-create-label="新建注册证"
    @filter-search="searchText = $event"
    @filter-reset="handleReset"
    @filter-create="handleCreate"
    @filter-change="onFilterChange"
  >
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">注册证列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="paginatedCerts"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <!-- 注册证信息列 -->
            <el-table-column label="注册证信息" min-width="260">
              <template #default="{ row }">
                <div class="org-info-cell">
                  <div class="org-avatar" :style="{ background: getAvatarBg(row.certCode) }">
                    {{ getAvatarText(row.certCode) }}
                  </div>
                  <div class="org-detail">
                    <div class="role-name">{{ row.certName }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.certCode }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 有效期 -->
            <el-table-column label="有效期" width="240">
              <template #default="{ row }">
                <div class="validity-cell">
                  <span class="data-scope-text mono-text">{{ row.validFrom || '-' }}</span>
                  <span class="data-scope-text" style="color: #d1d5db; margin: 0 4px;">~</span>
                  <span class="data-scope-text mono-text" :class="{ 'expired-text': isExpired(row.validTo) }">
                    {{ row.validTo || '-' }}
                  </span>
                </div>
              </template>
            </el-table-column>

            <!-- 注册证文件 -->
            <el-table-column label="注册证文件" width="120">
              <template #default="{ row }">
                <el-tooltip v-if="row.certFileUrl" content="查看文件" placement="top">
                  <el-button text :icon="Document" @click="handleViewFile(row)" />
                </el-tooltip>
                <span v-else class="data-scope-text" style="color: #d1d5db">-</span>
              </template>
            </el-table-column>

            <!-- 状态 -->
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <span class="status-badge" :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ row.statusName }}
                </span>
              </template>
            </el-table-column>

            <!-- 创建时间 -->
            <el-table-column label="创建时间" width="120">
              <template #default="{ row }">
                <span class="data-scope-text">{{ formatDate(row.createTime) }}</span>
              </template>
            </el-table-column>

            <!-- 操作 -->
            <el-table-column label="操作" width="160" fixed="right">
              <template #default="{ row }">
                <div class="action-btns">
                  <el-tooltip content="编辑" placement="top">
                    <el-button text :icon="Edit" @click="handleEdit(row)" />
                  </el-tooltip>
                  <el-tooltip content="查看详情" placement="top">
                    <el-button text :icon="View" @click="handleView(row)" />
                  </el-tooltip>
                  <el-tooltip :content="row.status === 1 ? '停用' : '启用'" placement="top">
                    <el-button text :icon="Switch" @click="handleToggleStatus(row)" />
                  </el-tooltip>
                  <el-tooltip content="删除" placement="top">
                    <el-button text :icon="Delete" @click="handleDelete(row)" style="color: var(--el-color-danger)" />
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <page-box
          :currentPage="pageInfo.currentPage"
          :pageSize="pageInfo.pageSize"
          :totalCount="pageInfo.totalCount"
          @current-change="currentChange"
        />
      </el-card>
    </div>
  </list-template>

  <!-- 新建/编辑注册证弹窗 -->
  <dialog-modal
    v-model="certDialogVisible"
    :title="editingCert ? '编辑注册证' : '新建注册证'"
    subtitle="配置注册证基本信息"
    width="680px"
    @modal-close="handleClose"
    @modal-confirm="handleSave"
  >
    <div class="cert-dialog-shell">
      <el-form :model="certForm" label-position="top" :rules="certRules" ref="certFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <!-- 注册证号 -->
          <el-col :span="12">
            <el-form-item label="注册证号" prop="certCode">
              <el-input v-model="certForm.certCode" placeholder="请输入注册证号" maxlength="64" />
            </el-form-item>
          </el-col>
          <!-- 注册证名称 -->
          <el-col :span="12">
            <el-form-item label="注册证名称" prop="certName">
              <el-input v-model="certForm.certName" placeholder="请输入注册证名称" maxlength="128" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 有效期开始 -->
          <el-col :span="12">
            <el-form-item label="有效期开始">
              <el-date-picker
                v-model="certForm.validFrom"
                type="date"
                placeholder="请选择开始日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <!-- 有效期结束 -->
          <el-col :span="12">
            <el-form-item label="有效期结束">
              <el-date-picker
                v-model="certForm.validTo"
                type="date"
                placeholder="请选择结束日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 注册证文件URL -->
          <el-col :span="24">
            <el-form-item label="注册证扫描件">
              <el-input v-model="certForm.certFileUrl" placeholder="请输入注册证扫描件URL" maxlength="512" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 机构状态 -->
          <el-col :span="12">
            <el-form-item label="注册证状态">
              <el-select v-model="certForm.status" placeholder="请选择状态" clearable style="width: 100%">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                v-model="certForm.remark"
                type="textarea"
                :rows="3"
                maxlength="512"
                show-word-limit
                placeholder="请输入备注（选填）"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- 注册证详情弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    title="注册证详情"
    :subtitle="viewingCert?.certName || ''"
    width="560px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="cert-detail-dialog-shell" v-if="viewingCert">
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">注册证号</span>
            <span class="detail-value mono">{{ viewingCert.certCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">注册证名称</span>
            <span class="detail-value strong">{{ viewingCert.certName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">有效期开始</span>
            <span class="detail-value mono">{{ viewingCert.validFrom || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">有效期结束</span>
            <span class="detail-value mono" :class="{ 'expired-text': isExpired(viewingCert.validTo) }">
              {{ viewingCert.validTo || '-' }}
            </span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingCert.certFileUrl">
        <div class="detail-section-title">注册证文件</div>
        <div class="detail-item">
          <el-link type="primary" :href="viewingCert.certFileUrl" target="_blank">
            {{ viewingCert.certFileUrl }}
          </el-link>
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-title">状态信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="status-badge" :class="viewingCert.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
              {{ viewingCert.statusName }}
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ viewingCert.createTime }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingCert.remark">
        <div class="detail-section-title">备注说明</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingCert.remark }}
          </span>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Edit,
  Delete,
  Switch,
  View,
  Plus,
  Document,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'

// ========== 数据类型（对齐接口文档 RegistrationCertVO） ==========
interface RegistrationCertVO {
  id: number
  certCode: string
  certName: string
  validFrom: string
  validTo: string
  certFileUrl: string
  status: number
  statusName: string
  remark: string
  createTime: string
}

interface CertForm {
  certCode: string
  certName: string
  validFrom: string
  validTo: string
  certFileUrl: string
  status: number | null
  remark: string
}

// ========== 状态 ==========
const loading = ref(false)
const searchText = ref('')
const filterStatus = ref<number | undefined>()
const tableRef = ref()

const certDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const certFormRef = ref<FormInstance>()
const editingCert = ref<RegistrationCertVO | null>(null)
const viewingCert = ref<RegistrationCertVO | null>(null)

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const certForm = ref<CertForm>({
  certCode: '',
  certName: '',
  validFrom: '',
  validTo: '',
  certFileUrl: '',
  status: 1,
  remark: '',
})

// ========== Mock 数据（对齐接口文档 RegistrationCertVO） ==========
const certs = ref<RegistrationCertVO[]>([
  {
    id: 1, certCode: '国械注进20243015001', certName: '注射用交联透明质酸钠凝胶',
    validFrom: '2024-01-01', validTo: '2029-01-01', certFileUrl: 'https://example.com/certs/001.pdf',
    status: 1, statusName: '正常', remark: '进口三类医疗器械注册证',
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 2, certCode: '国械注进20243015002', certName: '聚左旋乳酸面部填充剂',
    validFrom: '2024-02-01', validTo: '2029-02-01', certFileUrl: 'https://example.com/certs/002.pdf',
    status: 1, statusName: '正常', remark: '童颜针注册证',
    createTime: '2026-03-02 11:00:00',
  },
  {
    id: 3, certCode: '国械注进20233015003', certName: 'A型肉毒毒素注射剂',
    validFrom: '2023-06-01', validTo: '2028-06-01', certFileUrl: '',
    status: 1, statusName: '正常', remark: '保妥适同款',
    createTime: '2026-03-03 09:00:00',
  },
  {
    id: 4, certCode: '国械注进20223015004', certName: '皮下组织填充材料',
    validFrom: '2022-08-01', validTo: '2027-08-01', certFileUrl: 'https://example.com/certs/004.pdf',
    status: 1, statusName: '正常', remark: '脂肪溶解针剂',
    createTime: '2026-03-04 10:30:00',
  },
  {
    id: 5, certCode: '国械注进20213015005', certName: '胶原蛋白植入剂',
    validFrom: '2021-11-01', validTo: '2026-11-01', certFileUrl: '',
    status: 1, statusName: '正常', remark: '双美胶原蛋白',
    createTime: '2026-03-05 14:00:00',
  },
  {
    id: 6, certCode: '国械注进20203015006', certName: '透明质酸钠凝胶（眼科用）',
    validFrom: '2020-05-01', validTo: '2025-05-01', certFileUrl: 'https://example.com/certs/006.pdf',
    status: 0, statusName: '禁用', remark: '已过期已停用',
    createTime: '2026-03-06 08:30:00',
  },
  {
    id: 7, certCode: '国械注进20223015007', certName: '硅凝胶乳房植入体',
    validFrom: '2022-03-01', validTo: '2027-03-01', certFileUrl: '',
    status: 1, statusName: '正常', remark: '曼托系列',
    createTime: '2026-03-07 11:00:00',
  },
  {
    id: 8, certCode: '国械注进20233015008', certName: '面部提拉线材',
    validFrom: '2023-09-01', validTo: '2028-09-01', certFileUrl: 'https://example.com/certs/008.pdf',
    status: 1, statusName: '正常', remark: '可吸收线材',
    createTime: '2026-03-08 16:45:00',
  },
  {
    id: 9, certCode: '国械注进20213015009', certName: '骨性注射填充剂',
    validFrom: '2021-04-01', validTo: '2026-04-01', certFileUrl: '',
    status: 0, statusName: '禁用', remark: '已过期已停用',
    createTime: '2026-03-09 10:00:00',
  },
  {
    id: 10, certCode: '国械注进20203015010', certName: '射频治疗仪耗材',
    validFrom: '2020-07-01', validTo: '2025-07-01', certFileUrl: 'https://example.com/certs/010.pdf',
    status: 0, statusName: '禁用', remark: '已过期已停用',
    createTime: '2026-03-10 09:30:00',
  },
])

// ========== 统计数据（Stats） ==========
const stats = computed(() => [
  { label: '注册证总数', value: certs.value.length.toString(), icon: Document },
  { label: '正常', value: certs.value.filter(c => c.status === 1).length.toString(), icon: Plus },
  { label: '已禁用', value: certs.value.filter(c => c.status === 0).length.toString(), icon: Delete },
  { label: '即将过期', value: certs.value.filter(c => isExpiringSoon(c.validTo)).length.toString(), icon: Switch },
])

// ========== 筛选项配置 ==========
const filterSelects = [
  {
    modelKey: 'status',
    placeholder: '状态',
    options: [
      { label: '正常', value: 1 },
      { label: '禁用', value: 0 },
    ],
  },
]

const onFilterChange = (key: string, value: any) => {
  if (key === 'status') filterStatus.value = value
}

// ========== 计算属性 ==========
const filteredCerts = computed(() => {
  const s = searchText.value.trim().toLowerCase()
  return certs.value.filter(c => {
    const matchSearch = !s || c.certCode.toLowerCase().includes(s) || c.certName.toLowerCase().includes(s)
    const matchStatus = filterStatus.value === undefined || c.status === filterStatus.value
    return matchSearch && matchStatus
  })
})

const paginatedCerts = computed(() => {
  const start = ((pageInfo.currentPage ?? 1) - 1) * (pageInfo.pageSize ?? 10)
  const end = start + (pageInfo.pageSize ?? 10)
  return filteredCerts.value.slice(start, end)
})

// ========== 工具函数 ==========
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '--'
  return dateStr.slice(0, 10)
}

const getAvatarBg = (code: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585', '#20b2aa', '#f08080']
  let hash = 0
  for (let i = 0; i < code.length; i++) {
    hash = code.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getAvatarText = (code: string): string => {
  if (!code) return '?'
  return code.length >= 2 ? code.slice(0, 2) : code[0]
}

const isExpired = (validTo: string | undefined): boolean => {
  if (!validTo) return false
  return new Date(validTo) < new Date()
}

const isExpiringSoon = (validTo: string | undefined): boolean => {
  if (!validTo) return false
  const d = new Date(validTo)
  const now = new Date()
  const threeMonthsLater = new Date()
  threeMonthsLater.setMonth(now.getMonth() + 3)
  return d >= now && d <= threeMonthsLater
}

// ========== 方法 ==========
const loadData = () => {
  loading.value = false
  pageInfo.totalCount = filteredCerts.value.length
}

const handleReset = () => {
  searchText.value = ''
  filterStatus.value = undefined
  pageInfo.currentPage = 1
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
}

const handleCurrentChange = (_row: RegistrationCertVO | null) => {}

const handleCreate = () => {
  editingCert.value = null
  certForm.value = {
    certCode: '',
    certName: '',
    validFrom: '',
    validTo: '',
    certFileUrl: '',
    status: 1,
    remark: '',
  }
  certDialogVisible.value = true
}

const handleEdit = (cert: RegistrationCertVO) => {
  editingCert.value = cert
  certForm.value = {
    certCode: cert.certCode,
    certName: cert.certName,
    validFrom: cert.validFrom,
    validTo: cert.validTo,
    certFileUrl: cert.certFileUrl,
    status: cert.status,
    remark: cert.remark,
  }
  certDialogVisible.value = true
}

const handleView = (cert: RegistrationCertVO) => {
  viewingCert.value = cert
  detailDialogVisible.value = true
}

const handleViewFile = (cert: RegistrationCertVO) => {
  if (cert.certFileUrl) {
    window.open(cert.certFileUrl, '_blank')
  }
}

const handleClose = () => {
  certDialogVisible.value = false
  editingCert.value = null
}

const handleSave = async () => {
  if (!certFormRef.value) return
  await certFormRef.value.validate(async (valid) => {
    if (valid) {
      if (editingCert.value) {
        const idx = certs.value.findIndex(c => c.id === editingCert.value!.id)
        if (idx !== -1) {
          Object.assign(certs.value[idx], {
            certCode: certForm.value.certCode,
            certName: certForm.value.certName,
            validFrom: certForm.value.validFrom,
            validTo: certForm.value.validTo,
            certFileUrl: certForm.value.certFileUrl,
            status: certForm.value.status ?? 1,
            statusName: (certForm.value.status ?? 1) === 1 ? '正常' : '禁用',
            remark: certForm.value.remark,
          })
        }
        ElMessage.success('修改成功')
      } else {
        const newId = Math.max(...certs.value.map(c => c.id), 0) + 1
        certs.value.unshift({
          id: newId,
          certCode: certForm.value.certCode,
          certName: certForm.value.certName,
          validFrom: certForm.value.validFrom,
          validTo: certForm.value.validTo,
          certFileUrl: certForm.value.certFileUrl,
          status: certForm.value.status ?? 1,
          statusName: (certForm.value.status ?? 1) === 1 ? '正常' : '禁用',
          remark: certForm.value.remark,
          createTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
        })
        ElMessage.success('创建成功')
      }
      certDialogVisible.value = false
      loadData()
    }
  })
}

const handleDelete = async (cert: RegistrationCertVO) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除注册证「${cert.certName}」吗？`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    certs.value = certs.value.filter(c => c.id !== cert.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    // user cancel
  }
}

const handleToggleStatus = async (cert: RegistrationCertVO) => {
  const newStatus = cert.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}注册证「${cert.certName}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    const idx = certs.value.findIndex(c => c.id === cert.id)
    if (idx !== -1) {
      Object.assign(certs.value[idx], {
        status: newStatus,
        statusName: newStatus === 1 ? '正常' : '禁用',
      })
    }
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel
  }
}

// ========== 校验规则 ==========
const certRules: FormRules = {
  certCode: [{ required: true, message: '请输入注册证号', trigger: 'blur' }],
  certName: [{ required: true, message: '请输入注册证名称', trigger: 'blur' }],
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

.org-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .org-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .org-detail {
    min-width: 0;
  }
}

.action-btns {
  display: flex;
  align-items: center;
  gap: 0;
}

.mono-text {
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 12px;
}

.validity-cell {
  display: flex;
  align-items: center;
}

.expired-text {
  color: var(--el-color-danger) !important;
  text-decoration: line-through;
}

.cert-detail-dialog-shell {
  padding: 4px 0;
}

.detail-section {
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
}

.detail-section-title {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.detail-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  letter-spacing: 0.02em;
}

.detail-value {
  font-size: 13px;
  color: #111827;
  font-weight: 500;

  &.strong {
    font-weight: 700;
  }

  &.mono {
    font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
    font-size: 12px;
    color: #6b7280;
  }
}

.cert-dialog-shell {
  padding: 8px 0;
}
</style>
