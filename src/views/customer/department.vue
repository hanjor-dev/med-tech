<template>
  <list-template
    page-class="hospital-dept"
    hero-eyebrow="基础数据"
    hero-title="医院科室"
    hero-desc="系统级科室字典，供订单等业务模块使用。科室编码（HDEPT-XXX）由系统自动生成，全局唯一。"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索科室名称..."
    :filter-selects="filterSelects"
    filter-create-label="新建科室"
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
            <div class="card-title">科室列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="paginatedDepartments"
            highlight-current-row
            @current-change="handleCurrentChange"
            :row-class-name="getRowClassName"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <!-- 科室信息列 -->
            <el-table-column label="科室信息" min-width="200">
              <template #default="{ row }">
                <div class="dept-info-cell">
                  <div class="dept-avatar" :style="{ background: getAvatarBg(row.name) }">
                    {{ getAvatarText(row.name) }}
                  </div>
                  <div class="dept-detail">
                    <div class="role-name">{{ row.name }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.code }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 排序 -->
            <el-table-column label="排序" width="80" align="center">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.sort ?? 0 }}</span>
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

    <!-- Detail Panel -->
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedDept }">
        <div v-if="!selectedDept" class="detail-empty">
          <el-empty description="请从左侧选择一个科室" :image-size="80" />
        </div>

        <el-card v-if="selectedDept" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">科室详情</div>
            </div>
          </template>

          <div class="role-detail">
            <div class="detail-header">
              <div class="detail-role-name">{{ selectedDept.name }}</div>
              <span class="status-badge"
                :class="selectedDept.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedDept.statusName }}
              </span>
            </div>

            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">
              {{ selectedDept.code }}
            </span>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">排序</p>
                <p class="detail-value">{{ selectedDept.sort ?? 0 }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">创建时间</p>
                <p class="detail-value">{{ formatDate(selectedDept.createTime) }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">更新时间</p>
                <p class="detail-value">{{ formatDate(selectedDept.updateTime) }}</p>
              </div>
            </div>
            <div class="detail-item" v-if="selectedDept.remark">
              <p class="detail-label">备注</p>
              <p class="detail-value">{{ selectedDept.remark }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedDept)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleView(selectedDept)">
                <el-icon><View /></el-icon>查看详情
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </list-template>

  <!-- 新建/编辑科室弹窗 -->
  <dialog-modal
    v-model="deptDialogVisible"
    :title="editingDept ? '编辑科室' : '新建科室'"
    subtitle="配置科室基本信息"
    width="560px"
    @modal-close="deptDialogVisible = false"
    @modal-confirm="handleSaveDept"
  >
    <div class="dept-dialog-shell">
      <el-form :model="deptForm" label-position="top" :rules="deptRules" ref="deptFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="科室名称" prop="name">
              <el-input v-model="deptForm.name" placeholder="请输入科室名称" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number
                v-model="deptForm.sort"
                :min="0"
                :precision="0"
                placeholder="数字越小越靠前"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                v-model="deptForm.remark"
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

  <!-- 科室详情弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    title="科室详情"
    :subtitle="viewingDept?.name || ''"
    width="520px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="dept-detail-dialog-shell" v-if="viewingDept">
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">科室编码</span>
            <span class="detail-value mono">{{ viewingDept.code }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">科室名称</span>
            <span class="detail-value strong">{{ viewingDept.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">排序</span>
            <span class="detail-value">{{ viewingDept.sort ?? 0 }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="status-badge"
              :class="viewingDept.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
              {{ viewingDept.statusName }}
            </span>
          </div>
        </div>
      </div>
      <div class="detail-section" v-if="viewingDept.remark">
        <div class="detail-section-title">备注说明</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingDept.remark }}
          </span>
        </div>
      </div>
      <div class="detail-section">
        <div class="detail-section-title">时间记录</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ formatDate(viewingDept.createTime) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间</span>
            <span class="detail-value mono">{{ formatDate(viewingDept.updateTime) }}</span>
          </div>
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
  OfficeBuilding,
  CircleCheck,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'

export type DeptCommand = 'edit' | 'view' | 'toggle' | 'delete'

// ========== 数据类型（严格对齐方案文档 hospital_dept 表结构） ==========
interface DeptRecord {
  id: string
  code: string         // hospital_dept_code
  name: string          // hospital_dept_name
  sort: number          // sort
  status: number        // 0=禁用 1=正常
  statusName: string
  remark: string        // remark
  createTime: string    // create_time
  updateTime: string    // update_time
}

interface DeptForm {
  name: string
  sort: number
  remark: string
}

// ========== 状态 ==========
const loading = ref(false)
const searchText = ref('')
const filterStatus = ref<number | undefined>()
const selectedDept = ref<DeptRecord | null>(null)
const tableRef = ref()

const deptDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const deptFormRef = ref<FormInstance>()
const editingDept = ref<DeptRecord | null>(null)
const viewingDept = ref<DeptRecord | null>(null)

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

// ========== Mock 数据（严格对齐方案文档初始化数据 + 扩充） ==========
const departments = ref<DeptRecord[]>([
  { id: '1', code: 'HDEPT-001', name: '骨科',        sort: 1,  status: 1, statusName: '正常', remark: '国家重点科室，脊柱与关节疾病诊疗',    createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '2', code: 'HDEPT-002', name: '口腔科',      sort: 2,  status: 1, statusName: '正常', remark: '颌面整形与口腔疾病治疗',             createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '3', code: 'HDEPT-003', name: '神经外科',    sort: 3,  status: 1, statusName: '正常', remark: '颅脑外伤及神经系统肿瘤手术',         createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '4', code: 'HDEPT-004', name: '心内科',       sort: 4,  status: 1, statusName: '正常', remark: '心血管疾病诊疗与介入治疗',           createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '5', code: 'HDEPT-005', name: '普外科',       sort: 5,  status: 1, statusName: '正常', remark: '肝胆胰脾及胃肠疾病手术',             createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '6', code: 'HDEPT-006', name: '整形科',       sort: 6,  status: 1, statusName: '正常', remark: '美容整形与修复重建',                createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '7', code: 'HDEPT-007', name: '康复科',       sort: 7,  status: 1, statusName: '正常', remark: '术后康复与物理治疗',                 createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '8', code: 'HDEPT-008', name: '影像科',       sort: 8,  status: 1, statusName: '正常', remark: 'CT/MRI/超声影像诊断',               createTime: '2026-01-05 10:00:00', updateTime: '2026-01-05 10:00:00' },
  { id: '9', code: 'HDEPT-009', name: '皮肤科',       sort: 9,  status: 0, statusName: '停用', remark: '暂时停用整合至美容皮肤科',           createTime: '2026-02-10 09:00:00', updateTime: '2026-03-20 14:00:00' },
  { id: '10', code: 'HDEPT-010', name: '眼科',         sort: 10, status: 1, statusName: '正常', remark: '屈光手术与眼整形',                   createTime: '2026-03-01 11:00:00', updateTime: '2026-03-01 11:00:00' },
  { id: '11', code: 'HDEPT-011', name: '麻醉科',      sort: 11, status: 1, statusName: '正常', remark: '手术麻醉与重症监护',                 createTime: '2026-03-05 15:00:00', updateTime: '2026-03-05 15:00:00' },
  { id: '12', code: 'HDEPT-012', name: '急诊科',      sort: 0,  status: 1, statusName: '正常', remark: '24小时急诊急救与创伤处理',           createTime: '2026-03-10 08:00:00', updateTime: '2026-03-10 08:00:00' },
])

const deptForm = ref<DeptForm>({
  name: '',
  sort: 0,
  remark: '',
})

// ========== 筛选配置 ==========
const filterSelects = [
  {
    modelKey: 'status',
    placeholder: '状态',
    options: [
      { label: '正常', value: 1 },
      { label: '停用', value: 0 },
    ],
  },
]

const onFilterChange = (key: string, value: any) => {
  if (key === 'status') filterStatus.value = value
}

// ========== 计算属性 ==========
const stats = computed(() => [
  {
    label: '科室总数',
    value: departments.value.length.toString(),
    icon: OfficeBuilding,
  },
  {
    label: '正常科室',
    value: departments.value.filter(d => d.status === 1).length.toString(),
    icon: CircleCheck,
  },
  {
    label: '已停用',
    value: departments.value.filter(d => d.status === 0).length.toString(),
    icon: OfficeBuilding,
  },
  {
    label: '本月新增',
    value: departments.value.filter(d => {
      const t = new Date(d.createTime)
      const n = new Date()
      return t.getMonth() === n.getMonth() && t.getFullYear() === n.getFullYear()
    }).length.toString(),
    icon: Plus,
  },
])

const filteredDepartments = computed(() => {
  const s = searchText.value.trim().toLowerCase()
  return departments.value
    .filter((d) => {
      const matchSearch = !s || d.name.toLowerCase().includes(s) || d.code.toLowerCase().includes(s)
      const matchStatus = filterStatus.value === undefined || d.status === filterStatus.value
      return matchSearch && matchStatus
    })
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
})

const paginatedDepartments = computed(() => {
  const start = ((pageInfo.currentPage ?? 1) - 1) * (pageInfo.pageSize ?? 10)
  const end = start + (pageInfo.pageSize ?? 10)
  return filteredDepartments.value.slice(start, end)
})

// ========== 工具函数 ==========
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '--'
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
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
const loadData = () => {
  loading.value = false
  pageInfo.totalCount = filteredDepartments.value.length
  if (!selectedDept.value && filteredDepartments.value.length > 0) {
    selectedDept.value = filteredDepartments.value[0]
    tableRef.value?.setCurrentRow(filteredDepartments.value[0])
  }
}

const handleReset = () => {
  searchText.value = ''
  filterStatus.value = undefined
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
}

const handleCurrentChange = (row: DeptRecord | null) => {
  selectedDept.value = row
}

const getRowClassName = ({ row }: { row: DeptRecord }) => {
  return selectedDept.value?.id === row.id ? 'selected-row' : ''
}

const handleCommand = (command: DeptCommand, row: DeptRecord) => {
  switch (command) {
    case 'edit': handleEdit(row); break
    case 'view': handleView(row); break
    case 'toggle': handleToggleStatus(row); break
    case 'delete': handleDelete(row); break
  }
}

const handleDropdownCommand = (cmd: string, row: DeptRecord) => {
  handleCommand(cmd as DeptCommand, row)
}

const handleCreate = () => {
  editingDept.value = null
  deptForm.value = { name: '', sort: 0, remark: '' }
  deptDialogVisible.value = true
}

const handleEdit = (dept: DeptRecord) => {
  editingDept.value = dept
  deptForm.value = {
    name: dept.name,
    sort: dept.sort ?? 0,
    remark: dept.remark,
  }
  deptDialogVisible.value = true
}

const handleView = (dept: DeptRecord) => {
  viewingDept.value = dept
  detailDialogVisible.value = true
}

const handleSaveDept = async () => {
  if (!deptFormRef.value) return
  await deptFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingDept.value) {
          const idx = departments.value.findIndex(d => d.id === editingDept.value!.id)
          if (idx !== -1) {
            departments.value[idx] = {
              ...departments.value[idx],
              name: deptForm.value.name,
              sort: deptForm.value.sort,
              remark: deptForm.value.remark,
              updateTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
            }
          }
          ElMessage.success('修改成功')
        } else {
          const newId = String(departments.value.length + 1)
          const newCode = 'HDEPT-' + String(departments.value.length + 1).padStart(3, '0')
          departments.value.unshift({
            id: newId,
            code: newCode,
            name: deptForm.value.name,
            sort: deptForm.value.sort,
            status: 1,
            statusName: '正常',
            remark: deptForm.value.remark,
            createTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
            updateTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
          })
          ElMessage.success('创建成功')
        }
        deptDialogVisible.value = false
        loadData()
      } catch {
        // error handled by interceptor
      }
    }
  })
}

const handleDelete = async (dept: DeptRecord) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除科室「${dept.name}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    departments.value = departments.value.filter(d => d.id !== dept.id)
    ElMessage.success('删除成功')
    if (selectedDept.value?.id === dept.id) {
      const remaining = filteredDepartments.value.filter(d => d.id !== dept.id)
      selectedDept.value = remaining[0] || null
      if (remaining[0]) {
        tableRef.value?.setCurrentRow(remaining[0])
      }
    }
    loadData()
  } catch {
    // user cancel
  }
}

const handleToggleStatus = async (dept: DeptRecord) => {
  const newStatus = dept.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}科室「${dept.name}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    const idx = departments.value.findIndex(d => d.id === dept.id)
    if (idx !== -1) {
      departments.value[idx] = {
        ...departments.value[idx],
        status: newStatus,
        statusName: newStatus === 1 ? '正常' : '停用',
        updateTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
      }
    }
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel
  }
}

// ========== 校验规则 ==========
const deptRules: FormRules = {
  name: [{ required: true, message: '请输入科室名称', trigger: 'blur' }],
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── Dept 特有样式 ──
.dept-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .dept-avatar {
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

  .dept-detail {
    min-width: 0;
  }
}

.action-btns {
  display: flex;
  align-items: center;
  gap: 0;
}

// ── 详情弹窗内部 ──
.dept-detail-dialog-shell {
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
.dept-dialog-shell {
  padding: 8px 0;
}
</style>
