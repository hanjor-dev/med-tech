<template>
  <list-template page-class="dict" hero-eyebrow="系统管理" hero-title="字典管理" hero-desc="管理系统数据字典，维护字典类型与字典数据值，支持动态扩展系统配置项"
    :stats="stats" :hide-filter="true">
    <!-- 主内容区 -->
    <div class="page-body-panel panel-flex-1">
      <el-card class="dict-type-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">字典类型</span>
            <el-button type="primary" size="small" @click="handleCreateType">
              <el-icon>
                <Plus />
              </el-icon>
              新增
            </el-button>
          </div>
        </template>
        <div class="dict-type-search">
          <el-input v-model="typeSearchKeyword" placeholder="搜索字典类型..." clearable :prefix-icon="Search" />
        </div>
        <div class="dict-type-list">
          <div v-for="item in filteredTypeList" :key="item.id" class="dict-type-item"
            :class="{ 'is-active': selectedType?.id === item.id }" @click="handleSelectType(item)">
            <div class="dict-type-item__icon">
              <el-icon>
                <FolderOpened />
              </el-icon>
            </div>
            <div class="dict-type-item__info">
              <div class="dict-type-item__name">{{ item.dictName }}</div>
              <div class="dict-type-item__count">{{ item.children?.length || 0 }} 个字典项</div>
            </div>
            <div class="dict-type-item__actions" @click.stop>
              <el-tooltip content="编辑" placement="top" :show-after="400">
                <el-button text :icon="Edit" size="small" class="action-btn" @click="handleEditType(item)" />
              </el-tooltip>
              <el-tooltip content="删除" placement="top" :show-after="400">
                <el-button text :icon="Delete" size="small" class="action-btn action-btn--danger"
                  @click="handleDeleteType(item)" />
              </el-tooltip>
            </div>
          </div>
          <el-empty v-if="filteredTypeList.length === 0" :description="typeSearchKeyword ? '未找到匹配的类型' : '暂无字典类型'"
            :image-size="60" />
        </div>
      </el-card>
    </div>
    <div class="page-body-panel panel-flex-3 ml-10">
      <el-card class="dict-data-card">
        <template #header>
          <div class="card-header">
            <div class="card-header__left">
              <span class="card-title">{{ selectedType ? selectedType.dictName : '字典数据' }}</span>
              <span v-if="selectedType" class="card-header__sub">字典数据</span>
            </div>
            <el-button v-if="selectedType" type="primary" size="small" @click="handleCreateData">
              <el-icon>
                <Plus />
              </el-icon>
              新增数据
            </el-button>
          </div>
        </template>

        <!-- 有选中类型：显示数据表格 -->
        <div v-if="selectedType" class="dict-data-table-wrap">
          <el-table :data="selectedTypeChildren" :header-cell-style="{ background: '#f9fafb' }">
            <el-table-column label="数据标签" prop="dictName" min-width="160">
              <template #default="{ row }">
                <i class="iconfont">&#xe63d;</i>&nbsp;{{ row.dictName }}
              </template>
            </el-table-column>
            <el-table-column label="数据值" prop="dictValue" min-width="120">
              <template #default="{ row }">
                <code class="dict-value-tag">{{ row.dictValue ?? '—' }}</code>
              </template>
            </el-table-column>
            <el-table-column label="排序" prop="sort" min-width="80" align="center" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <span class="status-badge"
                  :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ row.status === 1 ? '启用' : '禁用' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="创建时间" prop="createTime" min-width="140" />
            <el-table-column label="操作" min-width="100" fixed="right">
              <template #default="{ row }">
                <div class="table-actions">
                  <el-button text :icon="Edit" @click="handleEditData(row)" />
                  <el-button text :icon="Delete" style="color: #f56c6c" @click="handleDeleteData(row)" />
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 未选中类型：空状态 -->
        <div v-else class="dict-data-empty">
          <el-empty description="请从左侧选择一个字典类型" :image-size="80" />
        </div>
      </el-card>
    </div>
  </list-template>

  <!-- 字典类型弹窗（新建 / 编辑） -->
  <dialog-modal v-model="typeDialogVisible" :title="editingType ? '编辑字典类型' : '新建字典类型'" subtitle="字典类型用于分组管理同类字典数据"
    width="600px" @modal-close="typeDialogVisible = false" @modal-confirm="handleSaveType">
    <div class="menu-dialog-shell">
      <el-form :model="typeForm" label-position="top" :rules="typeRules" ref="typeFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="类型名称" prop="dictName">
              <el-input v-model="typeForm.dictName" placeholder="请输入字典类型名称，如：性别" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-switch v-model="typeForm.status" :active-value="1" :inactive-value="0" active-text="启用" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明" prop="remark">
              <el-input v-model="typeForm.remark" type="textarea" :rows="3" placeholder="请输入备注说明（可选）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- 字典数据弹窗（新建 / 编辑） -->
  <dialog-modal v-model="dataDialogVisible" :title="editingData ? '编辑字典数据' : '新建字典数据'"
    :subtitle="selectedType ? `所属类型：${selectedType.dictName}` : ''" width="600px"
    @modal-close="dataDialogVisible = false" @modal-confirm="handleSaveData">
    <div class="menu-dialog-shell">
      <el-form :model="dataForm" label-position="top" :rules="dataRules" ref="dataFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="数据标签" prop="dictName">
              <el-input v-model="dataForm.dictName" placeholder="请输入字典名称，如：男" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据值" prop="dictValue">
              <el-input v-model="dataForm.dictValue" placeholder="请输入字典值，如：1" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number v-model="dataForm.sort" :min="0" :max="9999" controls-position="right"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-switch v-model="dataForm.status" :active-value="1" :inactive-value="0" active-text="启用" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明" prop="remark">
              <el-input v-model="dataForm.remark" type="textarea" :rows="3" placeholder="请输入备注说明（可选）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Edit, Delete, FolderOpened, Search } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import listTemplate from '@/components/listTemplate.vue'
import {
  dictTree,
  dictCreate,
  dictUpdate,
  dictDelete,
  dictChangeStatus,
} from '@/api/dict'

// ── Interfaces ──────────────────────────────────────────────────────────────
export interface DictItem {
  id: number
  parentId: number | null
  dictCode: string
  dictName: string
  dictValue: string | null
  level: number
  sort: number
  status: number
  remark?: string
  createTime?: string
  updateTime?: string
  children?: DictItem[]
}

// ── Data ─────────────────────────────────────────────────────────────────────
const typeList = ref<DictItem[]>([])
const selectedType = ref<DictItem | null>(null)
const typeSearchKeyword = ref('')

const typeDialogVisible = ref(false)
const dataDialogVisible = ref(false)
const typeFormRef = ref<FormInstance>()
const dataFormRef = ref<FormInstance>()
const editingType = ref<DictItem | null>(null)
const editingData = ref<DictItem | null>(null)

const typeForm = ref({
  dictName: '',
  remark: '',
  status: 1,
})

const dataForm = ref({
  dictName: '',
  dictValue: '',
  sort: 1,
  status: 1,
  remark: '',
})

// ── Form Rules ───────────────────────────────────────────────────────────────
const typeRules: FormRules = {
  dictName: [{ required: true, message: '请输入字典类型名称', trigger: 'blur' }],
}

const dataRules: FormRules = {
  dictName: [{ required: true, message: '请输入字典名称', trigger: 'blur' }],
  dictValue: [{ required: true, message: '请输入字典值', trigger: 'blur' }],
}

// ── Computed ─────────────────────────────────────────────────────────────────
const selectedTypeChildren = computed(() => selectedType.value?.children || [])

const filteredTypeList = computed(() => {
  const kw = typeSearchKeyword.value.trim().toLowerCase()
  if (!kw) return typeList.value
  return typeList.value.filter(t => t.dictName.toLowerCase().includes(kw))
})

const stats = computed(() => [
  {
    label: '一级字典',
    value: typeList.value.length,
    icon: FolderOpened,
    color: '#2f5bff',
  },
  {
    label: '字典数据',
    value: typeList.value.reduce((sum, t) => sum + (t.children?.length || 0), 0),
    icon: FolderOpened,
    color: '#059669',
  },
  {
    label: '已启用',
    value: typeList.value.reduce((sum, t) => {
      const typeEnabled = t.status === 1 ? 1 : 0
      const childEnabled = t.children?.filter(c => c.status === 1).length || 0
      return sum + typeEnabled + childEnabled
    }, 0),
    icon: FolderOpened,
    color: '#d97706',
  },
  {
    label: '已禁用',
    value: typeList.value.reduce((sum, t) => {
      const typeDisabled = t.status === 0 ? 1 : 0
      const childDisabled = t.children?.filter(c => c.status === 0).length || 0
      return sum + typeDisabled + childDisabled
    }, 0),
    icon: FolderOpened,
    color: '#e11d48',
  },
])

// ── Methods ──────────────────────────────────────────────────────────────────
const handleSelectType = (item: DictItem) => {
  selectedType.value = item
}

const handleCreateType = () => {
  editingType.value = null
  typeForm.value = { dictName: '', remark: '', status: 1 }
  typeDialogVisible.value = true
}

const handleEditType = (item: DictItem) => {
  editingType.value = item
  typeForm.value = {
    dictName: item.dictName,
    remark: item.remark || '',
    status: item.status,
  }
  typeDialogVisible.value = true
}

const handleSaveType = async () => {
  if (!typeFormRef.value) return
  await typeFormRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      if (editingType.value) {
        await dictUpdate(editingType.value.id, typeForm.value)
        ElMessage.success('修改成功')
        const idx = typeList.value.findIndex(t => t.id === editingType.value!.id)
        if (idx > -1) {
          typeList.value[idx] = { ...typeList.value[idx], ...typeForm.value }
          if (selectedType.value?.id === editingType.value.id) {
            selectedType.value = typeList.value[idx]
          }
        }
      } else {
        await dictCreate({ parentId: 0, ...typeForm.value })
        ElMessage.success('创建成功')
        await fetchTypeList()
      }
      typeDialogVisible.value = false
    } catch {
      // error handled by http interceptors
    }
  })
}

const handleDeleteType = async (item: DictItem) => {
  if (item.children && item.children.length > 0) {
    ElMessage.warning('该类型下存在字典项，请先删除子节点')
    return
  }
  try {
    await ElMessageBox.confirm('确定要删除此字典类型吗？', '提示', {
      type: 'warning',
      customClass: 'auth-confirm-dialog',
    })
    await dictDelete(item.id)
    ElMessage.success('删除成功')
    typeList.value = typeList.value.filter(t => t.id !== item.id)
    if (selectedType.value?.id === item.id) {
      selectedType.value = null
    }
  } catch {
    // user cancelled
  }
}

const handleCreateData = () => {
  editingData.value = null
  dataForm.value = { dictName: '', dictValue: '', sort: 1, status: 1, remark: '' }
  dataDialogVisible.value = true
}

const handleEditData = (item: DictItem) => {
  editingData.value = item
  dataForm.value = {
    dictName: item.dictName,
    dictValue: item.dictValue || '',
    sort: item.sort,
    status: item.status,
    remark: item.remark || '',
  }
  dataDialogVisible.value = true
}

const handleSaveData = async () => {
  if (!dataFormRef.value || !selectedType.value) return
  await dataFormRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      if (editingData.value) {
        await dictUpdate(editingData.value.id, dataForm.value)
        ElMessage.success('修改成功')
      } else {
        await dictCreate({
          parentId: selectedType.value!.id,
          ...dataForm.value,
        })
        ElMessage.success('创建成功')
      }
      dataDialogVisible.value = false
      await fetchTypeList()
      // restore selected type after reload
      const restored = typeList.value.find(t => t.id === selectedType.value!.id)
      if (restored) selectedType.value = restored
    } catch {
      // error handled by http interceptors
    }
  })
}

const handleDeleteData = async (item: DictItem) => {
  try {
    await ElMessageBox.confirm('确定要删除此字典吗？', '提示', {
      type: 'warning',
      customClass: 'auth-confirm-dialog auth-confirm-dialog--danger',
    })
    await dictDelete(item.id)
    ElMessage.success('删除成功')
    await fetchTypeList()
    const restored = typeList.value.find(t => t.id === selectedType.value!.id)
    if (restored) selectedType.value = restored
  } catch {
    // user cancelled
  }
}

const handleToggleStatus = async (item: DictItem) => {
  const newStatus = item.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(`确定要${newStatus === 1 ? '启用' : '禁用'}吗？`, '提示', {
      customClass: 'auth-confirm-dialog',
    })
    await dictChangeStatus(item.id, newStatus)
    ElMessage.success(`${newStatus === 1 ? '启用' : '禁用'}成功`)
    await fetchTypeList()
    const restored = typeList.value.find(t => t.id === selectedType.value!.id)
    if (restored) selectedType.value = restored
  } catch {
    // user cancelled
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────
const fetchTypeList = async () => {
  try {
    const res = await dictTree()
    if (res.data && res.data.length > 0) {
      typeList.value = res.data
    } else {
      // API 返回空数据时使用本地 mock
      typeList.value = getMockData()
    }
    // restore selected type reference after reload, or auto-select first
    autoSelectFirst()
  } catch {
    // API 请求失败时使用本地 mock
    typeList.value = getMockData()
    autoSelectFirst()
  }
}

const autoSelectFirst = () => {
  if (selectedType.value) {
    const restored = typeList.value.find(t => t.id === selectedType.value!.id)
    if (restored) selectedType.value = restored
  } else if (typeList.value.length > 0) {
    selectedType.value = typeList.value[0]
  }
}

const getMockData = (): DictItem[] => [
  {
    id: 1,
    parentId: 0,
    dictCode: 'sex',
    dictName: '性别',
    dictValue: null,
    level: 1,
    sort: 1,
    status: 1,
    createTime: '2024-01-15 10:30',
    remark: '用户性别基础字典',
    children: [
      { id: 2, parentId: 1, dictCode: '1', dictName: '男', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-15 10:30' },
      { id: 3, parentId: 1, dictCode: '2', dictName: '女', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-15 10:30' },
      { id: 101, parentId: 1, dictCode: '0', dictName: '未知', dictValue: '0', level: 2, sort: 3, status: 0, createTime: '2024-01-15 10:30', remark: '性别未知时使用' },
    ],
  },
  {
    id: 4,
    parentId: 0,
    dictCode: 'user_status',
    dictName: '用户状态',
    dictValue: null,
    level: 1,
    sort: 2,
    status: 1,
    createTime: '2024-01-15 10:30',
    remark: '系统用户账户状态',
    children: [
      { id: 5, parentId: 4, dictCode: '1', dictName: '正常', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-15 10:30' },
      { id: 6, parentId: 4, dictCode: '0', dictName: '禁用', dictValue: '0', level: 2, sort: 2, status: 1, createTime: '2024-01-15 10:30' },
      { id: 102, parentId: 4, dictCode: '2', dictName: '锁定', dictValue: '2', level: 2, sort: 3, status: 0, createTime: '2024-01-15 10:30', remark: '账户锁定中' },
    ],
  },
  {
    id: 7,
    parentId: 0,
    dictCode: 'org_type',
    dictName: '机构类型',
    dictValue: null,
    level: 1,
    sort: 3,
    status: 1,
    createTime: '2024-01-16 09:00',
    remark: '医疗机构与供应商类型',
    children: [
      { id: 8, parentId: 7, dictCode: '1', dictName: '生产商', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-16 09:00' },
      { id: 9, parentId: 7, dictCode: '2', dictName: '经销商', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-16 09:00' },
      { id: 10, parentId: 7, dictCode: '3', dictName: '医疗机构', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-16 09:00' },
      { id: 103, parentId: 7, dictCode: '4', dictName: '零售药店', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-16 09:00' },
    ],
  },
  {
    id: 11,
    parentId: 0,
    dictCode: 'hospital_level',
    dictName: '医院等级',
    dictValue: null,
    level: 1,
    sort: 4,
    status: 1,
    createTime: '2024-01-16 09:30',
    remark: '依据国家医院等级评审标准',
    children: [
      { id: 12, parentId: 11, dictCode: '1', dictName: '三级甲等', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-16 09:30', remark: '三级甲等综合医院' },
      { id: 13, parentId: 11, dictCode: '2', dictName: '三级乙等', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-16 09:30' },
      { id: 14, parentId: 11, dictCode: '3', dictName: '二级甲等', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-16 09:30' },
      { id: 15, parentId: 11, dictCode: '4', dictName: '二级乙等', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-16 09:30' },
      { id: 16, parentId: 11, dictCode: '5', dictName: '一级医院', dictValue: '5', level: 2, sort: 5, status: 0, createTime: '2024-01-16 09:30', remark: '待评审' },
    ],
  },
  {
    id: 17,
    parentId: 0,
    dictCode: 'hospital_type',
    dictName: '医院类型',
    dictValue: null,
    level: 1,
    sort: 5,
    status: 1,
    createTime: '2024-01-16 10:00',
    remark: '按专科类型区分',
    children: [
      { id: 18, parentId: 17, dictCode: '1', dictName: '综合医院', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-16 10:00' },
      { id: 19, parentId: 17, dictCode: '2', dictName: '专科医院', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-16 10:00' },
      { id: 20, parentId: 17, dictCode: '3', dictName: '社区医院', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-16 10:00' },
      { id: 104, parentId: 17, dictCode: '4', dictName: '中医医院', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-16 10:00' },
    ],
  },
  {
    id: 21,
    parentId: 0,
    dictCode: 'settlement_type',
    dictName: '结算类型',
    dictValue: null,
    level: 1,
    sort: 6,
    status: 1,
    createTime: '2024-01-16 10:30',
    remark: '医疗费用结算方式',
    children: [
      { id: 22, parentId: 21, dictCode: '1', dictName: '医保', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-16 10:30' },
      { id: 23, parentId: 21, dictCode: '2', dictName: '自费', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-16 10:30' },
      { id: 24, parentId: 21, dictCode: '3', dictName: '混合结算', dictValue: '3', level: 2, sort: 3, status: 0, createTime: '2024-01-16 10:30', remark: '部分医保部分自费' },
    ],
  },
  {
    id: 25,
    parentId: 0,
    dictCode: 'marital_status',
    dictName: '婚姻状态',
    dictValue: null,
    level: 1,
    sort: 7,
    status: 1,
    createTime: '2024-01-17 09:00',
    remark: '患者婚姻状态登记',
    children: [
      { id: 26, parentId: 25, dictCode: '1', dictName: '未婚', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-17 09:00' },
      { id: 27, parentId: 25, dictCode: '2', dictName: '已婚', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-17 09:00' },
      { id: 28, parentId: 25, dictCode: '3', dictName: '离异', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-17 09:00' },
      { id: 29, parentId: 25, dictCode: '4', dictName: '丧偶', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-17 09:00' },
    ],
  },
  {
    id: 30,
    parentId: 0,
    dictCode: 'blood_type',
    dictName: '血型',
    dictValue: null,
    level: 1,
    sort: 8,
    status: 1,
    createTime: '2024-01-17 09:30',
    remark: '患者血型信息',
    children: [
      { id: 31, parentId: 30, dictCode: 'A', dictName: 'A型', dictValue: 'A', level: 2, sort: 1, status: 1, createTime: '2024-01-17 09:30' },
      { id: 32, parentId: 30, dictCode: 'B', dictName: 'B型', dictValue: 'B', level: 2, sort: 2, status: 1, createTime: '2024-01-17 09:30' },
      { id: 33, parentId: 30, dictCode: 'O', dictName: 'O型', dictValue: 'O', level: 2, sort: 3, status: 1, createTime: '2024-01-17 09:30' },
      { id: 34, parentId: 30, dictCode: 'AB', dictName: 'AB型', dictValue: 'AB', level: 2, sort: 4, status: 1, createTime: '2024-01-17 09:30' },
      { id: 105, parentId: 30, dictCode: 'UN', dictName: '未知', dictValue: 'UN', level: 2, sort: 5, status: 0, createTime: '2024-01-17 09:30' },
    ],
  },
  {
    id: 35,
    parentId: 0,
    dictCode: 'department',
    dictName: '科室分类',
    dictValue: null,
    level: 1,
    sort: 9,
    status: 1,
    createTime: '2024-01-17 10:00',
    remark: '医院内部科室分类',
    children: [
      { id: 36, parentId: 35, dictCode: '1', dictName: '内科', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-17 10:00' },
      { id: 37, parentId: 35, dictCode: '2', dictName: '外科', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-17 10:00' },
      { id: 38, parentId: 35, dictCode: '3', dictName: '儿科', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-17 10:00' },
      { id: 39, parentId: 35, dictCode: '4', dictName: '妇产科', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-17 10:00' },
      { id: 40, parentId: 35, dictCode: '5', dictName: '急诊科', dictValue: '5', level: 2, sort: 5, status: 1, createTime: '2024-01-17 10:00' },
      { id: 106, parentId: 35, dictCode: '6', dictName: '骨科', dictValue: '6', level: 2, sort: 6, status: 1, createTime: '2024-01-17 10:00' },
      { id: 107, parentId: 35, dictCode: '7', dictName: '神经科', dictValue: '7', level: 2, sort: 7, status: 1, createTime: '2024-01-17 10:00' },
    ],
  },
  {
    id: 41,
    parentId: 0,
    dictCode: 'drug_form',
    dictName: '药品剂型',
    dictValue: null,
    level: 1,
    sort: 10,
    status: 1,
    createTime: '2024-01-17 10:30',
    remark: '药品剂型分类',
    children: [
      { id: 42, parentId: 41, dictCode: '1', dictName: '片剂', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-17 10:30' },
      { id: 43, parentId: 41, dictCode: '2', dictName: '胶囊剂', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-17 10:30' },
      { id: 44, parentId: 41, dictCode: '3', dictName: '注射剂', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-17 10:30' },
      { id: 45, parentId: 41, dictCode: '4', dictName: '口服液', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-17 10:30' },
      { id: 108, parentId: 41, dictCode: '5', dictName: '颗粒剂', dictValue: '5', level: 2, sort: 5, status: 1, createTime: '2024-01-17 10:30' },
      { id: 109, parentId: 41, dictCode: '6', dictName: '贴剂', dictValue: '6', level: 2, sort: 6, status: 1, createTime: '2024-01-17 10:30' },
    ],
  },
  {
    id: 46,
    parentId: 0,
    dictCode: 'order_status',
    dictName: '订单状态',
    dictValue: null,
    level: 1,
    sort: 11,
    status: 1,
    createTime: '2024-01-17 11:00',
    remark: '采购与销售订单流转状态',
    children: [
      { id: 47, parentId: 46, dictCode: '0', dictName: '待处理', dictValue: '0', level: 2, sort: 1, status: 1, createTime: '2024-01-17 11:00' },
      { id: 48, parentId: 46, dictCode: '1', dictName: '已确认', dictValue: '1', level: 2, sort: 2, status: 1, createTime: '2024-01-17 11:00' },
      { id: 49, parentId: 46, dictCode: '2', dictName: '配货中', dictValue: '2', level: 2, sort: 3, status: 1, createTime: '2024-01-17 11:00' },
      { id: 50, parentId: 46, dictCode: '3', dictName: '已发货', dictValue: '3', level: 2, sort: 4, status: 1, createTime: '2024-01-17 11:00' },
      { id: 51, parentId: 46, dictCode: '4', dictName: '已完成', dictValue: '4', level: 2, sort: 5, status: 1, createTime: '2024-01-17 11:00' },
      { id: 110, parentId: 46, dictCode: '5', dictName: '已取消', dictValue: '5', level: 2, sort: 6, status: 0, createTime: '2024-01-17 11:00' },
    ],
  },
  {
    id: 52,
    parentId: 0,
    dictCode: 'nation',
    dictName: '民族',
    dictValue: null,
    level: 1,
    sort: 12,
    status: 1,
    createTime: '2024-01-17 11:30',
    remark: '患者民族信息',
    children: [
      { id: 53, parentId: 52, dictCode: '01', dictName: '汉族', dictValue: '01', level: 2, sort: 1, status: 1, createTime: '2024-01-17 11:30' },
      { id: 54, parentId: 52, dictCode: '02', dictName: '蒙古族', dictValue: '02', level: 2, sort: 2, status: 1, createTime: '2024-01-17 11:30' },
      { id: 55, parentId: 52, dictCode: '03', dictName: '回族', dictValue: '03', level: 2, sort: 3, status: 1, createTime: '2024-01-17 11:30' },
      { id: 56, parentId: 52, dictCode: '04', dictName: '藏族', dictValue: '04', level: 2, sort: 4, status: 1, createTime: '2024-01-17 11:30' },
      { id: 57, parentId: 52, dictCode: '05', dictName: '维吾尔族', dictValue: '05', level: 2, sort: 5, status: 1, createTime: '2024-01-17 11:30' },
      { id: 111, parentId: 52, dictCode: '99', dictName: '其他', dictValue: '99', level: 2, sort: 6, status: 1, createTime: '2024-01-17 11:30' },
    ],
  },
  {
    id: 58,
    parentId: 0,
    dictCode: 'yes_no',
    dictName: '是否标识',
    dictValue: null,
    level: 1,
    sort: 13,
    status: 1,
    createTime: '2024-01-17 14:00',
    remark: '通用是/否布尔选项',
    children: [
      { id: 59, parentId: 58, dictCode: '1', dictName: '是', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-17 14:00' },
      { id: 60, parentId: 58, dictCode: '0', dictName: '否', dictValue: '0', level: 2, sort: 2, status: 1, createTime: '2024-01-17 14:00' },
    ],
  },
  {
    id: 61,
    parentId: 0,
    dictCode: 'device_type',
    dictName: '设备类型',
    dictValue: null,
    level: 1,
    sort: 14,
    status: 1,
    createTime: '2024-01-17 14:30',
    remark: '医疗器械设备分类',
    children: [
      { id: 62, parentId: 61, dictCode: '1', dictName: '诊断类', dictValue: '1', level: 2, sort: 1, status: 1, createTime: '2024-01-17 14:30', remark: 'CT、MRI、B超等' },
      { id: 63, parentId: 61, dictCode: '2', dictName: '治疗类', dictValue: '2', level: 2, sort: 2, status: 1, createTime: '2024-01-17 14:30', remark: '放疗设备、透析机等' },
      { id: 64, parentId: 61, dictCode: '3', dictName: '监护类', dictValue: '3', level: 2, sort: 3, status: 1, createTime: '2024-01-17 14:30', remark: '心电监护、呼吸机等' },
      { id: 65, parentId: 61, dictCode: '4', dictName: '检验类', dictValue: '4', level: 2, sort: 4, status: 1, createTime: '2024-01-17 14:30', remark: '生化分析仪、血球仪等' },
      { id: 112, parentId: 61, dictCode: '5', dictName: '手术类', dictValue: '5', level: 2, sort: 5, status: 1, createTime: '2024-01-17 14:30' },
    ],
  },
]
onMounted(() => {
  fetchTypeList()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 主内容布局 ──────────────────────────────────────────────────────────────
.dict-page-body {
  flex: 1;
  min-height: 0;
}

.dict-main-row {
  height: 100%;
}

.dict-type-col,
.dict-data-col {
  display: flex;
  flex-direction: column;
}

// ── 字典类型卡片 ──────────────────────────────────────────────────────────────
.dict-type-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid #e8edf5;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);

  :deep(.el-card__header) {
    padding: 14px 16px;
    border-bottom: 1px solid #f0f2f5;
  }

  :deep(.el-card__body) {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding: 0;
  }
}

.dict-type-search {
  flex-shrink: 0;
  padding: 10px 12px 0;
}

.dict-type-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  height: 100%;
  padding: 15px;
}

.dict-type-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s ease;
  margin-bottom: 2px;

  &:hover {
    background: #f5f7fa;

    .dict-type-item__actions {
      opacity: 1;
    }
  }

  &.is-active {
    background: rgba(47, 91, 255, 0.06);
    border-color: rgba(47, 91, 255, 0.18);

    .dict-type-item__icon {
      color: #2f5bff;
      background: rgba(47, 91, 255, 0.1);
    }

    .dict-type-item__name {
      color: #2f5bff;
      font-weight: 600;
    }
  }

  &__icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background: linear-gradient(135deg, #dbeafe, #e0e7ff);
    color: #4f46e5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 16px;
    transition: all 0.15s;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__name {
    font-size: 14px;
    font-weight: 500;
    color: #111827;
    transition: all 0.15s;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__count {
    font-size: 12px;
    color: #9ca3af;
    margin-top: 2px;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 2px;
    opacity: 0;
    transition: opacity 0.15s ease;
    flex-shrink: 0;
  }
}

.action-btn {
  padding: 4px !important;
  min-height: unset !important;
  color: #64748b !important;

  &:hover {
    color: #2f5bff !important;
    background: rgba(47, 91, 255, 0.08) !important;
  }

  &--danger:hover {
    color: #f56c6c !important;
    background: rgba(245, 108, 108, 0.08) !important;
  }
}

// ── 字典数据卡片 ──────────────────────────────────────────────────────────────
.dict-data-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid #e8edf5;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);

  :deep(.el-card__body) {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding: 0;
  }
}

.dict-data-table-wrap {
  flex: 1;
  overflow-y: auto;
}

.dict-data-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
}

// ── 通用 ─────────────────────────────────────────────────────────────────────
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 0;

  &__left {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__sub {
    font-size: 13px;
    color: #9ca3af;
  }

  .card-title {
    position: relative;
    padding-left: 18px;
    font-size: 16px;
    font-weight: 600;
    color: #111827;

    &::before {
      content: '';
      position: absolute;
      left: 4px;
      top: 3px;
      width: 4px;
      height: 14px;
      border-radius: 999px;
      background: var(--el-color-primary);
      opacity: 0.85;
    }
  }
}

.dict-value-tag {
  font-family: 'SF Mono', Consolas, 'Courier New', monospace;
  font-size: 12px;
  background: #f1f5f9;
  color: #64748b;
  padding: 2px 8px;
  border-radius: 4px;
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}
</style>
