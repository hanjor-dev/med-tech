<template>
  <list-template
    page-class="org"
    hero-eyebrow="基础数据"
    hero-title="机构管理"
    hero-desc="管理系统的机构信息，支持按机构名称、机构类型、地区、状态等条件筛选。"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索机构名称..."
    :filter-selects="filterSelects"
    filter-create-label="新建机构"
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
            <div class="card-title">机构列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="paginatedOrgs"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <!-- 机构信息列 -->
            <el-table-column label="机构信息" min-width="220">
              <template #default="{ row }">
                <div class="org-info-cell">
                  <div class="org-avatar" :style="{ background: getAvatarBg(row.orgName) }">
                    {{ getAvatarText(row.orgName) }}
                  </div>
                  <div class="org-detail">
                    <div class="role-name">{{ row.orgName }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.orgCode }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 机构类型 -->
            <el-table-column label="机构类型" width="120">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.orgTypeName || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 所属地区 -->
            <el-table-column label="所属地区" prop="areaName" min-width="140" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.areaName || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 联系人 -->
            <el-table-column label="联系人" prop="contact" width="100">
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.contact || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 联系电话 -->
            <el-table-column label="联系电话" width="140">
              <template #default="{ row }">
                <span class="data-scope-text mono-text">{{ row.phone || '-' }}</span>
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

  <!-- 新建/编辑机构弹窗 -->
  <dialog-modal
    v-model="orgDialogVisible"
    :title="editingOrg ? '编辑机构' : '新建机构'"
    subtitle="配置机构基本信息"
    width="680px"
    @modal-close="handleClose"
    @modal-confirm="handleSave"
  >
    <div class="org-dialog-shell">
      <el-form :model="orgForm" label-position="top" :rules="orgRules" ref="orgFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <!-- 机构名称 -->
          <el-col :span="12">
            <el-form-item label="机构名称" prop="orgName">
              <el-input v-model="orgForm.orgName" placeholder="请输入机构名称" maxlength="128" />
            </el-form-item>
          </el-col>
          <!-- 机构类型 -->
          <el-col :span="12">
            <el-form-item label="机构类型" prop="orgType">
              <el-select v-model="orgForm.orgType" placeholder="请选择机构类型" clearable style="width: 100%">
                <el-option v-for="item in ORG_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 所属地区 -->
          <el-col :span="12">
            <el-form-item label="所属地区">
              <el-input v-model="orgForm.areaId" placeholder="请选择所属地区" />
            </el-form-item>
          </el-col>
          <!-- 详细地址 -->
          <el-col :span="12">
            <el-form-item label="详细地址">
              <el-input v-model="orgForm.address" placeholder="请输入详细地址" maxlength="256" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 联系人 -->
          <el-col :span="12">
            <el-form-item label="联系人">
              <el-input v-model="orgForm.contact" placeholder="请输入联系人" maxlength="32" />
            </el-form-item>
          </el-col>
          <!-- 联系电话 -->
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="orgForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 联系邮箱 -->
          <el-col :span="12">
            <el-form-item label="联系邮箱">
              <el-input v-model="orgForm.email" placeholder="请输入联系邮箱" />
            </el-form-item>
          </el-col>
          <!-- 统一社会信用代码 -->
          <el-col :span="12">
            <el-form-item label="统一社会信用代码">
              <el-input v-model="orgForm.creditCode" placeholder="请输入信用代码" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 营业执照 -->
          <el-col :span="12">
            <el-form-item label="营业执照">
              <el-input v-model="orgForm.businessLicense" placeholder="请输入营业执照路径" maxlength="512" />
            </el-form-item>
          </el-col>
          <!-- 代理区域 -->
          <el-col :span="12">
            <el-form-item label="代理区域">
              <el-input v-model="orgForm.agentArea" placeholder="请输入代理区域（经销商）" maxlength="64" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 代理产品线 -->
          <el-col :span="12">
            <el-form-item label="代理产品线">
              <el-input v-model="orgForm.agentProductLine" placeholder="请输入代理产品线" maxlength="256" />
            </el-form-item>
          </el-col>
          <!-- 医院等级 -->
          <el-col :span="12">
            <el-form-item label="医院等级">
              <el-select v-model="orgForm.hospitalLevel" placeholder="请选择医院等级" clearable style="width: 100%">
                <el-option v-for="item in HOSPITAL_LEVEL_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 医院类型 -->
          <el-col :span="12">
            <el-form-item label="医院类型">
              <el-select v-model="orgForm.hospitalType" placeholder="请选择医院类型" clearable style="width: 100%">
                <el-option v-for="item in HOSPITAL_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 机构状态 -->
          <el-col :span="12">
            <el-form-item label="机构状态">
              <el-select v-model="orgForm.status" placeholder="请选择机构状态" clearable style="width: 100%">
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
                v-model="orgForm.remark"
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

  <!-- 机构详情弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    title="机构详情"
    :subtitle="viewingOrg?.orgName || ''"
    width="560px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="org-detail-dialog-shell" v-if="viewingOrg">
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">机构编码</span>
            <span class="detail-value mono">{{ viewingOrg.orgCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">机构名称</span>
            <span class="detail-value strong">{{ viewingOrg.orgName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">机构类型</span>
            <span class="detail-value">{{ viewingOrg.orgTypeName || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">所属地区</span>
            <span class="detail-value">{{ viewingOrg.areaName || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">联系人</span>
            <span class="detail-value">{{ viewingOrg.contact || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">联系电话</span>
            <span class="detail-value mono">{{ viewingOrg.phone || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">联系邮箱</span>
            <span class="detail-value mono">{{ viewingOrg.email || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">统一社会信用代码</span>
            <span class="detail-value mono">{{ viewingOrg.creditCode || '-' }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingOrg.address">
        <div class="detail-section-title">详细地址</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingOrg.address }}
          </span>
        </div>
      </div>

      <div class="detail-section" v-if="viewingOrg.agentArea || viewingOrg.agentProductLineNames">
        <div class="detail-section-title">代理信息</div>
        <div class="detail-grid-2">
          <div class="detail-item" v-if="viewingOrg.agentArea">
            <span class="detail-label">代理区域</span>
            <span class="detail-value">{{ viewingOrg.agentArea }}</span>
          </div>
          <div class="detail-item" v-if="viewingOrg.agentProductLineNames">
            <span class="detail-label">代理产品线</span>
            <span class="detail-value">{{ viewingOrg.agentProductLineNames }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingOrg.hospitalLevelName || viewingOrg.hospitalTypeName">
        <div class="detail-section-title">医院信息</div>
        <div class="detail-grid-2">
          <div class="detail-item" v-if="viewingOrg.hospitalLevelName">
            <span class="detail-label">医院等级</span>
            <span class="detail-value">{{ viewingOrg.hospitalLevelName }}</span>
          </div>
          <div class="detail-item" v-if="viewingOrg.hospitalTypeName">
            <span class="detail-label">医院类型</span>
            <span class="detail-value">{{ viewingOrg.hospitalTypeName }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingOrg.remark">
        <div class="detail-section-title">备注说明</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingOrg.remark }}
          </span>
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-title">时间记录</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ viewingOrg.createTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间</span>
            <span class="detail-value mono">{{ viewingOrg.updateTime }}</span>
          </div>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Edit,
  Delete,
  Switch,
  View,
  Plus,
  OfficeBuilding,
  CircleCheck,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import { orgList, orgDetail, orgCreate, orgUpdate, orgDelete, orgChangeStatus, type OrgVO, type CreateOrgDTO, type UpdateOrgDTO } from '@/api/org'
import { ORG_TYPE_OPTIONS, HOSPITAL_LEVEL_OPTIONS, HOSPITAL_TYPE_OPTIONS } from '@/utils/dict'

// ========== 数据类型（对齐接口文档 OrgVO，定义在 @/api/org） ==========
interface OrgForm {
  orgName: string
  orgType: string
  areaId: string
  address: string
  contact: string
  phone: string
  email: string
  creditCode: string
  businessLicense: string
  agentArea: string
  agentProductLine: string
  hospitalLevel: string
  hospitalType: string
  status: number | null
  remark: string
}

// ========== 状态 ==========
const loading = ref(false)
const searchText = ref('')
const filterOrgType = ref<string | undefined>()
const filterStatus = ref<number | undefined>()
const tableRef = ref()

const orgDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const orgFormRef = ref<FormInstance>()
const editingOrg = ref<OrgVO | null>(null)
const viewingOrg = ref<OrgVO | null>(null)

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const orgForm = ref<OrgForm>({
  orgName: '',
  orgType: '',
  areaId: '',
  address: '',
  contact: '',
  phone: '',
  email: '',
  creditCode: '',
  businessLicense: '',
  agentArea: '',
  agentProductLine: '',
  hospitalLevel: '',
  hospitalType: '',
  status: 1,
  remark: '',
})

// ========== 机构列表数据 ==========
const orgs = ref<OrgVO[]>([])

// ========== 统计数据（Stats） ==========
const stats = computed(() => [
  { label: '机构总数', value: orgs.value.length.toString(), icon: OfficeBuilding },
  { label: '生产厂家', value: orgs.value.filter(o => o.orgType === 'manufacturer').length.toString(), icon: CircleCheck },
  { label: '经销商', value: orgs.value.filter(o => o.orgType === 'distributor').length.toString(), icon: CircleCheck },
  { label: '已禁用', value: orgs.value.filter(o => o.status === 0).length.toString(), icon: Delete },
])

// ========== 筛选项配置 ==========
const filterSelects = [
  {
    modelKey: 'orgType',
    placeholder: '机构类型',
    options: ORG_TYPE_OPTIONS,
  },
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
  if (key === 'orgType') filterOrgType.value = value
  if (key === 'status') filterStatus.value = value
}

// ========== 计算属性 ==========

const paginatedOrgs = computed(() => {
  return orgs.value
})

// ========== 工具函数 ==========
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '--'
  return dateStr.slice(0, 10)
}

const getAvatarBg = (name: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585', '#20b2aa', '#f08080']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getAvatarText = (name: string): string => {
  if (!name) return '?'
  return name.length >= 2 ? name.slice(0, 2) : name[0]
}

// ========== 方法 ==========
const loadData = async () => {
  loading.value = true
  try {
    const res = await orgList({
      pageNum: pageInfo.currentPage,
      pageSize: pageInfo.pageSize,
      orgName: searchText.value.trim() || undefined,
      orgType: filterOrgType.value,
      status: filterStatus.value,
    })
    orgs.value = res.records || []
    pageInfo.totalCount = res.total || 0
  } catch {
    // error handled by http interceptor
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  searchText.value = ''
  filterOrgType.value = undefined
  filterStatus.value = undefined
  pageInfo.currentPage = 1
  // watch will trigger loadData()
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
  // watch will trigger loadData()
}

const handleCurrentChange = (_row: OrgVO | null) => {
  // 机构管理暂不做右侧详情联动
}

const handleCreate = () => {
  editingOrg.value = null
  orgForm.value = {
    orgName: '',
    orgType: '',
    areaId: '',
    address: '',
    contact: '',
    phone: '',
    email: '',
    creditCode: '',
    businessLicense: '',
    agentArea: '',
    agentProductLine: '',
    hospitalLevel: '',
    hospitalType: '',
    status: 1,
    remark: '',
  }
  orgDialogVisible.value = true
}

const handleEdit = (org: OrgVO) => {
  editingOrg.value = org
  orgForm.value = {
    orgName: org.orgName,
    orgType: org.orgType,
    areaId: org.areaId ? String(org.areaId) : '',
    address: org.address,
    contact: org.contact,
    phone: org.phone,
    email: org.email,
    creditCode: org.creditCode,
    businessLicense: org.businessLicense,
    agentArea: org.agentArea,
    agentProductLine: org.agentProductLine,
    hospitalLevel: org.hospitalLevel,
    hospitalType: org.hospitalType,
    status: org.status,
    remark: org.remark,
  }
  orgDialogVisible.value = true
}

const handleView = async (org: OrgVO) => {
  try {
    const res = await orgDetail(org.id)
    viewingOrg.value = res
    detailDialogVisible.value = true
  } catch {
    // error handled by http interceptor
  }
}

const handleClose = () => {
  orgDialogVisible.value = false
  editingOrg.value = null
}

const handleSave = async () => {
  if (!orgFormRef.value) return
  await orgFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingOrg.value) {
          const data: UpdateOrgDTO = {
            orgName: orgForm.value.orgName,
            orgType: orgForm.value.orgType,
            areaId: orgForm.value.areaId ? Number(orgForm.value.areaId) : undefined,
            address: orgForm.value.address,
            contact: orgForm.value.contact,
            phone: orgForm.value.phone,
            email: orgForm.value.email,
            creditCode: orgForm.value.creditCode,
            businessLicense: orgForm.value.businessLicense,
            agentArea: orgForm.value.agentArea,
            agentProductLine: orgForm.value.agentProductLine,
            hospitalLevel: orgForm.value.hospitalLevel,
            hospitalType: orgForm.value.hospitalType,
            status: orgForm.value.status ?? 1,
            remark: orgForm.value.remark,
          }
          await orgUpdate(editingOrg.value.id, data)
          ElMessage.success('修改成功')
        } else {
          const data: CreateOrgDTO = {
            orgName: orgForm.value.orgName,
            orgType: orgForm.value.orgType,
            areaId: orgForm.value.areaId ? Number(orgForm.value.areaId) : undefined,
            address: orgForm.value.address,
            contact: orgForm.value.contact,
            phone: orgForm.value.phone,
            email: orgForm.value.email,
            creditCode: orgForm.value.creditCode,
            businessLicense: orgForm.value.businessLicense,
            agentArea: orgForm.value.agentArea,
            agentProductLine: orgForm.value.agentProductLine,
            hospitalLevel: orgForm.value.hospitalLevel,
            hospitalType: orgForm.value.hospitalType,
            remark: orgForm.value.remark,
          }
          await orgCreate(data)
          ElMessage.success('创建成功')
        }
        orgDialogVisible.value = false
        loadData()
      } catch {
        // error handled by http interceptor
      }
    }
  })
}

const handleDelete = async (org: OrgVO) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除机构「${org.orgName}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    await orgDelete(org.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    // user cancel or error
  }
}

const handleToggleStatus = async (org: OrgVO) => {
  const newStatus = org.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}机构「${org.orgName}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    await orgChangeStatus(org.id, newStatus)
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel or error
  }
}

// ========== 校验规则 ==========
const orgRules: FormRules = {
  orgName: [{ required: true, message: '请输入机构名称', trigger: 'blur' }],
}

// ========== 监听搜索和筛选变化 ==========
watch([searchText, filterOrgType, filterStatus], () => {
  pageInfo.currentPage = 1
})

watch(() => pageInfo.currentPage, () => {
  loadData()
})

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 机构信息列 ──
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

// ── 详情弹窗内部 ──
.org-detail-dialog-shell {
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

// ── 弹窗 ──
.org-dialog-shell {
  padding: 8px 0;
}
</style>
