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
    <!-- Table Panel -->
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
            :data="filteredCerts"
            highlight-current-row
            @current-change="handleCurrentChange"
            :row-class-name="getRowClassName"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <el-table-column label="注册证信息" min-width="240">
              <template #default="{ row }">
                <div class="cert-info-cell">
                  <div class="cert-avatar" :style="{ background: getAvatarBg(row.certCode) }">
                    {{ getAvatarText(row.certCode) }}
                  </div>
                  <div class="cert-detail">
                    <div class="role-name">{{ row.certName }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.certCode }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="有效期" min-width="220">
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

            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <span class="status-badge" :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ row.statusName }}
                </span>
              </template>
            </el-table-column>

            <el-table-column label="操作" width="60" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="(cmd: any) => handleCommand(cmd, row)">
                  <el-button text :icon="MoreFilled" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="edit">
                        <el-icon><Edit /></el-icon>编辑注册证
                      </el-dropdown-item>
                      <el-dropdown-item command="view">
                        <el-icon><View /></el-icon>查看详情
                      </el-dropdown-item>
                      <el-dropdown-item command="toggle" :divided="true">
                        <el-icon><Switch /></el-icon>
                        {{ row.status === 1 ? '停用注册证' : '启用注册证' }}
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <span style="color: #e11d48">
                          <el-icon><Delete /></el-icon>删除注册证
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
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

    <!-- Detail Panel -->
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedCert }">
        <!-- 空状态 -->
        <div v-if="!selectedCert" class="detail-empty">
          <el-empty description="请从左侧选择一条注册证" :image-size="80" />
        </div>

        <!-- 已选注册证详情 -->
        <el-card v-if="selectedCert" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">注册证详情</div>
            </div>
          </template>

          <div class="role-detail">
            <div class="detail-header">
              <div class="detail-role-name">{{ selectedCert.certName }}</div>
              <span class="status-badge"
                :class="selectedCert.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedCert.statusName }}
              </span>
            </div>

            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">
              {{ selectedCert.certCode }}
            </span>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">有效期开始</p>
                <p class="detail-value mono">{{ selectedCert.validFrom || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">有效期结束</p>
                <p class="detail-value mono" :class="{ 'expired-text': isExpired(selectedCert.validTo) }">
                  {{ selectedCert.validTo || '-' }}
                </p>
              </div>
            </div>
            <div class="detail-item" v-if="selectedCert.certFileUrl">
              <p class="detail-label">注册证文件</p>
              <p class="detail-value">
                <el-link type="primary" :href="selectedCert.certFileUrl" target="_blank">
                  查看文件
                </el-link>
              </p>
            </div>
            <div class="detail-item" v-if="selectedCert.remark">
              <p class="detail-label">备注说明</p>
              <p class="detail-value">{{ selectedCert.remark }}</p>
            </div>
            <div class="detail-item">
              <p class="detail-label">创建时间</p>
              <p class="detail-value">{{ formatDate(selectedCert.createTime) }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedCert)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleView(selectedCert)">
                <el-icon><View /></el-icon>查看详情
              </el-button>
              <el-button style="flex: 1" @click="handlePreview(selectedCert)">
                <el-icon><Document /></el-icon>预览文件
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </list-template>

  <!-- 新建/编辑注册证弹窗 -->
  <dialog-modal
    v-model="certDialogVisible"
    :title="editingCert ? '编辑注册证' : '新建注册证'"
    subtitle="配置注册证基本信息"
    width="680px"
    @modal-close="certDialogVisible = false"
    @modal-confirm="handleSaveCert"
  >
    <div class="dialog-shell">
      <el-form :model="certForm" label-position="top" :rules="certRules" ref="certFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="注册证号" prop="certCode">
              <el-input v-model="certForm.certCode" placeholder="请输入注册证号" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册证名称" prop="certName">
              <el-input v-model="certForm.certName" placeholder="请输入注册证名称" maxlength="128" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="有效期开始">
              <el-date-picker
                v-model="certForm.validFrom"
                type="date"
                placeholder="选择开始日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="有效期结束">
              <el-date-picker
                v-model="certForm.validTo"
                type="date"
                placeholder="选择结束日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="注册证扫描件">
              <uploadFile
                :upload-data="{ bizType: '10.15' }"
                accept=".pdf"
                :limit="1"
                :show-tips="true"
                tips-text="只能上传 PDF 文件"
                button-text="上传注册证扫描件"
                :initial-files="certFileInitialFiles"
                @success="handleCertUploadSuccess"
                @remove="handleCertUploadRemove"
                @preview="handleCertUploadPreview"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册证状态">
              <el-select v-model="certForm.status" placeholder="选择状态" style="width: 100%">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input
                v-model="certForm.remark"
                type="textarea"
                :rows="2"
                placeholder="请输入备注信息（选填）"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- 详情查看弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    title="注册证详情"
    :subtitle="viewingCert?.certName || ''"
    width="560px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="dialog-shell" v-if="viewingCert">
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
            <span class="detail-value mono">{{ formatDate(viewingCert.createTime) }}</span>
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

  <!-- 预览文件弹窗 -->
  <dialog-modal
    v-model="previewDialogVisible"
    title="注册证文件预览"
    :subtitle="previewCert?.certName || ''"
    width="900px"
    @modal-close="previewDialogVisible = false"
  >
    <!-- 文件类型切换 Tab -->
    <div class="preview-tabs">
      <button
        v-for="tab in previewTabs"
        :key="tab.value"
        class="preview-tab-btn"
        :class="{ 'is-active': previewActiveTab === tab.value }"
        @click="previewActiveTab = tab.value"
      >
        <span class="tab-icon" :class="`tab-icon--${tab.value}`">
          <svg v-if="tab.value === 'instruction'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 3h10l5 5v13H6V3Z" stroke-linejoin="round"/>
            <path d="M14 3v5h5M9 12h6M9 16h4" stroke-linecap="round"/>
          </svg>
          <svg v-else-if="tab.value === 'drawing'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <path d="M8 12h8M12 8v8" stroke-linecap="round"/>
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 3v10M8 9l4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke-linecap="round"/>
          </svg>
        </span>
        {{ tab.label }}
      </button>
    </div>

    <!-- 指令单预览（Excel） -->
    <div v-show="previewActiveTab === 'instruction'" class="preview-content">
      <div class="preview-file-card" @click="handlePreviewInstruction">
        <div class="pfc-icon pfc-icon--instruction">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M6 3h10l5 5v13H6V3Z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M14 3v5h5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M9 12h6M9 16h4" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="pfc-info">
          <span class="pfc-name">{{ previewFiles.instruction.fileName }}</span>
          <span class="pfc-meta">{{ previewFiles.instruction.fileSize }}</span>
        </div>
        <div class="pfc-actions">
          <el-button type="primary" plain>
            <el-icon><View /></el-icon>预览
          </el-button>
          <el-button plain @click="handleDownload(previewFiles.instruction)">
            <el-icon><Download /></el-icon>下载
          </el-button>
        </div>
      </div>
    </div>

    <!-- 图纸预览（Excel） -->
    <div v-show="previewActiveTab === 'drawing'" class="preview-content">
      <div class="preview-file-card" @click="handlePreviewDrawing">
        <div class="pfc-icon pfc-icon--drawing">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="3" stroke="white" stroke-width="1.8"/>
            <path d="M8 12h8M12 8v8" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="pfc-info">
          <span class="pfc-name">{{ previewFiles.drawing.fileName }}</span>
          <span class="pfc-meta">{{ previewFiles.drawing.fileSize }}</span>
        </div>
        <div class="pfc-actions">
          <el-button type="primary" plain>
            <el-icon><View /></el-icon>预览
          </el-button>
          <el-button plain @click="handleDownload(previewFiles.drawing)">
            <el-icon><Download /></el-icon>下载
          </el-button>
        </div>
      </div>
    </div>

    <!-- 数据包预览（ZIP/STL） -->
    <div v-show="previewActiveTab === 'package'" class="preview-content">
      <div class="preview-file-card" @click="handlePreviewPackage">
        <div class="pfc-icon pfc-icon--package">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 3v10M8 9l4 4 4-4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="pfc-info">
          <span class="pfc-name">{{ previewFiles.package.fileName }}</span>
          <span class="pfc-meta">{{ previewFiles.package.fileSize }}</span>
        </div>
        <div class="pfc-actions">
          <el-button type="primary" plain>
            <el-icon><View /></el-icon>预览
          </el-button>
          <el-button plain @click="handleDownload(previewFiles.package)">
            <el-icon><Download /></el-icon>下载
          </el-button>
        </div>
      </div>

      <!-- STL 文件列表（来自 ZIP） -->
      <div class="stl-list" v-if="stlFiles.length > 0">
        <div class="stl-list-header">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <span>数据包内含 {{ stlFiles.length }} 个 STL 文件</span>
        </div>
        <div class="stl-files-grid">
          <div v-for="(stl, idx) in stlFiles" :key="idx" class="stl-file-item">
            <div class="sfi-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#0d9488" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="#0d9488" stroke-width="1.8" stroke-linejoin="round"/>
              </svg>
            </div>
            <span class="sfi-name">{{ stl }}</span>
          </div>
        </div>
      </div>
    </div>
  </dialog-modal>

  <!-- Excel 预览弹窗 -->
  <xlsx-preview-dialog
    v-model="xlsxPreviewVisible"
    :file-url="xlsxPreviewFileUrl"
    :file-name="xlsxPreviewFileName"
    :file-type="xlsxPreviewFileType"
  />
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import type { UploadFile } from 'element-plus'
import {
  Plus,
  Edit,
  Delete,
  MoreFilled,
  Switch,
  View,
  Download,
  Document,
  CircleCheck,
  UploadFilled,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import uploadFile from '@/components/uploadFile.vue'
import xlsxPreviewDialog from '@/views/business/designComponents/xlsxPreviewDialog.vue'
import { certList, certDetail, certCreate, certUpdate, certDelete, type RegistrationCertVO, type CertQuery, type CreateCertDTO, type UpdateCertDTO } from '@/api/registrationCert'

export type CertCommand = 'edit' | 'view' | 'toggle' | 'delete'

// ========== 数据类型 ==========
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
const selectedCert = ref<RegistrationCertVO | null>(null)
const tableRef = ref()

const certDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const certFormRef = ref<FormInstance>()
const editingCert = ref<RegistrationCertVO | null>(null)
const viewingCert = ref<RegistrationCertVO | null>(null)

// ========== 预览状态 ==========
const previewDialogVisible = ref(false)
const previewCert = ref<RegistrationCertVO | null>(null)
const previewActiveTab = ref<'instruction' | 'drawing' | 'package'>('instruction')
const xlsxPreviewVisible = ref(false)
const xlsxPreviewFileUrl = ref('')
const xlsxPreviewFileName = ref('')
const xlsxPreviewFileType = ref<'drawing' | 'instruction'>('instruction')
const stlFiles = ref<string[]>([
  '种植导板_left.stl',
  '种植导板_right.stl',
  '固定块_A.stl',
])

// 预览文件静态地址（本地 public 目录）
const BASE_URL = '/static'

const previewFiles = {
  instruction: {
    fileName: '生产指令单.xlsx',
    url: `${BASE_URL}/生产指令单.xlsx`,
    fileSize: '856 KB',
  },
  drawing: {
    fileName: '图纸.xlsx',
    url: `${BASE_URL}/图纸.xlsx`,
    fileSize: '2.4 MB',
  },
  package: {
    fileName: '数据包.stl.zip',
    url: `${BASE_URL}/数据包.stl.zip`,
    fileSize: '15.8 MB',
  },
}

const previewTabs = [
  { label: '生产指令单', value: 'instruction' as const },
  { label: '图纸', value: 'drawing' as const },
  { label: '数据包', value: 'package' as const },
]

const handlePreview = (cert: RegistrationCertVO) => {
  previewCert.value = cert
  previewActiveTab.value = 'instruction'
  previewDialogVisible.value = true
}

const handlePreviewInstruction = () => {
  xlsxPreviewFileUrl.value = previewFiles.instruction.url
  xlsxPreviewFileName.value = previewFiles.instruction.fileName
  xlsxPreviewFileType.value = 'instruction'
  xlsxPreviewVisible.value = true
}

const handlePreviewDrawing = () => {
  xlsxPreviewFileUrl.value = previewFiles.drawing.url
  xlsxPreviewFileName.value = previewFiles.drawing.fileName
  xlsxPreviewFileType.value = 'drawing'
  xlsxPreviewVisible.value = true
}

const handlePreviewPackage = () => {
  ElMessage.info('数据包为压缩包格式，请在下载后解压查看 STL 文件')
}

const handleDownload = (file: { fileName: string; url: string }) => {
  const link = document.createElement('a')
  link.href = file.url
  link.download = file.fileName
  link.click()
  ElMessage.success(`开始下载: ${file.fileName}`)
}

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

// ========== 注册证列表 ==========
const certs = ref<RegistrationCertVO[]>([])

// ========== 统计数据（Stats） ==========
const stats = computed(() => [
  {
    label: '注册证总数',
    value: certs.value.length.toString(),
    icon: Document,
  },
  {
    label: '正常',
    value: certs.value.filter(c => c.status === 1).length.toString(),
    icon: CircleCheck,
  },
  {
    label: '已禁用',
    value: certs.value.filter(c => c.status === 0).length.toString(),
    icon: Delete,
  },
  {
    label: '即将过期',
    value: certs.value.filter(c => isExpiringSoon(c.validTo)).length.toString(),
    icon: Switch,
  },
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

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})

// ========== 监听搜索和筛选变化 ==========
watch([searchText, filterStatus], () => {
  pageInfo.currentPage = 1
  loadData()
})

watch(() => pageInfo.currentPage, () => {
  loadData()
})

// ========== 工具函数 ==========
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '--'
  return dateStr.slice(0, 10)
}

const getAvatarBg = (code: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585', '#f08080', '#20b2aa']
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

const openCertFile = (url: string) => {
  window.open(url, '_blank')
}

const handleCertUploadSuccess = (_file: UploadFile, res: any) => {
  if (res?.data?.fileUrl) certForm.value.certFileUrl = res.data.fileUrl
}

const handleCertUploadRemove = () => {
  certForm.value.certFileUrl = ''
}

const handleCertUploadPreview = (file: UploadFile) => {
  if (file.url) openCertFile(file.url)
}

const certFileInitialFiles = computed(() => {
  if (!certForm.value.certFileUrl) return []
  return [{ name: certForm.value.certFileUrl.split('/').pop() || '注册证扫描件', url: certForm.value.certFileUrl }] as any
})

const isExpiringSoon = (validTo: string | undefined): boolean => {
  if (!validTo) return false
  const d = new Date(validTo)
  const now = new Date()
  const threeMonthsLater = new Date()
  threeMonthsLater.setMonth(now.getMonth() + 3)
  return d >= now && d <= threeMonthsLater
}

// ========== 方法 ==========
const loadData = async () => {
  loading.value = true
  try {
    const query: CertQuery = {
      pageNum: pageInfo.currentPage,
      pageSize: pageInfo.pageSize,
      certCode: searchText.value.trim() || undefined,
      certName: searchText.value.trim() || undefined,
      status: filterStatus.value,
    }
    const res = await certList(query)
    certs.value = res.records || []
    pageInfo.totalCount = res.total || 0
    if (!selectedCert.value && certs.value.length > 0) {
      selectedCert.value = certs.value[0]
      tableRef.value?.setCurrentRow(certs.value[0])
    }
  } catch {
    // error handled by http interceptor
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  searchText.value = ''
  filterStatus.value = undefined
  pageInfo.currentPage = 1
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
}

const handleCurrentChange = (row: RegistrationCertVO | null) => {
  selectedCert.value = row
}

const getRowClassName = ({ row }: { row: RegistrationCertVO }) => {
  return selectedCert.value?.id === row.id ? 'selected-row' : ''
}

const handleCommand = (command: CertCommand, row: RegistrationCertVO) => {
  switch (command) {
    case 'edit':
      handleEdit(row)
      break
    case 'view':
      handleView(row)
      break
    case 'toggle':
      handleToggleStatus(row)
      break
    case 'delete':
      handleDelete(row)
      break
  }
}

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
    validFrom: cert.validFrom || '',
    validTo: cert.validTo || '',
    certFileUrl: cert.certFileUrl || '',
    status: cert.status,
    remark: cert.remark || '',
  }
  certDialogVisible.value = true
}

const handleView = async (cert: RegistrationCertVO) => {
  try {
    const res = await certDetail(cert.id)
    viewingCert.value = res
    detailDialogVisible.value = true
  } catch {
    // error handled by http interceptor
  }
}

const handleSaveCert = async () => {
  if (!certFormRef.value) return
  await certFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingCert.value) {
          const data: UpdateCertDTO = {
            certCode: certForm.value.certCode,
            certName: certForm.value.certName,
            validFrom: certForm.value.validFrom || undefined,
            validTo: certForm.value.validTo || undefined,
            certFileUrl: certForm.value.certFileUrl || undefined,
            status: certForm.value.status ?? 1,
            remark: certForm.value.remark || undefined,
          }
          await certUpdate(editingCert.value.id, data)
          ElMessage.success('修改成功')
        } else {
          const data: CreateCertDTO = {
            certCode: certForm.value.certCode,
            certName: certForm.value.certName,
            validFrom: certForm.value.validFrom || undefined,
            validTo: certForm.value.validTo || undefined,
            certFileUrl: certForm.value.certFileUrl || undefined,
            remark: certForm.value.remark || undefined,
          }
          await certCreate(data)
          ElMessage.success('创建成功')
        }
        certDialogVisible.value = false
        loadData()
      } catch {
        // error handled by http interceptor
      }
    }
  })
}

const handleDelete = async (cert: RegistrationCertVO) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除注册证「${cert.certName}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    await certDelete(cert.id)
    ElMessage.success('删除成功')
    if (selectedCert.value?.id === cert.id) {
      selectedCert.value = certs.value[0] || null
      if (certs.value[0]) {
        tableRef.value?.setCurrentRow(certs.value[0])
      }
    }
    loadData()
  } catch {
    // user cancel or error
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
    const data: UpdateCertDTO = { status: newStatus }
    await certUpdate(cert.id, data)
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel or error
  }
}

// ========== 校验规则 ==========
const certRules: FormRules = {
  certCode: [{ required: true, message: '请输入注册证号', trigger: 'blur' }],
  certName: [{ required: true, message: '请输入注册证名称', trigger: 'blur' }],
}
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── Cert 特有样式 ──
.cert-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .cert-avatar {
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

  .cert-detail {
    min-width: 0;
  }
}

.validity-cell {
  display: flex;
  align-items: center;
}

.mono-text {
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 12px;
}

.expired-text {
  color: var(--el-color-danger) !important;
  text-decoration: line-through;
}

// ── 详情弹窗内部样式 ──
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

  &.full-width {
    grid-column: 1 / -1;
  }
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

// ── 预览文件弹窗 ──
.preview-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0ee;
}

.preview-tab-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border: 1.5px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  transition: all 0.2s;

  &:hover {
    border-color: #2f5bff;
    color: #2f5bff;
  }

  &.is-active {
    border-color: #2f5bff;
    background: #2f5bff;
    color: #fff;
  }
}

.tab-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;

  &--instruction { background: rgba(139, 92, 246, 0.12); color: #7c3aed; }
  &--drawing { background: rgba(14, 118, 168, 0.12); color: #0369a1; }
  &--package { background: rgba(13, 148, 136, 0.12); color: #0d9488; }

  .is-active & {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
  }
}

.preview-content {
  min-height: 160px;
}

.preview-file-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #2f5bff;
    background: #f0f5ff;
    box-shadow: 0 2px 8px rgba(47, 91, 255, 0.1);
  }
}

.pfc-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &--instruction { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
  &--drawing { background: linear-gradient(135deg, #0369a1, #0284c7); }
  &--package { background: linear-gradient(135deg, #0d9488, #0f766e); }
}

.pfc-info {
  flex: 1;
  min-width: 0;
}

.pfc-name {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.pfc-meta {
  font-size: 12px;
  color: #9ca3af;
}

.pfc-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.stl-list {
  margin-top: 16px;
  border: 1px solid #f0f0ee;
  border-radius: 10px;
  overflow: hidden;
}

.stl-list-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #f9fafb;
  border-bottom: 1px solid #f0f0ee;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

.stl-files-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px;
  padding: 12px;
}

.stl-file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #f0f0ee;
  border-radius: 8px;
  background: #fff;
  transition: background 0.2s;

  &:hover {
    background: #f0fdfa;
  }
}

.sfi-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: #f0fdfa;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sfi-name {
  font-size: 12px;
  font-weight: 500;
  color: #374151;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
