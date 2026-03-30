<template>
  <list-template page-class="resource" hero-eyebrow="系统管理" hero-title="资源权限管理" hero-desc="管理系统菜单结构和功能权限，维护系统功能入口"
    :stats="stats" filter-searchable filter-search-placeholder="搜索角色名称、编码…" :filter-selects="filterSelects"
    @filter-search="searchText = $event" @filter-reset="handleReset" @filter-create="handleCreate"
    @filter-change="onFilterChange">

    <div class="resource-page-body">
      <!-- 视图切换（卡片外，分段按钮） -->
      <div class="resource-view-toggle" role="tablist" aria-label="资源视图切换">
        <button type="button" role="tab" :aria-selected="activeTab === 'menu'" class="resource-view-toggle__btn"
          :class="{ 'is-active': activeTab === 'menu' }" @click="activeTab = 'menu'">
          菜单权限
        </button>
        <button type="button" role="tab" :aria-selected="activeTab === 'function'" class="resource-view-toggle__btn"
          :class="{ 'is-active': activeTab === 'function' }" @click="activeTab = 'function'">
          功能权限
        </button>
      </div>
      <!-- 菜单权限 -->
      <div v-show="activeTab === 'menu'" class="page-body-panel">
        <el-card>
          <template #header>
            <div class="card-header">
              <span class="card-title">菜单结构</span>
            </div>
          </template>

          <div class="menu-list-wrap">
            <el-table :data="tableMenus" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" row-key="id"
              default-expand-all :header-cell-style="{ background: '#f9fafb' }" class="resource-menu-table">
              <el-table-column label="菜单名称" min-width="100">
                <template #default="{ row }">
                  <div class="resource-menu-name-cell">
                    <i class="iconfont" style="color: #2f5bff">&#xe641;</i>
                    <span class="resource-menu-name-cell__label">{{ row.name }}</span>
                    <span v-if="row.children?.length" class="resource-menu-name-cell__count">{{ row.children.length
                    }}</span>
                    <el-tag v-if="row.icon" size="small" effect="plain">{{ row.icon }}</el-tag>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="排序" prop="sort" min-width="80" align="center" />
              <el-table-column label="菜单路径" prop="path" min-width="100" show-overflow-tooltip />
              <el-table-column label="状态" min-width="100">
                <template #default="{ row }">
                  <div class="status-cell">
                    <el-switch v-model="row.enabled" @change="handleToggleFunctionStatus(row.id)" />
                    <span class="status-badge" :class="row.enabled ? 'status-badge--active' : 'status-badge--inactive'">
                      {{ row.enabled ? '启用' : '禁用' }}
                    </span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <div class="table-actions">
                    <el-button text :icon="Edit" @click="handleEditMenu(row)" />
                    <el-button text :icon="Delete" style="color: #f56c6c" @click="handleDeleteMenu(row.id)" />
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </div>
      <!-- 功能权限 -->
      <div v-show="activeTab === 'function'" class="page-body-panel">
        <el-card class="function-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">功能权限列表</span>
            </div>
          </template>

          <el-table :data="groupedFilteredFunctions" :span-method="functionPermissionSpanMethod"
            :row-class-name="functionPermissionRowClassName">
            <el-table-column label="功能名称" min-width="160">
              <template #default="{ row }">
                <span v-if="row.isGroup" class="function-group-title">{{ row.groupName }} ({{ row.groupCount }})</span>
                <span v-else>{{ row.name }}</span>
              </template>
            </el-table-column>
            <el-table-column label="功能编码" min-width="150">
              <template #default="{ row }">
                <el-tag v-if="!row.isGroup" size="small" effect="plain">{{ row.code }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="所属模块" prop="module" width="120" />
            <el-table-column label="功能描述" prop="description" min-width="200" show-overflow-tooltip />
            <el-table-column label="创建时间" prop="createTime" width="150" />
            <el-table-column label="状态" width="140">
              <template #default="{ row }">
                <div v-if="!row.isGroup" class="status-cell">
                  <el-switch v-model="row.enabled" @change="handleToggleFunctionStatus(row.id)" />
                  <span class="status-badge" :class="row.enabled ? 'status-badge--active' : 'status-badge--inactive'">
                    {{ row.enabled ? '启用' : '禁用' }}
                  </span>
                  <!-- <el-tag :class="['permission-status-tag', row.enabled ? 'is-enabled' : 'is-disabled']" size="small">
                    {{ row.enabled ? '启用' : '禁用' }}
                  </el-tag> -->
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <div v-if="!row.isGroup" class="table-actions">
                  <el-button text :icon="Edit" @click="handleEditFunction(row)" />
                  <el-button text :icon="Delete" @click="handleDeleteFunction(row.id)" style="color: #f56c6c" />
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </list-template>
  <!-- Menu Dialog -->
  <dialog-modal v-model="menuDialogVisible" :title="editingMenu ? '编辑菜单' : '新增菜单'" subtitle="用于配置导航入口、路由路径与菜单显示状态"
    width="600px" @modal-close="menuDialogVisible = false" @modal-confirm="handleSaveMenu">
    <div class="menu-dialog-shell">
      <el-form :model="menuForm" label-position="top" :rules="menuRules" ref="menuFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="菜单名称" prop="name">
              <el-input v-model="menuForm.name" placeholder="请输入菜单名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单路径" prop="path">
              <el-input v-model="menuForm.path" placeholder="/example" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上级菜单" prop="parentId">
              <el-select v-model="menuForm.parentId" placeholder="选择上级菜单" style="width: 100%">
                <el-option label="根菜单（一级菜单）" value="root" />
                <el-option v-for="menu in parentMenus" :key="menu.id" :label="menu.name" :value="menu.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单图标" prop="icon">
              <el-input v-model="menuForm.icon" placeholder="LayoutDashboard" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序号" prop="sort">
              <el-input-number v-model="menuForm.sort" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-switch v-model="menuForm.enabled" active-text="启用" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>
  <!-- Function Dialog -->
  <dialog-modal v-model="functionDialogVisible" :title="editingFunction ? '编辑功能权限' : '新增功能权限'"
    subtitle="用于配置模块功能编码、描述与权限状态" width="600px" @modal-close="functionDialogVisible = false"
    @modal-confirm="handleSaveFunction">
    <div class="menu-dialog-shell">
      <el-form :model="functionForm" label-position="top" :rules="functionRules" ref="functionFormRef"
        class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="功能名称" prop="name">
              <el-input v-model="functionForm.name" placeholder="请输入功能名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="功能编码" prop="code">
              <el-input v-model="functionForm.code" placeholder="module:action" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属模块" prop="module">
              <el-select v-model="functionForm.module" placeholder="选择所属模块" style="width: 100%">
                <el-option label="订单管理" value="订单管理" />
                <el-option label="工单管理" value="工单管理" />
                <el-option label="系统设置" value="系统设置" />
                <el-option label="数据分析" value="数据分析" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-switch v-model="functionForm.enabled" active-text="启用" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="功能描述">
              <el-input v-model="functionForm.description" placeholder="请输入功能描述" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Edit,
  Delete,
  FolderOpened,
  Operation,
} from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import listTemplate from '@/components/listTemplate.vue'
export interface Menu {
  id: string
  name: string
  path: string
  icon: string
  parentId: string | null
  sort: number
  enabled: boolean
  children?: Menu[]
}

export interface FunctionPermission {
  id: string
  name: string
  code: string
  module: string
  description: string
  enabled: boolean
  createTime: string
}
interface FunctionPermissionTableRow extends Partial<FunctionPermission> {
  isGroup?: boolean
  groupName?: string
  groupCount?: number
}

export interface MenuForm {
  name: string
  path: string
  icon: string
  parentId: string
  sort: number
  enabled: boolean
}

export interface FunctionForm {
  name: string
  code: string
  module: string
  description: string
  enabled: boolean
}
// ========== Data ==========
const activeTab = ref('menu')
const searchText = ref('')
const expandedMenus = ref<string[]>(['1', '2', '3', '4'])
const menuDialogVisible = ref(false)
const functionDialogVisible = ref(false)
const menuFormRef = ref<FormInstance>()
const functionFormRef = ref<FormInstance>()

const editingMenu = ref<Menu | null>(null)
const editingFunction = ref<FunctionPermission | null>(null)

const menuForm = ref<MenuForm>({
  name: '',
  path: '',
  icon: '',
  parentId: 'root',
  sort: 1,
  enabled: true
})

const functionForm = ref<FunctionForm>({
  name: '',
  code: '',
  module: '',
  description: '',
  enabled: true
})

const filterSelects = [
  {
    modelKey: 'status',
    placeholder: '全部状态',
    options: [
      { label: '全部状态', value: '' },
      { label: '启用', value: '1' },
      { label: '停用', value: '0' },
    ]
  }
]

const filterValues = ref<Record<string, string>>({})

// 菜单数据
const menus = ref<Menu[]>([
  {
    id: '1',
    name: '首页',
    path: '/dashboard',
    icon: 'LayoutDashboard',
    parentId: null,
    sort: 1,
    enabled: true
  },
  {
    id: '2',
    name: '订单管理',
    path: '/orders',
    icon: 'ShoppingCart',
    parentId: null,
    sort: 2,
    enabled: true,
  },
  {
    id: '3',
    name: '工单管理',
    path: '/work-orders',
    icon: 'Wrench',
    parentId: null,
    sort: 3,
    enabled: true
  },
  {
    id: '4',
    name: '权限配置',
    path: '/permissions',
    icon: 'Shield',
    parentId: null,
    sort: 4,
    enabled: true,
    children: [
      { id: '4-1', name: '资源管理', path: '/permissions/resources', icon: '', parentId: '4', sort: 1, enabled: true },
      { id: '4-2', name: '角色管理', path: '/permissions/roles', icon: '', parentId: '4', sort: 2, enabled: true }
    ]
  }
])

// 功能权限数据
const functions = ref<FunctionPermission[]>([
  { id: '1', name: '查看订单', code: 'order:view', module: '订单管理', description: '查看订单列表和详情', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '2', name: '创建订单', code: 'order:create', module: '订单管理', description: '创建新的订单', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '3', name: '编辑订单', code: 'order:edit', module: '订单管理', description: '编辑现有订单', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '4', name: '删除订单', code: 'order:delete', module: '订单管理', description: '删除订单', enabled: false, createTime: '2024-01-15 10:30' },
  { id: '5', name: '导出订单', code: 'order:export', module: '订单管理', description: '导出订单数据', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '6', name: '查看工单', code: 'workorder:view', module: '工单管理', description: '查看工单列表和详情', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '7', name: '创建工单', code: 'workorder:create', module: '工单管理', description: '创建新的工单', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '8', name: '分配工单', code: 'workorder:assign', module: '工单管理', description: '分配工单给技术人员', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '9', name: '关闭工单', code: 'workorder:close', module: '工单管理', description: '关闭已完成的工单', enabled: false, createTime: '2024-01-15 10:30' },
  { id: '10', name: '用户管理', code: 'system:user', module: '系统设置', description: '管理系统用户', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '11', name: '角色管理', code: 'system:role', module: '系统设置', description: '管理系统角色', enabled: true, createTime: '2024-01-15 10:30' },
  { id: '12', name: '权限管理', code: 'system:permission', module: '系统设置', description: '管理系统权限', enabled: true, createTime: '2024-01-15 10:30' }
])

// 表单验证规则
const menuRules: FormRules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  path: [{ required: true, message: '请输入菜单路径', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序号', trigger: 'blur' }]
}

const functionRules: FormRules = {
  name: [{ required: true, message: '请输入功能名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入功能编码', trigger: 'blur' }],
  module: [{ required: true, message: '请选择所属模块', trigger: 'change' }]
}

// ========== Computed ==========
const stats = computed(() => [
  {
    label: '一级菜单',
    value: menus.value.filter(m => !m.parentId).length,
    icon: FolderOpened,
    color: '#409eff'
  },
  {
    label: '二级菜单',
    value: menus.value.reduce((sum, m) => sum + (m.children?.length || 0), 0),
    icon: FolderOpened,
    color: '#67c23a'
  },
  {
    label: '功能权限',
    value: functions.value.length,
    icon: Operation,
    color: '#e6a23c'
  },
  {
    label: '已启用',
    value: functions.value.filter(f => f.enabled).length,
    icon: Operation,
    color: '#67c23a'
  }
])

const parentMenus = computed(() => menus.value.filter(m => !m.parentId))

const tableMenus = computed(() => {
  if (!searchText.value) return menus.value
  const search = searchText.value.toLowerCase()
  const filter = (list: Menu[]): Menu[] =>
    list
      .filter(m => m.name.toLowerCase().includes(search) || m.path.toLowerCase().includes(search))
      .map(m => ({ ...m, children: m.children ? filter(m.children) : undefined }))
  return filter(menus.value)
})

const filteredFunctions = computed(() => {
  if (!searchText.value) return functions.value
  const search = searchText.value.toLowerCase()
  return functions.value.filter(
    func =>
      func.name.toLowerCase().includes(search) ||
      func.code.toLowerCase().includes(search) ||
      func.module.toLowerCase().includes(search)
  )
})
const groupedFilteredFunctions = computed<FunctionPermissionTableRow[]>(() => {
  const moduleMap = new Map<string, FunctionPermission[]>()
  filteredFunctions.value.forEach((item) => {
    const list = moduleMap.get(item.module) || []
    list.push(item)
    moduleMap.set(item.module, list)
  })

  const rows: FunctionPermissionTableRow[] = []
  moduleMap.forEach((items, moduleName) => {
    rows.push({
      isGroup: true,
      groupName: moduleName,
      groupCount: items.length
    })
    rows.push(...items)
  })
  return rows
})

// ========== Methods ==========
const toggleMenu = (menuId: string) => {
  const index = expandedMenus.value.indexOf(menuId)
  if (index > -1) {
    expandedMenus.value.splice(index, 1)
  } else {
    expandedMenus.value.push(menuId)
  }
}

const handleCreateMenu = () => {
  editingMenu.value = null
  menuForm.value = {
    name: '',
    path: '',
    icon: '',
    parentId: 'root',
    sort: 1,
    enabled: true
  }
  menuDialogVisible.value = true
}

const handleReset = () => {
  searchText.value = ''
  filterValues.value = {}
}

const handleCreate = () => {
  if (activeTab.value === 'menu') {
    handleCreateMenu()
  } else {
    handleCreateFunction()
  }
}

const onFilterChange = (key: string, value: string) => {
  filterValues.value[key] = value
}

const handleEditMenu = (menu: Menu) => {
  editingMenu.value = menu
  menuForm.value = {
    name: menu.name,
    path: menu.path,
    icon: menu.icon,
    parentId: menu.parentId || 'root',
    sort: menu.sort,
    enabled: menu.enabled
  }
  menuDialogVisible.value = true
}

const handleDeleteMenu = async (menuId: string) => {
  try {
    await ElMessageBox.confirm('确定要删除此菜单吗？', '提示', {
      type: 'error',
      customClass: 'auth-confirm-dialog auth-confirm-dialog--danger'
    })
    // TODO: 实现删除逻辑
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleSaveMenu = async () => {
  if (!menuFormRef.value) return
  await menuFormRef.value.validate((valid) => {
    if (valid) {
      // TODO: 保存菜单逻辑
      ElMessage.success(editingMenu.value ? '修改成功' : '创建成功')
      menuDialogVisible.value = false
    }
  })
}

const handleCreateFunction = () => {
  editingFunction.value = null
  functionForm.value = {
    name: '',
    code: '',
    module: '',
    description: '',
    enabled: true
  }
  functionDialogVisible.value = true
}

const handleEditFunction = (func: FunctionPermission) => {
  editingFunction.value = func
  functionForm.value = {
    name: func.name,
    code: func.code,
    module: func.module,
    description: func.description,
    enabled: func.enabled
  }
  functionDialogVisible.value = true
}

const handleDeleteFunction = async (funcId: string) => {
  try {
    await ElMessageBox.confirm('确定要删除此功能权限吗？', '提示', {
      type: 'error',
      customClass: 'auth-confirm-dialog auth-confirm-dialog--danger'
    })
    functions.value = functions.value.filter(f => f.id !== funcId)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleSaveFunction = async () => {
  if (!functionFormRef.value) return
  await functionFormRef.value.validate((valid) => {
    if (valid) {
      // TODO: 保存功能权限逻辑
      ElMessage.success(editingFunction.value ? '修改成功' : '创建成功')
      functionDialogVisible.value = false
    }
  })
}

const handleToggleFunctionStatus = (funcId: string) => {
  const func = functions.value.find(f => f.id === funcId)
  if (func) {
    ElMessage.success(`已${func.enabled ? '启用' : '禁用'}`)
  }
}
const functionPermissionRowClassName = ({ row }: { row: FunctionPermissionTableRow }) => {
  return row.isGroup ? 'function-group-row' : ''
}
const functionPermissionSpanMethod = ({ row, columnIndex }: { row: FunctionPermissionTableRow, columnIndex: number }) => {
  if (row.isGroup) {
    if (columnIndex === 0) return [1, 7]
    return [0, 0]
  }
  return [1, 1]
}
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── Resource 特有样式 ──

.resource-page-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

// 卡片外：分段切换（pill）
.resource-view-toggle {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.04);
}

.resource-view-toggle__btn {
  appearance: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  padding: 8px 18px;
  border-radius: 999px;
  background: transparent;
  transition:
    color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;

  &:hover {
    color: #374151;
  }

  &.is-active {
    color: #111827;
    background: #ffffff;
    box-shadow:
      0 1px 3px rgba(0, 0, 0, 0.08),
      0 4px 12px rgba(47, 91, 255, 0.12);
  }

  &:focus-visible {
    outline: 2px solid rgba(47, 91, 255, 0.45);
    outline-offset: 2px;
  }
}



// 菜单列表（树表「菜单名称」列：与效果图一致 — 展开由表格前缀负责）
.menu-list-wrap {
  .text-muted {
    color: #c0c4cc;
  }
}

.resource-menu-name-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 22px;

  &__icon {
    flex-shrink: 0;
    font-size: 18px;

    &--parent {
      color: #2f5bff;
    }

    &--leaf {
      color: #909399;
      font-size: 16px;
    }
  }

  &__label {
    font-size: 14px;
    color: var(--el-text-color-primary);
    line-height: 1.4;
  }

  &__count {
    margin-left: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 7px;
    font-size: 12px;
    font-weight: 600;
    color: #606266;
    background: #eef0f3;
    border-radius: 999px;
  }
}

.menu-list-wrap :deep(.resource-menu-table) {
  .el-table__row--level-1>.el-table__cell {
    background: rgba(47, 91, 255, 0.045) !important;
  }

  .el-table__row--level-1:hover>.el-table__cell {
    background: rgba(47, 91, 255, 0.07) !important;
  }
}

:deep(.function-group-row) {
  .el-table__cell {
    background: #f5f7fa !important;
    font-weight: 600;
  }
}

.function-group-title {
  font-size: 14px;
  font-weight: 600;
}
</style>
