<template>
  <list-template page-class="role" hero-eyebrow="系统管理" hero-title="角色权限管理" hero-desc="管理系统角色，配置角色功能权限与数据访问范围"
    filter-searchable filter-search-placeholder="搜索角色名称、编码…" :stats="stats" :filter-selects="filterSelects"
    filter-create-label="新建角色" @filter-search="searchText = $event" @filter-reset="handleReset"
    @filter-create="handleCreate" @filter-change="onFilterChange">
    <!-- Table Panel -->
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">角色列表</span>
          </div>
        </template>
        <div class="roles-list-wrap list-table-wrap">
          <el-table ref="tableRef" :data="filteredRoles" highlight-current-row @current-change="handleCurrentChange"
            :row-class-name="getRowClassName" :header-cell-style="{ background: '#f9fafb' }" height="100%">
            <el-table-column label="角色名称" min-width="200">
              <template #default="{ row }">
                <div>
                  <div class="role-name">{{ row.roleName }}</div>
                  <div class="role-description">{{ row.roleDesc }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="角色编码" width="160">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.roleCode }}</span>
              </template>
            </el-table-column>
            <el-table-column label="账户类型" width="120">
              <template #default="{ row }">
                <el-tag :type="row.accountType === 1 ? 'primary' : 'warning'" size="small" effect="plain">{{
                  row.accountTypeName }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="数据范围" width="100">
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.dataScopeName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <span class="status-badge"
                  :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ row.statusName }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="创建时间" width="120">
              <template #default="{ row }">
                <span class="date-text">{{ row.createTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="(cmd: RoleCommand) => handleCommand(cmd, row)">
                  <el-button text :icon="MoreFilled" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="edit">
                        <el-icon>
                          <Edit />
                        </el-icon>编辑角色
                      </el-dropdown-item>
                      <el-dropdown-item command="permissions">
                        <el-icon>
                          <Lock />
                        </el-icon>配置权限
                      </el-dropdown-item>
                      <el-dropdown-item command="toggle" :divided="true">
                        <el-icon>
                          <Switch />
                        </el-icon>{{ row.status === 1 ? '禁用角色' : '启用角色' }}
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <span style="color: #f56c6c">
                          <el-icon>
                            <Delete />
                          </el-icon>删除角色
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>

          <!-- Pagination -->
          <page-box :current-page="currentPage" :page-size="pageSize" :total-count="totalCount"
            @current-change="currentPage = $event" @size-change="pageSize = $event" />
        </div>
      </el-card>
    </div>
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedRole }">
        <!-- 已选角色详情 -->
        <el-card v-if="selectedRole" class="detail-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">角色详情</span>
            </div>
          </template>
          <div class="role-detail">
            <div class="detail-header">
              <span class="detail-role-name">{{ selectedRole.roleName }}</span>
              <span class="status-badge"
                :class="selectedRole.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedRole.statusName }}
              </span>
            </div>
            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">{{ selectedRole.roleCode
              }}</span>
            <div class="detail-item">
              <p class="detail-label">角色描述</p>
              <p class="detail-value">{{ selectedRole.roleDesc || '-' }}</p>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">账户类型</p>
                <p class="detail-value">{{ selectedRole.accountTypeName }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">数据范围</p>
                <p class="detail-value">{{ selectedRole.dataScopeName }}</p>
              </div>
            </div>
            <div class="detail-item">
              <p class="detail-label">创建时间</p>
              <p class="detail-value">{{ selectedRole.createTime }}</p>
            </div>
            <div class="detail-item">
              <p class="detail-label">更新时间</p>
              <p class="detail-value">{{ selectedRole.updateTime }}</p>
            </div>
            <div class="detail-item">
              <p class="detail-label">备注</p>
              <p class="detail-value">{{ selectedRole.remark || '-' }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex:1" @click="handleEdit(selectedRole)">
                <el-icon>
                  <Edit />
                </el-icon>编辑
              </el-button>
              <el-button style="flex:1" @click="handleConfigPermissions(selectedRole)">
                <el-icon>
                  <Lock />
                </el-icon>权限
              </el-button>
            </div>
          </div>
        </el-card>
        <!-- 未选角色空状态 -->
        <div v-else class="detail-empty">
          <el-empty description="请从左侧选择一个角色" :image-size="80" />
        </div>
      </div>
    </div>
  </list-template>

  <!-- Role Form Dialog -->
  <dialog-modal v-model="roleDialogVisible" :title="editingRole ? '编辑角色' : '新建角色'" subtitle="用于配置角色基本信息与数据权限范围"
    width="600px" @modal-close="roleDialogVisible = false" @modal-confirm="handleSaveRole">
    <div class="menu-dialog-shell">
      <el-form :model="roleForm" label-position="top" :rules="roleRules" ref="roleFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="角色名称" prop="roleName">
              <el-input v-model="roleForm.roleName" placeholder="请输入角色名称" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色编码" prop="roleCode">
              <el-input v-model="roleForm.roleCode" placeholder="如: normal_user" maxlength="32" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="账户分类" prop="accountType">
              <el-select v-model="roleForm.accountType" placeholder="选择账户分类" style="width: 100%">
                <el-option v-for="item in accountTypeOptions" :key="item.value" :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据范围">
              <el-select v-model="roleForm.dataScope" placeholder="选择数据范围" style="width: 100%">
                <el-option v-for="item in dataScopeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="角色描述">
              <el-input v-model="roleForm.roleDesc" type="textarea" :rows="3" placeholder="请输入角色描述" maxlength="256"
                show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="roleForm.remark" type="textarea" :rows="2" placeholder="请输入备注信息" maxlength="512"
                show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- Permission Config Dialog -->
  <dialog-modal v-model="permissionDialogVisible" subtitle="勾选该角色可访问的菜单和功能按钮" width="820px"
    @modal-close="permissionDialogVisible = false">
    <template #title>
      <div class="perm-dialog-title">
        配置权限
        <span class="perm-role-tag">{{ selectedRole?.roleName || '' }}</span>
      </div>
    </template>

    <div class="permission-body">
      <!-- LEFT: Tree Panel -->
      <div class="perm-tree-panel">
        <div class="perm-tree-toolbar">
          <el-input v-model="permSearchKeyword" size="default" placeholder="搜索菜单或按钮..." :prefix-icon="Search" clearable
            style="flex:1" />
          <el-button size="default" @click="togglePermTreeExpand">
            {{ permTreeAllExpanded ? '折叠' : '展开' }}
          </el-button>
        </div>

        <el-tree ref="permissionTreeRef" :data="filteredPermTree"
          :props="{ label: 'resourceName', children: 'children' }" node-key="id" show-checkbox
          :default-expand-all="permTreeAllExpanded" @check="onPermCheckChange">
          <template #default="{ data }">
            <span class="perm-node-row">
              <el-tag size="small" :style="{
                background: data.resourceType === 1 ? 'rgba(47,91,255,0.08)' : data.resourceType === 2 ? 'rgba(34,197,94,0.08)' : 'rgba(245,158,11,0.08)',
                color: data.resourceType === 1 ? '#2f5bff' : data.resourceType === 2 ? '#16a34a' : '#b45309',
                border: 'none',
                fontWeight: '600',
                fontSize: '10px',
                padding: '1px 6px',
                borderRadius: '5px',
                flexShrink: '0'
              }">
                {{ data.resourceType === 1 ? '菜单' : data.resourceType === 2 ? '子菜单' : '按钮' }}
              </el-tag>
              <span class="perm-node-label">{{ data.resourceName }}</span>
            </span>
          </template>
        </el-tree>
      </div>

      <!-- RIGHT: Permission Tags Panel -->
      <div class="perm-tags-panel">
        <div class="perm-tags-section">

          <!-- Menus -->
          <div v-if="selectedPermMenuTags.length > 0" style="margin-bottom:14px">
            <div class="perm-section-label">菜单</div>
            <div class="perm-tags-row">
              <el-tag v-for="item in selectedPermMenuTags" :key="item.id" size="small" :style="{
                background: 'rgba(47,91,255,0.08)',
                color: '#2f5bff',
                border: 'none',
                fontWeight: '500',
                marginRight: '6px',
                marginBottom: '6px',
                borderRadius: '6px'
              }">
                {{ item.resourceName }}
              </el-tag>
            </div>
          </div>

          <!-- Sub-menus -->
          <div v-if="selectedPermSubMenuTags.length > 0" style="margin-bottom:14px">
            <div class="perm-section-label">子菜单</div>
            <div class="perm-tags-row">
              <el-tag v-for="item in selectedPermSubMenuTags" :key="item.id" size="small" :style="{
                background: 'rgba(34,197,94,0.08)',
                color: '#16a34a',
                border: 'none',
                fontWeight: '500',
                marginRight: '6px',
                marginBottom: '6px',
                borderRadius: '6px'
              }">
                {{ item.resourceName }}
              </el-tag>
            </div>
          </div>

          <!-- Buttons — horizontal wrap -->
          <div v-if="selectedPermBtnTags.length > 0">
            <div class="perm-section-label">按钮权限</div>
            <div class="perm-btn-wrap">
              <el-tag v-for="item in selectedPermBtnTags" :key="item.id" size="small" :style="{
                background: 'rgba(245,158,11,0.08)',
                color: '#b45309',
                border: 'none',
                fontWeight: '500',
                borderRadius: '6px'
              }">
                {{ item.resourceName }}
              </el-tag>
            </div>
          </div>

          <!-- Empty state -->
          <div
            v-if="selectedPermMenuTags.length === 0 && selectedPermSubMenuTags.length === 0 && selectedPermBtnTags.length === 0"
            class="perm-empty">
            暂未选择任何权限
          </div>

        </div>
      </div>

    </div>

    <template #footer>
      <div class="perm-dialog-footer">
        <span class="perm-footer-stat">
          已选择 <strong style="color:#2f5bff">{{ checkedPermCount }}</strong> 项权限
        </span>
        <div style="display:flex;gap:10px">
          <el-button size="default" @click="permissionDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSavePermissions">保存配置</el-button>
        </div>
      </div>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules, type ElTree } from 'element-plus'
import {
  Search,
  Edit,
  Delete,
  Lock,
  MoreFilled,
  Switch,
} from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import pageBox from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import $axios from '@/utils/http'

// ========== Interface ==========
export interface Role {
  id: number
  roleName: string
  roleCode: string
  roleDesc: string
  accountType: number
  accountTypeName: string
  dataScope: number
  dataScopeName: string
  status: number
  statusName: string
  remark: string
  createTime: string
  updateTime: string
  resourceIds: number[]
}

export type RoleCommand = 'edit' | 'permissions' | 'toggle' | 'delete'

export interface PermissionCategory {
  name: string
  total: number
  granted: number
}

// 资源树节点
export interface ResourceNode {
  id: number
  resourceName: string
  resourceCode: string
  resourceType: number
  resourceTypeName: string
  checked: boolean
  children?: ResourceNode[]
}

// 角色表单
export interface RoleForm {
  roleName: string
  roleCode: string
  roleDesc: string
  accountType: number
  dataScope: number
  remark: string
}

// ========== Data ==========
const searchText = ref('')
const filterOrg = ref('')
const filterStatus = ref('')
const activeTab = ref('all')
const selectedRole = ref<Role | null>(null)
const tableRef = ref()

// 筛选下拉选项（与 listTemplate filter-selects 对应）
const filterSelects = [
  {
    modelKey: 'org',
    placeholder: '全部机构',
    options: [
      { label: '全部机构', value: '' },
      { label: '医工宝科技', value: '医工宝科技' },
      { label: '北京协和医院', value: '北京协和医院' },
    ]
  },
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

// 处理 listTemplate 筛选项变化
const onFilterChange = (key: string, value: any) => {
  if (key === 'org') filterOrg.value = value
  if (key === 'status') filterStatus.value = value
}

// 角色列表数据
const roles = ref<Role[]>([])

// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const totalCount = ref(0)

// 标签页切换联动筛选状态
watch(activeTab, (val) => {
  if (val === 'all') {
    filterStatus.value = ''
  } else {
    filterStatus.value = val
  }
})

// ========== 弹框状态 ==========
const roleDialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const editingRole = ref<Role | null>(null)
const roleFormRef = ref<FormInstance>()
const permissionTreeRef = ref<InstanceType<typeof ElTree>>()
const allResourceTree = ref<ResourceNode[]>([])
const currentRoleResourceIds = ref<number[]>([])

// 权限弹框相关状态
const permSearchKeyword = ref('')
const permTreeAllExpanded = ref(false)
const selectedPermMenuTags = ref<ResourceNode[]>([])
const selectedPermSubMenuTags = ref<ResourceNode[]>([])
const selectedPermBtnTags = ref<ResourceNode[]>([])

// 权限树搜索过滤
const filteredPermTree = computed(() => {
  if (!permSearchKeyword.value.trim()) return allResourceTree.value
  const kw = permSearchKeyword.value.trim().toLowerCase()
  const filterNode = (nodes: ResourceNode[]): ResourceNode[] => {
    return nodes.reduce<ResourceNode[]>((acc, node) => {
      const children = node.children ? filterNode(node.children) : undefined
      const match = node.resourceName.toLowerCase().includes(kw) ||
        (node.resourceCode || '').toLowerCase().includes(kw)
      if (match || (children && children.length > 0)) {
        acc.push({ ...node, children: children?.length ? children : node.children })
      }
      return acc
    }, [])
  }
  return filterNode(allResourceTree.value)
})

// 已选权限数量
const checkedPermCount = computed(() => {
  return selectedPermMenuTags.value.length + selectedPermSubMenuTags.value.length + selectedPermBtnTags.value.length
})

// 从当前选中节点提取菜单/子菜单/按钮分类
const extractPermTags = (nodes: ResourceNode[]) => {
  // getCheckedNodes(false) 只返回当前完全勾选的节点（不包含半选父节点）
  // 直接按 resourceType 分类，无需再依赖 node.checked
  const menus: ResourceNode[] = []
  const subMenus: ResourceNode[] = []
  const btns: ResourceNode[] = []
  for (const node of nodes) {
    if (node.resourceType === 1) menus.push(node)
    else if (node.resourceType === 2) subMenus.push(node)
    else btns.push(node)
  }
  return { menus, subMenus, btns }
}

// 递归给节点注入 checked 状态（根据当前已勾选 IDs）
const injectChecked = (nodes: ResourceNode[], checkedIds: number[]): ResourceNode[] => {
  return nodes.map(node => ({
    ...node,
    checked: checkedIds.includes(node.id),
    children: node.children ? injectChecked(node.children, checkedIds) : undefined
  }))
}

// 监听权限树勾选变化
const onPermCheckChange = () => {
  if (!permissionTreeRef.value) return
  const checkedNodes = permissionTreeRef.value.getCheckedNodes(false) as ResourceNode[]
  const { menus, subMenus, btns } = extractPermTags(checkedNodes)
  selectedPermMenuTags.value = menus
  selectedPermSubMenuTags.value = subMenus
  selectedPermBtnTags.value = btns
}

// 切换展开/折叠（使用 Element Plus 内部 TreeStore.setExpand）
const togglePermTreeExpand = () => {
  if (!permissionTreeRef.value) return
  const nodes = permissionTreeRef.value.store._getAllNodes()
  if (permTreeAllExpanded.value) {
    nodes.forEach(node => node.collapse())
    permTreeAllExpanded.value = false
  } else {
    nodes.forEach(node => node.expand())
    permTreeAllExpanded.value = true
  }
}

// 角色表单
const roleForm = ref<RoleForm>({
  roleName: '',
  roleCode: '',
  roleDesc: '',
  accountType: 1,
  dataScope: 3,
  remark: ''
})

// 表单验证规则
const roleRules: FormRules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleCode: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
  accountType: [{ required: true, message: '请选择账户分类', trigger: 'change' }]
}

// 账户分类选项
const accountTypeOptions = [
  { label: '内部用户', value: 1 },
  { label: '外部用户', value: 2 }
]

// 数据范围选项
const dataScopeOptions = [
  { label: '全部', value: 1 },
  { label: '本机构', value: 2 },
  { label: '仅自己', value: 3 },
  { label: '医院范围', value: 4 }
]

// recentUsers 保留（用于右侧详情面板）
const recentUsers = [
  { name: '张医生', role: '医生', department: '内科', avatar: '张' },
  { name: '李护士', role: '护士', department: '外科', avatar: '李' },
  { name: '王工程师', role: '技术人员', department: '信息科', avatar: '王' },
  { name: '赵会计', role: '财务人员', department: '财务部', avatar: '赵' }
]

// ========== Computed ==========
const stats = computed(() => [
  {
    label: '角色总数',
    value: roles.value.length,
    icon: Lock
  },
  {
    label: '账户总数',
    value: roles.value.reduce((sum) => sum + 1, 0),
    icon: Lock
  },
  {
    label: '活跃角色',
    value: roles.value.filter(r => r.status === 1).length,
    icon: Lock
  },
  {
    label: '待审核',
    value: roles.value.filter(r => r.status === 0).length,
    icon: Lock

  }
])

const filteredRoles = computed(() => {
  let result = roles.value
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    result = result.filter(
      role =>
        role.roleName.toLowerCase().includes(search) ||
        role.roleCode.toLowerCase().includes(search)
    )
  }
  if (filterStatus.value) {
    result = result.filter(role => String(role.status) === filterStatus.value)
  }
  return result
})

const permissionCategories = computed(() => {
  if (!selectedRole.value) return []

  const roleId = String(selectedRole.value.id)
  const categories = [
    { name: '订单管理', total: 12 },
    { name: '工单管理', total: 15 },
    { name: '用户管理', total: 10 },
    { name: '权限管理', total: 8 },
    { name: '数据报表', total: 10 },
    { name: '系统设置', total: 12 }
  ]

  return categories.map(cat => {
    let granted = 0
    switch (roleId) {
      case 'admin':
        granted = cat.total
        break
      case 'dept-admin':
        granted = cat.name === '权限管理' ? 0 : Math.floor(cat.total * 0.6)
        break
      case 'doctor':
        granted = cat.name === '订单管理' ? 8 : cat.name === '工单管理' ? 6 : 3
        break
      case 'technician':
        granted = cat.name === '工单管理' ? 12 : 2
        break
      case 'finance':
        granted = cat.name === '数据报表' ? 8 : cat.name === '订单管理' ? 5 : 2
        break
      default:
        granted = Math.floor(cat.total * 0.3)
    }
    return { ...cat, granted }
  })
})

// ========== Mock Data ==========
const mockRoles: Role[] = [
  {
    id: 1,
    roleName: '超级管理员',
    roleCode: 'super_admin',
    roleDesc: '拥有系统所有权限，可管理系统所有功能和数据',
    accountType: 1,
    accountTypeName: '内部用户',
    dataScope: 1,
    dataScopeName: '全部',
    status: 1,
    statusName: '正常',
    remark: '系统内置角色，不可删除',
    createTime: '2024-01-15 10:30',
    updateTime: '2024-03-15 14:20',
    resourceIds: []
  },
  {
    id: 2,
    roleName: '部门管理员',
    roleCode: 'dept_admin',
    roleDesc: '管理本部门的订单、工单和人员，可查看本机构数据',
    accountType: 1,
    accountTypeName: '内部用户',
    dataScope: 2,
    dataScopeName: '本机构',
    status: 1,
    statusName: '正常',
    remark: '默认分配给各科室负责人',
    createTime: '2024-01-20 09:15',
    updateTime: '2024-03-18 11:30',
    resourceIds: []
  },
  {
    id: 3,
    roleName: '医生',
    roleCode: 'doctor',
    roleDesc: '可查看和处理患者订单，创建检查和治疗工单',
    accountType: 1,
    accountTypeName: '内部用户',
    dataScope: 3,
    dataScopeName: '仅自己',
    status: 1,
    statusName: '正常',
    remark: '临床科室医生默认角色',
    createTime: '2024-01-20 09:20',
    updateTime: '2024-03-10 16:45',
    resourceIds: []
  },
  {
    id: 4,
    roleName: '护士',
    roleCode: 'nurse',
    roleDesc: '协助医生处理订单，执行医嘱和护理工单',
    accountType: 1,
    accountTypeName: '内部用户',
    dataScope: 3,
    dataScopeName: '仅自己',
    status: 1,
    statusName: '正常',
    remark: '护理部门使用',
    createTime: '2024-01-20 09:25',
    updateTime: '2024-02-28 10:15',
    resourceIds: []
  },
  {
    id: 5,
    roleName: '技术人员',
    roleCode: 'technician',
    roleDesc: '处理设备维修、系统维护等技术工单',
    accountType: 1,
    accountTypeName: '内部用户',
    dataScope: 2,
    dataScopeName: '本机构',
    status: 1,
    statusName: '正常',
    remark: '信息科/设备科工程师',
    createTime: '2024-01-25 14:30',
    updateTime: '2024-03-05 09:20',
    resourceIds: []
  },
  {
    id: 6,
    roleName: '财务人员',
    roleCode: 'finance',
    roleDesc: '查看和管理订单财务数据，处理费用相关工单',
    accountType: 1,
    accountTypeName: '内部用户',
    dataScope: 2,
    dataScopeName: '本机构',
    status: 1,
    statusName: '正常',
    remark: '财务部门使用',
    createTime: '2024-02-01 10:00',
    updateTime: '2024-03-12 15:30',
    resourceIds: []
  },
  {
    id: 7,
    roleName: '外部医生',
    roleCode: 'external_doctor',
    roleDesc: '外部合作医院医生，可查看关联医院数据',
    accountType: 2,
    accountTypeName: '外部用户',
    dataScope: 4,
    dataScopeName: '医院范围',
    status: 1,
    statusName: '正常',
    remark: '合作医疗机构医生账号',
    createTime: '2024-02-10 11:00',
    updateTime: '2024-03-01 09:00',
    resourceIds: []
  },
  {
    id: 8,
    roleName: '访客',
    roleCode: 'guest',
    roleDesc: '仅可查看基本信息，无操作权限',
    accountType: 2,
    accountTypeName: '外部用户',
    dataScope: 3,
    dataScopeName: '仅自己',
    status: 0,
    statusName: '禁用',
    remark: '临时账号',
    createTime: '2024-02-15 11:30',
    updateTime: '2024-02-15 11:30',
    resourceIds: []
  }
]

// ========== Mock Resource Tree ==========
// 模拟资源树数据结构（对应 /api/system/resource/tree/all）
const mockResourceTree = [
  {
    id: 1,
    parentId: 0,
    resourceName: '系统管理',
    resourceCode: 'system',
    resourceType: 1,
    resourceTypeName: '一级菜单',
    icon: 'Setting',
    path: '/system',
    component: 'Layout',
    sort: 1,
    visible: 1,
    visibleName: '显示',
    status: 1,
    statusName: '正常',
    children: [
      {
        id: 2,
        parentId: 1,
        resourceName: '用户管理',
        resourceCode: 'system:user',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'User',
        path: '/system/user',
        component: '/system/user/index',
        sort: 1,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 3, parentId: 2, resourceName: '查看用户', resourceCode: 'system:user:list', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 4, parentId: 2, resourceName: '新建用户', resourceCode: 'system:user:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 5, parentId: 2, resourceName: '编辑用户', resourceCode: 'system:user:update', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 6, parentId: 2, resourceName: '删除用户', resourceCode: 'system:user:delete', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 7, parentId: 2, resourceName: '导出用户', resourceCode: 'system:user:export', resourceType: 3, resourceTypeName: '按钮', sort: 5, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
      {
        id: 8,
        parentId: 1,
        resourceName: '角色管理',
        resourceCode: 'system:role',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'Lock',
        path: '/system/role',
        component: '/system/role/index',
        sort: 2,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 9, parentId: 8, resourceName: '查看角色', resourceCode: 'system:role:list', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 10, parentId: 8, resourceName: '新建角色', resourceCode: 'system:role:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 11, parentId: 8, resourceName: '编辑角色', resourceCode: 'system:role:update', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 12, parentId: 8, resourceName: '删除角色', resourceCode: 'system:role:delete', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
      {
        id: 13,
        parentId: 1,
        resourceName: '资源管理',
        resourceCode: 'system:resource',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'Grid',
        path: '/system/resource',
        component: '/system/resource/index',
        sort: 3,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 14, parentId: 13, resourceName: '查看资源', resourceCode: 'system:resource:list', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 15, parentId: 13, resourceName: '新建资源', resourceCode: 'system:resource:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 16, parentId: 13, resourceName: '编辑资源', resourceCode: 'system:resource:update', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 17, parentId: 13, resourceName: '删除资源', resourceCode: 'system:resource:delete', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
    ]
  },
  {
    id: 18,
    parentId: 0,
    resourceName: '订单管理',
    resourceCode: 'order',
    resourceType: 1,
    resourceTypeName: '一级菜单',
    icon: 'Document',
    path: '/order',
    component: 'Layout',
    sort: 2,
    visible: 1,
    visibleName: '显示',
    status: 1,
    statusName: '正常',
    children: [
      {
        id: 19,
        parentId: 18,
        resourceName: '订单列表',
        resourceCode: 'order:list',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'List',
        path: '/order/list',
        component: '/order/list/index',
        sort: 1,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 20, parentId: 19, resourceName: '查看订单', resourceCode: 'order:list:view', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 21, parentId: 19, resourceName: '新建订单', resourceCode: 'order:list:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 22, parentId: 19, resourceName: '编辑订单', resourceCode: 'order:list:update', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 23, parentId: 19, resourceName: '删除订单', resourceCode: 'order:list:delete', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 24, parentId: 19, resourceName: '导出订单', resourceCode: 'order:list:export', resourceType: 3, resourceTypeName: '按钮', sort: 5, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
      {
        id: 25,
        parentId: 18,
        resourceName: '订单统计',
        resourceCode: 'order:stats',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'DataAnalysis',
        path: '/order/stats',
        component: '/order/stats/index',
        sort: 2,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 26, parentId: 25, resourceName: '查看统计', resourceCode: 'order:stats:view', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 27, parentId: 25, resourceName: '导出统计', resourceCode: 'order:stats:export', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
    ]
  },
  {
    id: 28,
    parentId: 0,
    resourceName: '工单管理',
    resourceCode: 'workorder',
    resourceType: 1,
    resourceTypeName: '一级菜单',
    icon: 'Tickets',
    path: '/workorder',
    component: 'Layout',
    sort: 3,
    visible: 1,
    visibleName: '显示',
    status: 1,
    statusName: '正常',
    children: [
      {
        id: 29,
        parentId: 28,
        resourceName: '工单列表',
        resourceCode: 'workorder:list',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'List',
        path: '/workorder/list',
        component: '/workorder/list/index',
        sort: 1,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 30, parentId: 29, resourceName: '查看工单', resourceCode: 'workorder:list:view', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 31, parentId: 29, resourceName: '新建工单', resourceCode: 'workorder:list:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 32, parentId: 29, resourceName: '处理工单', resourceCode: 'workorder:list:process', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 33, parentId: 29, resourceName: '关闭工单', resourceCode: 'workorder:list:close', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
    ]
  },
  {
    id: 34,
    parentId: 0,
    resourceName: '数据分析',
    resourceCode: 'analytics',
    resourceType: 1,
    resourceTypeName: '一级菜单',
    icon: 'DataLine',
    path: '/analytics',
    component: 'Layout',
    sort: 4,
    visible: 1,
    visibleName: '显示',
    status: 1,
    statusName: '正常',
    children: [
      {
        id: 35,
        parentId: 34,
        resourceName: '数据报表',
        resourceCode: 'analytics:report',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'TrendCharts',
        path: '/analytics/report',
        component: '/analytics/report/index',
        sort: 1,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 36, parentId: 35, resourceName: '查看报表', resourceCode: 'analytics:report:view', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 37, parentId: 35, resourceName: '导出报表', resourceCode: 'analytics:report:export', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
    ]
  },
  {
    id: 38,
    parentId: 0,
    resourceName: '系统设置',
    resourceCode: 'settings',
    resourceType: 1,
    resourceTypeName: '一级菜单',
    icon: 'Tools',
    path: '/settings',
    component: 'Layout',
    sort: 5,
    visible: 1,
    visibleName: '显示',
    status: 1,
    statusName: '正常',
    children: [
      {
        id: 39,
        parentId: 38,
        resourceName: '字典管理',
        resourceCode: 'settings:dict',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'Dictionary',
        path: '/settings/dict',
        component: '/settings/dict/index',
        sort: 1,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 40, parentId: 39, resourceName: '查看字典', resourceCode: 'settings:dict:view', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 41, parentId: 39, resourceName: '新建字典', resourceCode: 'settings:dict:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 42, parentId: 39, resourceName: '编辑字典', resourceCode: 'settings:dict:update', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 43, parentId: 39, resourceName: '删除字典', resourceCode: 'settings:dict:delete', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
      {
        id: 44,
        parentId: 38,
        resourceName: '配置管理',
        resourceCode: 'settings:config',
        resourceType: 2,
        resourceTypeName: '二级菜单',
        icon: 'Setting',
        path: '/settings/config',
        component: '/settings/config/index',
        sort: 2,
        visible: 1,
        visibleName: '显示',
        status: 1,
        statusName: '正常',
        children: [
          { id: 45, parentId: 44, resourceName: '查看配置', resourceCode: 'settings:config:view', resourceType: 3, resourceTypeName: '按钮', sort: 1, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 46, parentId: 44, resourceName: '新建配置', resourceCode: 'settings:config:create', resourceType: 3, resourceTypeName: '按钮', sort: 2, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 47, parentId: 44, resourceName: '编辑配置', resourceCode: 'settings:config:update', resourceType: 3, resourceTypeName: '按钮', sort: 3, visible: 1, status: 1, statusName: '正常', children: null },
          { id: 48, parentId: 44, resourceName: '删除配置', resourceCode: 'settings:config:delete', resourceType: 3, resourceTypeName: '按钮', sort: 4, visible: 1, status: 1, statusName: '正常', children: null },
        ]
      },
    ]
  },
]

// 超级管理员已有全部权限 IDs
const mockSuperAdminResourceIds = [
  1, 2, 3, 4, 5, 6, 7,
  8, 9, 10, 11, 12,
  13, 14, 15, 16, 17,
  18, 19, 20, 21, 22, 23, 24, 25, 26, 27,
  28, 29, 30, 31, 32, 33,
  34, 35, 36, 37,
  38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48,
]

// 部门管理员已有权限 IDs（无删除/系统设置）
const mockDeptAdminResourceIds = [
  1, 2, 3, 4, 5, 6,
  8, 9, 10, 11,
  18, 19, 20, 21, 22,
  28, 29, 30, 31,
]

// 根据角色 ID 返回 Mock 已选权限
const getMockRoleResourceIds = (roleId: number): number[] => {
  switch (roleId) {
    case 1: return mockSuperAdminResourceIds
    case 2: return mockDeptAdminResourceIds
    default: return [1, 2, 3, 4, 5, 6, 7, 8, 9]
  }
}

// ========== API ==========
const fetchRoleList = async (): Promise<void> => {
  // 真实接口（后端就绪后启用）
  // try {
  //   const res: any = await $axios('/api/system/role/list', {
  //     method: 'GET',
  //     params: { pageNum: pageNum.value, pageSize: pageSize.value }
  //   })
  //   if (res.code === 200) {
  //     roles.value = res.data.records || []
  //     totalCount.value = res.data.total || 0
  //   }
  // } catch {
  //   roles.value = []
  // }

  // Mock 数据
  roles.value = mockRoles
  totalCount.value = mockRoles.length
}

const fetchRoleDetail = async (id: number) => {
  // 真实接口（后端就绪后启用）
  // try {
  //   const res: any = await $axios(`/api/system/role/${id}`, { method: 'GET' })
  //   if (res.code === 200) {
  //     selectedRole.value = res.data
  //   }
  // } catch {
  //   // ignore
  // }

  // Mock 数据
  selectedRole.value = mockRoles.find(r => r.id === id) || null
}

// ========== Methods ==========
const handleCurrentChange = (row: Role | null) => {
  selectedRole.value = row
}

// 新建角色
const handleCreate = () => {
  editingRole.value = null
  roleForm.value = {
    roleName: '',
    roleCode: '',
    roleDesc: '',
    accountType: 1,
    dataScope: 3,
    remark: ''
  }
  roleDialogVisible.value = true
}

// 编辑角色
const handleEdit = (row: Role) => {
  editingRole.value = row
  roleForm.value = {
    roleName: row.roleName,
    roleCode: row.roleCode,
    roleDesc: row.roleDesc || '',
    accountType: row.accountType,
    dataScope: row.dataScope,
    remark: row.remark || ''
  }
  roleDialogVisible.value = true
}

// 删除角色
const handleDelete = async (row: Role) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色「${row.roleName}」吗？删除后不可恢复。`,
      '删除确认',
      { type: 'error', confirmButtonText: '删除', cancelButtonText: '取消', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    const res: any = await $axios(`/api/system/role/${row.id}`, { method: 'DELETE' })
    if (res.code === 200) {
      ElMessage.success('删除成功')
      fetchRoleList()
      if (selectedRole.value?.id === row.id) {
        selectedRole.value = null
      }
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch {
    // 用户取消
  }
}

// 切换角色状态
const handleToggleStatus = async (row: Role) => {
  const newStatus = row.status === 1 ? 0 : 1
  const actionText = newStatus === 1 ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(
      `确定要${actionText}角色「${row.roleName}」吗？`,
      `${actionText}确认`,
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消', customClass: 'auth-confirm-dialog' }
    )
    // 真实接口（后端就绪后启用）
    // const res: any = await $axios(`/api/system/role/${row.id}/status`, {
    //   method: 'PUT',
    //   params: { status: newStatus }
    // })
    // if (res.code === 200) {
    //   ElMessage.success(`${actionText}成功`)
    //   row.status = newStatus
    //   row.statusName = newStatus === 1 ? '正常' : '禁用'
    // } else {
    //   ElMessage.error(res.message || `${actionText}失败`)
    //   row.status = newStatus === 1 ? 0 : 1
    // }

    // Mock：直接本地更新
    ElMessage.success(`${actionText}成功`)
    row.status = newStatus
    row.statusName = newStatus === 1 ? '正常' : '停用'
  } catch {
    // 用户取消
  }
}

// 重置筛选
const handleReset = () => {
  searchText.value = ''
  filterOrg.value = ''
  filterStatus.value = ''
  activeTab.value = 'all'
}

// 保存角色（新建/编辑）
const handleSaveRole = async () => {
  if (!roleFormRef.value) return
  await roleFormRef.value.validate(async (valid) => {
    if (!valid) return
    // 真实接口（后端就绪后启用）
    // try {
    //   let res: any
    //   if (editingRole.value) {
    //     res = await $axios(`/api/system/role/${editingRole.value.id}`, {
    //       method: 'PUT',
    //       data: roleForm.value
    //     })
    //   } else {
    //     res = await $axios('/api/system/role', {
    //       method: 'POST',
    //       data: roleForm.value
    //     })
    //   }
    //   if (res.code === 200) {
    //     ElMessage.success(editingRole.value ? '修改成功' : '创建成功')
    //     roleDialogVisible.value = false
    //     fetchRoleList()
    //   } else {
    //     ElMessage.error(res.message || '操作失败')
    //   }
    // } catch {
    //   ElMessage.error('操作失败')
    // }

    // Mock：本地操作
    if (editingRole.value) {
      const idx = mockRoles.findIndex(r => r.id === editingRole.value!.id)
      if (idx !== -1) {
        Object.assign(mockRoles[idx], {
          roleName: roleForm.value.roleName,
          roleCode: roleForm.value.roleCode,
          roleDesc: roleForm.value.roleDesc,
          accountType: roleForm.value.accountType,
          accountTypeName: roleForm.value.accountType === 1 ? '内部用户' : '外部用户',
          dataScope: roleForm.value.dataScope,
          dataScopeName: dataScopeOptions.find(o => o.value === roleForm.value.dataScope)?.label || '',
          remark: roleForm.value.remark
        })
        const localIdx = roles.value.findIndex(r => r.id === editingRole.value!.id)
        if (localIdx !== -1) Object.assign(roles.value[localIdx], mockRoles[idx])
        if (selectedRole.value?.id === editingRole.value!.id) Object.assign(selectedRole.value, mockRoles[idx])
      }
      ElMessage.success('修改成功')
    } else {
      const newRole: Role = {
        id: Math.max(...mockRoles.map(r => r.id)) + 1,
        roleName: roleForm.value.roleName,
        roleCode: roleForm.value.roleCode,
        roleDesc: roleForm.value.roleDesc,
        accountType: roleForm.value.accountType,
        accountTypeName: roleForm.value.accountType === 1 ? '内部用户' : '外部用户',
        dataScope: roleForm.value.dataScope,
        dataScopeName: dataScopeOptions.find(o => o.value === roleForm.value.dataScope)?.label || '',
        status: 1,
        statusName: '正常',
        remark: roleForm.value.remark,
        createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
        updateTime: '',
        resourceIds: []
      }
      mockRoles.push(newRole)
      roles.value.push(newRole)
      totalCount.value = mockRoles.length
      ElMessage.success('创建成功')
    }
    roleDialogVisible.value = false
  })
}

// 配置权限
const handleConfigPermissions = async (row: Role) => {
  selectedRole.value = row
  permSearchKeyword.value = ''
  permTreeAllExpanded.value = false
  selectedPermMenuTags.value = []
  selectedPermSubMenuTags.value = []
  selectedPermBtnTags.value = []
  try {
    // 获取全部资源树
    const treeRes: any = await $axios('/api/system/resource/tree/all', { method: 'GET' })
    if (treeRes.code === 200) {
      allResourceTree.value = treeRes.data || []
    } else {
      // Mock 降级
      allResourceTree.value = JSON.parse(JSON.stringify(mockResourceTree))
    }
    // 获取当前角色已有资源
    const assignedRes: any = await $axios(`/api/system/resource/role/${row.id}`, { method: 'GET' })
    if (assignedRes.code === 200) {
      currentRoleResourceIds.value = assignedRes.data || []
    } else {
      // Mock 降级：根据角色 ID 返回预设权限
      currentRoleResourceIds.value = getMockRoleResourceIds(row.id)
    }
    permissionDialogVisible.value = true
    // 弹框打开后用 nextTick 回显选中状态
    setTimeout(() => {
      if (permissionTreeRef.value) {
        permissionTreeRef.value.setCheckedKeys(currentRoleResourceIds.value)
        onPermCheckChange()
      }
    }, 150)
  } catch {
    // 网络错误时使用 Mock 数据
    allResourceTree.value = JSON.parse(JSON.stringify(mockResourceTree))
    currentRoleResourceIds.value = getMockRoleResourceIds(row.id)
    permissionDialogVisible.value = true
    setTimeout(() => {
      if (permissionTreeRef.value) {
        permissionTreeRef.value.setCheckedKeys(currentRoleResourceIds.value)
        onPermCheckChange()
      }
    }, 150)
  }
}

// 保存权限配置
const handleSavePermissions = async () => {
  if (!selectedRole.value) return
  const checkedIds = permissionTreeRef.value?.getCheckedKeys(false) as number[]
  try {
    const res: any = await $axios(`/api/system/resource/role/${selectedRole.value.id}`, {
      method: 'PUT',
      data: checkedIds
    })
    if (res.code === 200) {
      ElMessage.success('权限配置成功')
      permissionDialogVisible.value = false
    } else {
      throw new Error(res.message)
    }
  } catch {
    // Mock 降级：本地更新
    const roleId = selectedRole.value.id
    const roleInList = roles.value.find(r => r.id === roleId)
    if (roleInList) roleInList.resourceIds = checkedIds
    const mockRole = mockRoles.find(r => r.id === roleId)
    if (mockRole) mockRole.resourceIds = checkedIds
    ElMessage.success('权限配置成功')
    permissionDialogVisible.value = false
  }
}

// 初始化加载角色列表
fetchRoleList().then(() => {
  if (roles.value.length > 0 && !selectedRole.value) {
    selectedRole.value = roles.value[0]
    tableRef.value?.setCurrentRow(roles.value[0])
  }
})

const getRowClassName = ({ row }: { row: Role }) => {
  return selectedRole.value?.id === row.id ? 'selected-row' : ''
}

const handleCommand = (command: RoleCommand, row: Role) => {
  switch (command) {
    case 'edit':
      handleEdit(row)
      break
    case 'permissions':
      handleConfigPermissions(row)
      break
    case 'toggle':
      handleToggleStatus(row)
      break
    case 'delete':
      handleDelete(row)
      break
  }
}
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

</style>

<style lang="scss">
// ── Dialog Styles ──
.perm-dialog-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
  color: var(--el-text-color-primary);
  margin-bottom: 4px;
}

.perm-role-tag {
  font-size: 12px;
  font-weight: 600;
  background: #2f5bff;
  color: #ffffff;
  padding: 2px 10px;
  border-radius: 999px;
  flex-shrink: 0;
}

.permission-body {
  display: flex;
  height: 480px;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid var(--el-border-color);
  background: #fafbff;
}

.perm-tree-panel {
  width: 340px;
  flex-shrink: 0;
  border-right: 1px solid var(--el-border-color);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.perm-tree-toolbar {
  padding: 12px 14px;
  border-bottom: 1px solid var(--el-border-color);
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.6);

  :deep(.el-input__wrapper) {
    background: #fff;
    border-radius: 8px;
  }
}

:deep(.el-tree) {
  background: transparent;
  flex: 1;
  overflow-y: auto;
  padding: 8px 10px;
  font-size: 13px;

  .el-tree-node__content {
    height: 32px;
    border-radius: 8px;
    margin-bottom: 2px;
    transition: background 0.12s;

    &:hover {
      background: rgba(47, 91, 255, 0.05);
    }
  }

  .el-tree-node.is-checked>.el-tree-node__content {
    background: rgba(47, 91, 255, 0.1);
  }

  .el-tree-node__expand-icon {
    font-size: 12px;
    color: #b0bfd6;
  }

  .el-tree-node__expand-icon.is-leaf {
    color: transparent;
  }
}

.perm-node-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}

.perm-node-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--el-text-color-primary);
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.perm-tags-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fbfcff;
}

.perm-tags-section {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: #d1d9e6;
    border-radius: 999px;
  }
}

.perm-section-label {
  font-size: 11px;
  font-weight: 600;
  color: #b0bfd6;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.perm-tags-row {
  display: flex;
  flex-wrap: wrap;
}

.perm-btn-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.perm-empty {
  padding: 20px;
  text-align: center;
  color: #b0bfd6;
  font-size: 13px;
  border: 1.5px dashed var(--el-border-color);
  border-radius: 10px;
}

.perm-dialog-footer {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.perm-footer-stat {
  font-size: 13px;
  color: var(--el-text-color-secondary);

  strong {
    color: #2f5bff;
    font-weight: 700;
  }
}

.menu-dialog-shell {
  padding: 4px 0;
}

.auth-dialog-form {
  :deep(.el-form-item__label) {
    font-weight: 600;
    font-size: 13px;
  }
}


.page-body-demo {
  display: flex;

  .panel {
    flex: 2;
  }

  .panel-detail {
    margin-left: 16px;
    flex: 1;
  }
}
</style>
