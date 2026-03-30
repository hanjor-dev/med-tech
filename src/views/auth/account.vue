<template>
  <list-template page-class="account" hero-eyebrow="系统管理" hero-title="账户管理"
    hero-desc="管理系统用户账户，支持账户分类筛选、状态管理、密码重置与医院业务范围分配" :stats="stats" filter-searchable
    filter-search-placeholder="搜索账户名称..." :filter-selects="filterSelects" filter-create-label="新建账户"
    @filter-search="searchText = $event" @filter-reset="handleReset" @filter-create="handleCreate"
    @filter-change="onFilterChange">

    <!-- Table Panel -->
    <div class="page-body-panel  panel-flex-2"">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">账户列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table ref="tableRef" :data="filteredUsers" highlight-current-row @current-change="handleCurrentChange"
            :row-class-name="getRowClassName" v-loading="loading" :header-cell-style="{ background: '#f9fafb' }"
            height="100%">
            <el-table-column label="账户信息" min-width="200">
              <template #default="{ row }">
                <div class="user-info-cell">
                  <div class="user-avatar" :style="{ background: getAvatarBg(row.realName) }">
                    {{ getAvatarText(row.realName) }}
                  </div>
                  <div class="user-detail">
                    <div class="role-name">{{ row.realName }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.roleName || '未分配角色' }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="所属机构" prop="orgName" min-width="160" show-overflow-tooltip />

            <el-table-column label="所属部门" prop="deptName" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.deptName || '-' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="联系方式" width="180">
              <template #default="{ row }">
                <div class="contact-cell">
                  <div>{{ row.phone }}</div>
                  <div class="contact-email">{{ row.email }}</div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="工号" width="120">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.employeeNo || '-' }}</span>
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

            <!-- <el-table-column label="创建时间" width="130">
                <template #default="{ row }">
                  <span class="date-text">{{ row.createTime }}</span>
                </template>
              </el-table-column> -->

            <el-table-column label="操作" width="60" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="(cmd: any) => handleCommand(cmd, row)">
                  <el-button text :icon="MoreFilled" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="edit">
                        <el-icon>
                          <Edit />
                        </el-icon>编辑账户
                      </el-dropdown-item>
                      <el-dropdown-item command="hospital">
                        <el-icon>
                          <OfficeBuilding />
                        </el-icon>分配医院
                      </el-dropdown-item>
                      <el-dropdown-item command="resetPwd">
                        <el-icon>
                          <Key />
                        </el-icon>重置密码
                      </el-dropdown-item>
                      <el-dropdown-item command="toggle" :divided="true">
                        <el-icon>
                          <Switch />
                        </el-icon>
                        {{ row.status === 1 ? '禁用账户' : '启用账户' }}
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <span style="color: #e11d48">
                          <el-icon>
                            <Delete />
                          </el-icon>删除账户
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <page-box :currentPage="pageInfo.currentPage" :pageSize="pageInfo.pageSize" :totalCount="pageInfo.totalCount"
          @current-change="currentChange" />
      </el-card>
    </div>
    <div class="page-body-panel  panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedUser }">
        <!-- 空状态 -->
        <div v-if="!selectedUser" class="detail-empty">
          <el-empty description="请从左侧选择一个账户" :image-size="80" />
        </div>

        <!-- 已选账户详情 -->
        <el-card v-if="selectedUser" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">账户详情</div>
            </div>
          </template>

          <div class="role-detail">
            <div class="detail-header">
              <div class="detail-role-name">{{ selectedUser.realName }}</div>
              <span class="status-badge"
                :class="selectedUser.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedUser.statusName }}
              </span>
            </div>

            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">{{ selectedUser.username
              }}</span>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">账户分类</p>
                <p class="detail-value">{{ selectedUser.accountTypeName }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">所属机构</p>
                <p class="detail-value">{{ selectedUser.orgName }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">所属部门</p>
                <p class="detail-value">{{ selectedUser.deptName || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">关联角色</p>
                <p class="detail-value">{{ selectedUser.roleName || '未分配' }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">工号</p>
                <p class="detail-value">{{ selectedUser.employeeNo || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">专业方向</p>
                <p class="detail-value">{{ selectedUser.specialty || '-' }}</p>
              </div>
            </div>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">联系方式</p>
                <p class="detail-value">{{ selectedUser.phone }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">创建时间</p>
                <p class="detail-value">{{ selectedUser.createTime }}</p>
              </div>
            </div>
            <div class="detail-item">
              <p class="detail-label">邮箱</p>
              <p class="detail-value">{{ selectedUser.email || '-' }}</p>
            </div>
            <div class="detail-item" v-if="selectedUser.remark">
              <p class="detail-label">备注</p>
              <p class="detail-value">{{ selectedUser.remark }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedUser)">
                <el-icon>
                  <Edit />
                </el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleAssignHospital(selectedUser)">
                <el-icon>
                  <OfficeBuilding />
                </el-icon>分配医院
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>

  </list-template>
  <!-- 新建/编辑账户弹窗 -->
  <dialog-modal v-model="userDialogVisible" :title="editingUser ? '编辑账户' : '新建账户'" subtitle="配置账户基本信息、归属机构与角色"
    width="680px" @modal-close="userDialogVisible = false" @modal-confirm="handleSaveUser">
    <div class="user-dialog-shell">
      <el-form :model="userForm" label-position="top" :rules="userRules" ref="userFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="userForm.username" placeholder="请输入用户名（登录账号）" :disabled="!!editingUser" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="!editingUser">
            <el-form-item label="登录密码" prop="password">
              <el-input v-model="userForm.password" placeholder="默认密码 123456" show-password />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="真实姓名" prop="realName">
              <el-input v-model="userForm.realName" placeholder="请输入真实姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="userForm.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="userForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-select v-model="userForm.sex" placeholder="选择性别" style="width: 100%">
                <el-option label="男" :value="1" />
                <el-option label="女" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="账户分类" prop="accountType">
              <el-select v-model="userForm.accountType" placeholder="选择账户分类" style="width: 100%">
                <el-option label="内部用户" :value="1" />
                <el-option label="外部用户" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工号">
              <el-input v-model="userForm.employeeNo" placeholder="请输入工号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属机构" prop="orgId">
              <el-select v-model="userForm.orgId" placeholder="选择所属机构" style="width: 100%">
                <el-option v-for="item in orgOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属部门">
              <el-select v-model="userForm.deptId" placeholder="选择所属部门（可选）" style="width: 100%" clearable>
                <el-option v-for="item in deptOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联角色">
              <el-select v-model="userForm.roleId" placeholder="选择关联角色（可选）" style="width: 100%" clearable>
                <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="专业方向">
              <el-input v-model="userForm.specialty" placeholder="请输入专业方向" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="userForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- 医院分配弹窗 -->
  <dialog-modal v-model="hospitalDialogVisible" :title="`分配医院 — ${hospitalTargetUser?.realName || ''}`"
    subtitle="选择用户可操作的医院范围，支持多选" width="600px" @modal-close="hospitalDialogVisible = false"
    @modal-confirm="handleSaveHospital">
    <div class="hospital-dialog-shell">
      <el-transfer v-model="selectedHospitalIds" :data="hospitalOptions" :titles="['可选医院', '已选医院']" filterable
        :filter-method="(query: string, item: any) => item.label.includes(query)" filter-placeholder="搜索医院名称..." />
    </div>
  </dialog-modal>

  <!-- 重置密码弹窗 -->
  <dialog-modal v-model="resetPwdDialogVisible" title="重置密码" subtitle="为账户设置新的登录密码" width="480px"
    @modal-close="resetPwdDialogVisible = false" @modal-confirm="handleConfirmResetPwd">
    <div class="reset-pwd-dialog-shell">
      <p class="reset-pwd-tip">将为账户 <strong>{{ resetPwdTargetUser?.realName }}</strong> 重置密码</p>
      <el-form :model="resetPwdForm" :rules="resetPwdRules" ref="resetPwdFormRef">
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="resetPwdForm.newPassword" placeholder="请输入新密码（6-20位）" show-password />
        </el-form-item>
      </el-form>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Plus,
  Search,
  Edit,
  Delete,
  MoreFilled,
  Key,
  Switch,
  UserFilled,
  CircleCheck,
  OfficeBuilding,
  Lock
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import {
  userList,
  userCreate,
  userUpdate,
  userDelete,
  userChangeStatus,
  userResetPassword,
  userHospitals,
  userAssignHospitals,
  type UserVO,
  type UserForm
} from '@/api/user'

export type UserCommand = 'edit' | 'hospital' | 'resetPwd' | 'toggle' | 'delete'

// ========== Data ==========
const loading = ref(false)
const searchText = ref('')
const filterAccountType = ref<number | undefined>()
const filterStatus = ref<number | undefined>()
const selectedUser = ref<UserVO | null>(null)
const tableRef = ref()
const userDialogVisible = ref(false)
const hospitalDialogVisible = ref(false)
const resetPwdDialogVisible = ref(false)
const userFormRef = ref<FormInstance>()
const resetPwdFormRef = ref<FormInstance>()

// 筛选下拉选项（与 listTemplate filter-selects 对应）
const filterSelects = [
  {
    modelKey: 'accountType',
    placeholder: '账户分类',
    options: [
      { label: '内部用户', value: 1 },
      { label: '外部用户', value: 2 },
    ]
  },
  {
    modelKey: 'status',
    placeholder: '状态',
    options: [
      { label: '正常', value: 1 },
      { label: '禁用', value: 0 },
    ]
  }
]

// 处理 listTemplate 筛选项变化
const onFilterChange = (key: string, value: any) => {
  if (key === 'accountType') filterAccountType.value = value
  if (key === 'status') filterStatus.value = value
}

const editingUser = ref<UserVO | null>(null)
const hospitalTargetUser = ref<UserVO | null>(null)
const resetPwdTargetUser = ref<UserVO | null>(null)
const selectedHospitalIds = ref<number[]>([])

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const users = ref<UserVO[]>([
  {
    id: 1,
    username: 'admin',
    realName: '系统管理员',
    phone: '13800138000',
    email: 'admin@yigongbao.com',
    sex: 1,
    sexName: '男',
    avatar: null,
    accountType: 1,
    accountTypeName: '内部用户',
    orgId: 1,
    orgName: '医工宝科技',
    deptId: 1,
    deptName: '技术部',
    roleId: 1,
    roleName: '超级管理员',
    employeeNo: 'EMP0001',
    specialty: '系统管理',
    specialtyName: '系统管理',
    qualification: '',
    settlementType: 1,
    settlementTypeName: '月结',
    status: 1,
    statusName: '正常',
    remark: '系统默认管理员账户',
    createTime: '2026-03-14 10:00:00'
  },
  {
    id: 2,
    username: 'zhangsan',
    realName: '张三',
    phone: '13800138001',
    email: 'zhangsan@yigongbao.com',
    sex: 1,
    sexName: '男',
    avatar: null,
    accountType: 1,
    accountTypeName: '内部用户',
    orgId: 1,
    orgName: '医工宝科技',
    deptId: 2,
    deptName: '产品部',
    roleId: 2,
    roleName: '部门管理员',
    employeeNo: 'EMP0012',
    specialty: '产品运营',
    specialtyName: '产品运营',
    qualification: '',
    settlementType: 1,
    settlementTypeName: '月结',
    status: 1,
    statusName: '正常',
    remark: '',
    createTime: '2026-03-16 09:20:00'
  },
  {
    id: 3,
    username: 'lisi',
    realName: '李四',
    phone: '13800138002',
    email: 'lisi@partner.com',
    sex: 2,
    sexName: '女',
    avatar: null,
    accountType: 2,
    accountTypeName: '外部用户',
    orgId: 12,
    orgName: '华东经销商',
    deptId: 21,
    deptName: '销售部',
    roleId: 6,
    roleName: '业务员',
    employeeNo: 'OUT1021',
    specialty: '骨科耗材',
    specialtyName: '骨科耗材',
    qualification: '',
    settlementType: 2,
    settlementTypeName: '季度结算',
    status: 1,
    statusName: '正常',
    remark: '负责上海地区',
    createTime: '2026-03-18 14:30:00'
  },
  {
    id: 4,
    username: 'wangwu',
    realName: '王五',
    phone: '13800138003',
    email: 'wangwu@partner.com',
    sex: 1,
    sexName: '男',
    avatar: null,
    accountType: 2,
    accountTypeName: '外部用户',
    orgId: 18,
    orgName: '华北经销商',
    deptId: 31,
    deptName: '市场部',
    roleId: 7,
    roleName: '访客',
    employeeNo: 'OUT2033',
    specialty: '渠道拓展',
    specialtyName: '渠道拓展',
    qualification: '',
    settlementType: 2,
    settlementTypeName: '季度结算',
    status: 0,
    statusName: '禁用',
    remark: '',
    createTime: '2026-03-20 11:10:00'
  }
])

const userForm = ref<UserForm>({
  username: '',
  password: '',
  realName: '',
  phone: '',
  email: '',
  sex: undefined,
  accountType: 1,
  orgId: 1,
  deptId: undefined,
  roleId: undefined,
  employeeNo: '',
  specialty: '',
  remark: ''
})

const resetPwdForm = reactive({
  newPassword: '123456'
})

// ========== Computed ==========
const stats = computed(() => [
  {
    label: '账户总数',
    value: users.value.length.toString(),
    icon: UserFilled
  },
  {
    label: '内部用户',
    value: users.value.filter(u => u.accountType === 1).length.toString(),
    icon: Lock
  },
  {
    label: '外部用户',
    value: users.value.filter(u => u.accountType === 2).length.toString(),
    icon: OfficeBuilding
  },
  {
    label: '启用账户',
    value: users.value.filter(u => u.status === 1).length.toString(),
    icon: CircleCheck
  }
])

const filteredUsers = computed(() => {
  const s = searchText.value.trim().toLowerCase()
  return users.value.filter((u) => {
    const matchSearch = !s
      || u.username.toLowerCase().includes(s)
      || u.realName.toLowerCase().includes(s)
      || u.phone.includes(s)
      || u.orgName.toLowerCase().includes(s)
      || u.deptName?.toLowerCase().includes(s)
    const matchAccountType = filterAccountType.value === undefined || u.accountType === filterAccountType.value
    const matchStatus = filterStatus.value === undefined || u.status === filterStatus.value
    return matchSearch && matchAccountType && matchStatus
  })
})

const hospitalOptions = ref<{ key: number; label: string; disabled: boolean }[]>([])

// 机构下拉选项（Mock）
const orgOptions = ref<{ label: string; value: number }[]>([
  { label: '医工宝科技', value: 1 },
  { label: '华东经销商', value: 12 },
  { label: '华北经销商', value: 18 },
  { label: '华南经销商', value: 25 },
  { label: '西南经销商', value: 31 }
])

// 部门下拉选项（Mock）
const deptOptions = ref<{ label: string; value: number }[]>([
  { label: '技术部', value: 1 },
  { label: '产品部', value: 2 },
  { label: '销售部', value: 3 },
  { label: '市场部', value: 4 },
  { label: '财务部', value: 5 },
  { label: '人事部', value: 6 }
])

// 角色下拉选项（Mock）
const roleOptions = ref<{ label: string; value: number }[]>([
  { label: '超级管理员', value: 1 },
  { label: '部门管理员', value: 2 },
  { label: '医生', value: 3 },
  { label: '护士', value: 4 },
  { label: '技术人员', value: 5 },
  { label: '财务人员', value: 6 },
  { label: '外部医生', value: 7 },
  { label: '访客', value: 8 }
])

// ========== Rules ==========
const userRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  accountType: [{ required: true, message: '请选择账户分类', trigger: 'change' }],
  orgId: [{ required: true, message: '请输入所属机构ID', trigger: 'blur' }]
}

const resetPwdRules: FormRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
  ]
}

// ========== Methods ==========
const loadData = async () => {
  loading.value = false
  pageInfo.totalCount = filteredUsers.value.length
  if (!selectedUser.value && filteredUsers.value.length > 0) {
    selectedUser.value = filteredUsers.value[0]
    tableRef.value?.setCurrentRow(filteredUsers.value[0])
  }
}

const handleReset = () => {
  searchText.value = ''
  filterAccountType.value = undefined
  filterStatus.value = undefined
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
  // query()
}

const handleCurrentChange = (row: UserVO | null) => {
  selectedUser.value = row
}

const getRowClassName = ({ row }: { row: UserVO }) => {
  return selectedUser.value?.id === row.id ? 'selected-row' : ''
}

const handleCommand = (command: UserCommand, row: UserVO) => {
  switch (command) {
    case 'edit':
      handleEdit(row)
      break
    case 'hospital':
      handleAssignHospital(row)
      break
    case 'resetPwd':
      handleResetPwd(row)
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
  editingUser.value = null
  userForm.value = {
    username: '',
    password: '',
    realName: '',
    phone: '',
    email: '',
    sex: undefined,
    accountType: 1,
    orgId: 1,
    deptId: undefined,
    roleId: undefined,
    employeeNo: '',
    specialty: '',
    remark: ''
  }
  userDialogVisible.value = true
}

const handleEdit = (user: UserVO) => {
  editingUser.value = user
  userForm.value = {
    username: user.username,
    password: '',
    realName: user.realName,
    phone: user.phone,
    email: user.email || '',
    sex: user.sex,
    accountType: user.accountType,
    orgId: user.orgId,
    deptId: user.deptId || undefined,
    roleId: user.roleId || undefined,
    employeeNo: user.employeeNo || '',
    specialty: user.specialty || '',
    remark: user.remark || ''
  }
  userDialogVisible.value = true
}

const handleSaveUser = async () => {
  if (!userFormRef.value) return
  await userFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingUser.value) {
          await userUpdate(editingUser.value.id, userForm.value)
          ElMessage.success('修改成功')
        } else {
          await userCreate(userForm.value)
          ElMessage.success('创建成功')
        }
        userDialogVisible.value = false
        loadData()
      } catch {
        // error handled by interceptor
      }
    }
  })
}

const handleDelete = async (user: UserVO) => {
  try {
    await ElMessageBox.confirm(`确定要删除账户「${user.realName}」吗？删除后不可恢复。`, '提示', {
      type: 'error',
      customClass: 'auth-confirm-dialog auth-confirm-dialog--danger'
    })
    await userDelete(user.id)
    ElMessage.success('删除成功')
    if (selectedUser.value?.id === user.id) {
      const remaining = filteredUsers.value.filter(u => u.id !== user.id)
      selectedUser.value = remaining[0] || null
      if (remaining[0]) {
        tableRef.value?.setCurrentRow(remaining[0])
      }
    }
    loadData()
  } catch {
    // user cancel
  }
}

const handleToggleStatus = async (user: UserVO) => {
  const newStatus = user.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '禁用'}账户「${user.realName}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    await userChangeStatus(user.id, newStatus)
    ElMessage.success(`${newStatus === 1 ? '启用' : '禁用'}成功`)
    loadData()
  } catch {
    // user cancel
  }
}

const handleAssignHospital = async (user: UserVO) => {
  hospitalTargetUser.value = user
  selectedHospitalIds.value = []
  try {
    const res = await userHospitals(user.id)
    selectedHospitalIds.value = ((res as any).data as any[]).map((h: any) => h.id)
    // TODO: 加载可选医院列表（通过 /api/basic/hospital/options）
    hospitalOptions.value = [
      { key: 1, label: '北京协和医院（三甲 | 北京市-市辖区-东城区）', disabled: false },
      { key: 2, label: '中国人民解放军总医院（三甲 | 北京市-市辖区-海淀区）', disabled: false },
      { key: 3, label: '北京大学第一医院（三甲 | 北京市-市辖区-西城区）', disabled: false },
      { key: 4, label: '复旦大学附属中山医院（三甲 | 上海市-市辖区-徐汇区）', disabled: false },
      { key: 5, label: '上海市第一人民医院（三甲 | 上海市-市辖区-虹口区）', disabled: false },
    ]
    hospitalDialogVisible.value = true
  } catch {
    // ignore
  }
}

const handleSaveHospital = async () => {
  if (!hospitalTargetUser.value) return
  try {
    await userAssignHospitals(hospitalTargetUser.value.id, selectedHospitalIds.value)
    ElMessage.success('医院分配成功')
    hospitalDialogVisible.value = false
  } catch {
    // ignore
  }
}

const handleResetPwd = (user: UserVO) => {
  resetPwdTargetUser.value = user
  resetPwdForm.newPassword = '123456'
  resetPwdDialogVisible.value = true
}

const handleConfirmResetPwd = async () => {
  if (!resetPwdFormRef.value || !resetPwdTargetUser.value) return
  await resetPwdFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await userResetPassword(resetPwdTargetUser.value?.id || 0, resetPwdForm.newPassword)
        ElMessage.success('密码重置成功')
        resetPwdDialogVisible.value = false
      } catch {
        // ignore
      }
    }
  })
}

const getAvatarBg = (name: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getAvatarText = (name: string): string => {
  if (!name) return '?'
  return name.length >= 2 ? name.slice(-2) : name[0]
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── Account 特有样式 ──
.user-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .user-avatar {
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

  .user-detail {
    min-width: 0;
  }
}

.contact-cell {
  font-size: 13px;
  color: #606266;

  .contact-email {
    font-size: 12px;
    color: #909399;
    margin-top: 2px;
  }
}
</style>
