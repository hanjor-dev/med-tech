<template>
  <list-template
    page-class="rebuild-project"
    hero-eyebrow="基础数据"
    hero-title="重建项目与部位"
    hero-desc="管理重建项目与部位信息，支持按部位名称、项目分类等条件筛选。部位与重建项目通过关联部位ID进行关联。"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索名称..."
    :filter-selects="filterSelects"
    filter-create-label="新建部位"
    @filter-search="searchText = $event"
    @filter-reset="handleReset"
    @filter-create="handleCreatePart"
    @filter-change="onFilterChange"
  >
    <!-- Table Panel -->
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">项目列表</div>
            <el-button type="primary" size="small" plain @click="handleCreateProject">
              <el-icon><Plus /></el-icon>新建重建项目
            </el-button>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="treeData"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            row-key="id"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            default-expand-all
            height="100%"
          >
            <!-- 名称列 -->
            <el-table-column label="名称" min-width="200">
              <template #default="{ row }">
                <div class="project-info-cell">
                  <div class="project-avatar" :style="{ background: getAvatarBg(row.name) }">
                    {{ getAvatarText(row.name) }}
                  </div>
                  <div class="project-detail">
                    <div class="role-name">{{ row.name }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.code }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 类型 -->
            <el-table-column label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="row.entityType === 'bodyPart' ? 'primary' : 'success'" size="small">
                  {{ row.entityType === 'bodyPart' ? '部位' : '重建项目' }}
                </el-tag>
              </template>
            </el-table-column>

            <!-- 关联部位（重建项目显示） -->
            <el-table-column label="关联部位" width="120" v-if="false">
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.bodyPartName || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 标准价格 -->
            <el-table-column label="标准价格" width="120" align="right">
              <template #default="{ row }">
                <span class="price-text" v-if="row.standardPrice != null">
                  ¥{{ row.standardPrice.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
                <span class="data-scope-text" v-else>-</span>
              </template>
            </el-table-column>

            <!-- 加急价格 -->
            <el-table-column label="加急价格" width="120" align="right">
              <template #default="{ row }">
                <span class="price-text urgent" v-if="row.urgentPrice != null">
                  ¥{{ row.urgentPrice.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
                <span class="data-scope-text" v-else>-</span>
              </template>
            </el-table-column>

            <!-- 分类 -->
            <el-table-column label="分类" width="100">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.categoryName || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 预计耗时 -->
            <el-table-column label="预计耗时" width="100" align="center">
              <template #default="{ row }">
                <span class="data-scope-text" v-if="row.estimatedHours != null">{{ row.estimatedHours }}h</span>
                <span class="data-scope-text" v-else>-</span>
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

            <!-- 操作 -->
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="action-btns">
                  <el-tooltip :content="row.entityType === 'bodyPart' ? '新增重建项目' : '编辑'" placement="top">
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

      </el-card>
    </div>
  </list-template>

  <!-- 新建/编辑部位弹窗 -->
  <dialog-modal
    v-model="partDialogVisible"
    :title="editingPart ? '编辑部位' : '新建部位'"
    subtitle="配置部位基本信息"
    width="560px"
    @modal-close="partDialogVisible = false"
    @modal-confirm="handleSavePart"
  >
    <div class="part-dialog-shell">
      <el-form :model="partForm" label-position="top" :rules="partRules" ref="partFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="部位名称" prop="name">
              <el-input v-model="partForm.name" placeholder="请输入部位名称" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设计师编号" prop="designerCode">
              <el-input v-model="partForm.designerCode" placeholder="请输入设计师编号（选填）" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number
                v-model="partForm.sort"
                :min="0"
                :precision="0"
                placeholder="数字越小越靠前"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="partForm.status" placeholder="请选择状态" clearable style="width: 100%">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                v-model="partForm.remark"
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

  <!-- 新建/编辑重建项目弹窗 -->
  <dialog-modal
    v-model="projectDialogVisible"
    :title="editingProject ? '编辑重建项目' : '新建重建项目'"
    subtitle="配置重建项目基本信息"
    width="680px"
    @modal-close="projectDialogVisible = false"
    @modal-confirm="handleSaveProject"
  >
    <div class="project-dialog-shell">
      <el-form :model="projectForm" label-position="top" :rules="projectRules" ref="projectFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="关联部位" prop="bodyPartId">
              <el-select v-model="projectForm.bodyPartId" placeholder="请选择关联部位" clearable filterable style="width: 100%">
                <el-option
                  v-for="p in bodyPartSelectOptions"
                  :key="p.id"
                  :label="p.name"
                  :value="p.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目分类">
              <el-select v-model="projectForm.category" placeholder="请选择项目分类" clearable style="width: 100%">
                <el-option label="假体类" value="prosthesis" />
                <el-option label="注射类" value="injection" />
                <el-option label="激光类" value="laser" />
                <el-option label="手术类" value="surgery" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="重建项目名称" prop="name">
              <el-input v-model="projectForm.name" placeholder="请输入重建项目名称" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number
                v-model="projectForm.sort"
                :min="0"
                :precision="0"
                placeholder="数字越小越靠前"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="标准价格">
              <el-input-number
                v-model="projectForm.standardPrice"
                :min="0"
                :precision="2"
                :controls="false"
                placeholder="¥0.00"
                style="width: 100%"
              >
                <template #prefix>¥</template>
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="加急价格">
              <el-input-number
                v-model="projectForm.urgentPrice"
                :min="0"
                :precision="2"
                :controls="false"
                placeholder="¥0.00"
                style="width: 100%"
              >
                <template #prefix>¥</template>
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="预计耗时（小时）">
              <el-input-number
                v-model="projectForm.estimatedHours"
                :min="0"
                :precision="1"
                :step="0.5"
                placeholder="0.0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="projectForm.status" placeholder="请选择状态" clearable style="width: 100%">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="项目说明模板">
              <el-input
                v-model="projectForm.description"
                type="textarea"
                :rows="3"
                maxlength="512"
                show-word-limit
                placeholder="请输入项目说明模板（选填）"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="成形需求模板">
              <el-input
                v-model="projectForm.formingRequirements"
                type="textarea"
                :rows="3"
                maxlength="512"
                show-word-limit
                placeholder="请输入成形需求模板（选填）"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                v-model="projectForm.remark"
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

  <!-- 详情弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    :title="viewingItem?.entityType === 'bodyPart' ? '部位详情' : '重建项目详情'"
    :subtitle="viewingItem?.name || ''"
    width="600px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="detail-dialog-shell" v-if="viewingItem">
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">{{ viewingItem.entityType === 'bodyPart' ? '部位编码' : '项目编码' }}</span>
            <span class="detail-value mono">{{ viewingItem.code || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">{{ viewingItem.entityType === 'bodyPart' ? '部位名称' : '项目名称' }}</span>
            <span class="detail-value strong">{{ viewingItem.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">类型</span>
            <el-tag :type="viewingItem.entityType === 'bodyPart' ? 'primary' : 'success'" size="small">
              {{ viewingItem.entityType === 'bodyPart' ? '部位' : '重建项目' }}
            </el-tag>
          </div>
          <div class="detail-item" v-if="viewingItem.entityType === 'rebuildProject'">
            <span class="detail-label">关联部位</span>
            <span class="detail-value">{{ viewingItem.bodyPartName || '-' }}</span>
          </div>
          <div class="detail-item" v-if="viewingItem.entityType === 'rebuildProject'">
            <span class="detail-label">项目分类</span>
            <span class="detail-value">{{ viewingItem.categoryName || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">排序</span>
            <span class="detail-value">{{ viewingItem.sort ?? 0 }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="status-badge" :class="viewingItem.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
              {{ viewingItem.statusName }}
            </span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingItem.entityType === 'rebuildProject'">
        <div class="detail-section-title">价格信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">标准价格</span>
            <span class="detail-value" v-if="viewingItem.standardPrice != null">
              ¥{{ Number(viewingItem.standardPrice).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
            </span>
            <span class="detail-value" v-else>-</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">加急价格</span>
            <span class="detail-value" v-if="viewingItem.urgentPrice != null">
              ¥{{ Number(viewingItem.urgentPrice).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
            </span>
            <span class="detail-value" v-else>-</span>
          </div>
          <div class="detail-item" v-if="viewingItem.estimatedHours != null">
            <span class="detail-label">预计耗时</span>
            <span class="detail-value">{{ viewingItem.estimatedHours }} 小时</span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingItem.entityType === 'rebuildProject' && (viewingItem.description || viewingItem.formingRequirements)">
        <div class="detail-section-title">模板说明</div>
        <div class="detail-item" v-if="viewingItem.description">
          <span class="detail-label">项目说明模板</span>
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingItem.description }}
          </span>
        </div>
        <div class="detail-item mt-10" v-if="viewingItem.formingRequirements">
          <span class="detail-label">成形需求模板</span>
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingItem.formingRequirements }}
          </span>
        </div>
      </div>

      <div class="detail-section" v-if="viewingItem.entityType === 'bodyPart' && viewingItem.designerCode">
        <div class="detail-section-title">设计师信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">设计师编号</span>
            <span class="detail-value mono">{{ viewingItem.designerCode }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section" v-if="viewingItem.remark">
        <div class="detail-section-title">备注说明</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingItem.remark }}
          </span>
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-title">时间记录</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ viewingItem.createTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间</span>
            <span class="detail-value mono">{{ viewingItem.updateTime }}</span>
          </div>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, shallowRef, computed, onMounted, watch } from 'vue'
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
import listTemplate from '@/components/listTemplate.vue'
import { bodyPartTree, bodyPartOptions as fetchBodyPartOptions, bodyPartCreate, bodyPartUpdate, bodyPartDelete, bodyPartChangeStatus, type BodyPartVO } from '@/api/bodyPart'
import { rebuildProjectTree, rebuildProjectCreate, rebuildProjectUpdate, rebuildProjectDelete, rebuildProjectChangeStatus, rebuildProjectDetail, type RebuildProjectVO } from '@/api/rebuildProject'
import { REBUILD_CATEGORY_OPTIONS } from '@/utils/dict'

// ========== 数据类型 ==========
// BodyPartVO、RebuildProjectVO 已从 @/api/bodyPart、@/api/rebuildProject 导入
// TreeItem 用于统一处理部位和重建项目（接口不包含 entityType，模板中用 'id' in row + parentId 判断）
type TreeItem = BodyPartVO | RebuildProjectVO

interface PartForm {
  parentId: number
  name: string
  designerCode: string
  sort: number
  status: number | null
  remark: string
}

interface ProjectForm {
  parentId: number
  bodyPartId: number | null
  name: string
  standardPrice: number | null
  urgentPrice: number | null
  category: string
  estimatedHours: number | null
  description: string
  formingRequirements: string
  sort: number
  status: number | null
  remark: string
}

// ========== 状态 ==========
const loading = ref(false)
const searchText = ref('')
const filterCategory = ref<string | undefined>()
const filterStatus = ref<number | undefined>()
const tableRef = ref()

const partDialogVisible = ref(false)
const projectDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const partFormRef = ref<FormInstance>()
const projectFormRef = ref<FormInstance>()
const editingPart = ref<BodyPartVO | null>(null)
const editingProject = ref<RebuildProjectVO | null>(null)
const viewingItem = ref<any>(null)

const partForm = ref<PartForm>({
  parentId: 0,
  name: '',
  designerCode: '',
  sort: 0,
  status: 1,
  remark: '',
})

const projectForm = ref<ProjectForm>({
  parentId: 0,
  bodyPartId: null,
  name: '',
  standardPrice: null,
  urgentPrice: null,
  category: '',
  estimatedHours: null,
  description: '',
  formingRequirements: '',
  sort: 0,
  status: 1,
  remark: '',
})

// ========== 树形数据（由 loadData 填充，使用 shallowRef 避免深层响应式） ==========
const flatData = shallowRef<any[]>([])
const treeData = shallowRef<any[]>([])

// ========== 部位选项（用于新建重建项目下拉，从 treeData 提取） ==========
const bodyPartSelectOptions = computed(() =>
  treeData.value
    .filter(item => item.entityType === 'bodyPart' && item.status === 1)
    .map(p => ({ id: p.id, name: p.name }))
)

// ========== 统计数据（Stats） ==========
const stats = computed(() => [
  { label: '部位总数', value: flatData.value.filter(o => o.entityType === 'bodyPart').length.toString(), icon: OfficeBuilding },
  { label: '重建项目', value: flatData.value.filter(o => o.entityType === 'rebuildProject').length.toString(), icon: CircleCheck },
  { label: '正常数量', value: flatData.value.filter(o => o.status === 1).length.toString(), icon: CircleCheck },
  { label: '已停用', value: flatData.value.filter(o => o.status === 0).length.toString(), icon: Delete },
])

// ========== 筛选项配置 ==========
const filterSelects = [
  {
    modelKey: 'category',
    placeholder: '项目分类',
    options: REBUILD_CATEGORY_OPTIONS,
  },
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
  if (key === 'category') filterCategory.value = value
  if (key === 'status') filterStatus.value = value
}

// ========== 计算属性 ==========
// treeData 已改为 ref，由 loadData 填充并构建树形结构
// 搜索/筛选逻辑在 loadData 中处理（watch filterCategory/filterStatus 自动触发）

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
    const [parts, projects] = await Promise.all([
      bodyPartTree(),
      rebuildProjectTree(filterCategory.value),
    ])
    // 递归扁平化全部节点
    const allParts = flatParts(parts)
    const allProjects = flatProjects(projects)
    allParts.forEach(p => { (p as any).entityType = 'bodyPart' })
    allProjects.forEach(p => { (p as any).entityType = 'rebuildProject' })
    flatData.value = [...allParts, ...allProjects]

    // 构建项目查找映射（id → 项目节点）
    const projectMap = new Map<number, any>()
    allProjects.forEach(p => projectMap.set(p.id, p))

    // 构建部位节点副本（不含 children，防止引用混乱）
    const partsMap = new Map<number, any>()
    allParts.forEach(p => partsMap.set(p.id, { ...p, children: [] }))

    // 构建项目树（子项目挂在父项目下）
    projects.forEach(root => buildProjectTree(root, projectMap))
    // 将顶级项目（parentId === 0）挂到对应部位下
    allProjects.filter(p => p.parentId === 0).forEach(p => {
      if (partsMap.has(p.bodyPartId)) {
        partsMap.get(p.bodyPartId).children.push(p)
      }
    })

    treeData.value = Array.from(partsMap.values())
  } catch {
    // error handled by http interceptor
  } finally {
    loading.value = false
  }
}

// 递归构建项目子节点
const buildProjectTree = (node: RebuildProjectVO, projectMap: Map<number, RebuildProjectVO>) => {
  const children = projectMapEntries(projectMap).filter(p => p.parentId === node.id)
  ;(node as any).children = children
  children.forEach(child => buildProjectTree(child, projectMap))
}

// Map.values 转数组
const projectMapEntries = (m: Map<number, RebuildProjectVO>): RebuildProjectVO[] => Array.from(m.values())

// 递归扁平化部位树
const flatParts = (list: BodyPartVO[]): BodyPartVO[] => {
  return list.reduce<BodyPartVO[]>((acc, item) => {
    acc.push({ ...item, children: [] })
    if (item.children?.length) {
      acc.push(...flatParts(item.children as BodyPartVO[]))
    }
    return acc
  }, [])
}

// 递归扁平化项目树
const flatProjects = (list: RebuildProjectVO[]): RebuildProjectVO[] => {
  return list.reduce<RebuildProjectVO[]>((acc, item) => {
    acc.push({ ...item, children: [] })
    if (item.children?.length) {
      acc.push(...flatProjects(item.children as RebuildProjectVO[]))
    }
    return acc
  }, [])
}

const handleReset = () => {
  searchText.value = ''
  filterCategory.value = undefined
  filterStatus.value = undefined
}

const handleCurrentChange = (_row: any) => {}

// ========== 部位操作 ==========
const handleCreatePart = () => {
  editingPart.value = null
  partForm.value = { parentId: 0, name: '', designerCode: '', sort: 0, status: 1, remark: '' }
  partDialogVisible.value = true
}

const handleEditPart = (part: BodyPartVO) => {
  editingPart.value = part
  partForm.value = {
    parentId: part.parentId,
    name: part.name,
    designerCode: part.designerCode ?? '',
    sort: part.sort ?? 0,
    status: part.status,
    remark: part.remark ?? '',
  }
  partDialogVisible.value = true
}

// ========== 重建项目操作 ==========
const handleCreateProject = () => {
  editingProject.value = null
  projectForm.value = {
    parentId: 0,
    bodyPartId: null,
    name: '',
    standardPrice: null,
    urgentPrice: null,
    category: '',
    estimatedHours: null,
    description: '',
    formingRequirements: '',
    sort: 0,
    status: 1,
    remark: '',
  }
  projectDialogVisible.value = true
}

const handleEditProject = (project: RebuildProjectVO) => {
  editingProject.value = project
  projectForm.value = {
    parentId: project.parentId,
    bodyPartId: project.bodyPartId,
    name: project.name,
    standardPrice: project.standardPrice ?? null,
    urgentPrice: project.urgentPrice ?? null,
    category: project.category ?? '',
    estimatedHours: project.estimatedHours ?? null,
    description: project.description ?? '',
    formingRequirements: project.formingRequirements ?? '',
    sort: project.sort ?? 0,
    status: project.status,
    remark: project.remark ?? '',
  }
  projectDialogVisible.value = true
}

// ========== 统一操作 ==========
const handleEdit = (row: any) => {
  if (row.entityType === 'bodyPart') {
    handleEditPart(row as BodyPartVO)
  } else {
    handleEditProject(row as RebuildProjectVO)
  }
}

const handleView = (row: any) => {
  viewingItem.value = row
  detailDialogVisible.value = true
}

const handleSavePart = async () => {
  if (!partFormRef.value) return
  await partFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingPart.value) {
          await bodyPartUpdate(editingPart.value.id, {
            name: partForm.value.name,
            designerCode: partForm.value.designerCode || undefined,
            sort: partForm.value.sort || undefined,
            status: partForm.value.status ?? undefined,
            remark: partForm.value.remark || undefined,
          })
          ElMessage.success('修改成功')
        } else {
          await bodyPartCreate({
            parentId: partForm.value.parentId,
            name: partForm.value.name,
            designerCode: partForm.value.designerCode || undefined,
            sort: partForm.value.sort || undefined,
            status: partForm.value.status ?? undefined,
            remark: partForm.value.remark || undefined,
          })
          ElMessage.success('创建成功')
        }
        partDialogVisible.value = false
        loadData()
      } catch {
        // error handled by http interceptor
      }
    }
  })
}

const handleSaveProject = async () => {
  if (!projectFormRef.value) return
  await projectFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingProject.value) {
          await rebuildProjectUpdate(editingProject.value.id, {
            name: projectForm.value.name,
            bodyPartId: projectForm.value.bodyPartId ?? undefined,
            parentId: projectForm.value.parentId,
            standardPrice: projectForm.value.standardPrice ?? undefined,
            urgentPrice: projectForm.value.urgentPrice ?? undefined,
            category: projectForm.value.category || undefined,
            estimatedHours: projectForm.value.estimatedHours ?? undefined,
            description: projectForm.value.description || undefined,
            formingRequirements: projectForm.value.formingRequirements || undefined,
            sort: projectForm.value.sort || undefined,
            status: projectForm.value.status ?? undefined,
            remark: projectForm.value.remark || undefined,
          })
          ElMessage.success('修改成功')
        } else {
          await rebuildProjectCreate({
            bodyPartId: projectForm.value.bodyPartId!,
            parentId: projectForm.value.parentId,
            name: projectForm.value.name,
            standardPrice: projectForm.value.standardPrice ?? undefined,
            urgentPrice: projectForm.value.urgentPrice ?? undefined,
            category: projectForm.value.category || undefined,
            estimatedHours: projectForm.value.estimatedHours ?? undefined,
            description: projectForm.value.description || undefined,
            formingRequirements: projectForm.value.formingRequirements || undefined,
            sort: projectForm.value.sort || undefined,
            status: projectForm.value.status ?? undefined,
            remark: projectForm.value.remark || undefined,
          })
          ElMessage.success('创建成功')
        }
        projectDialogVisible.value = false
        loadData()
      } catch {
        // error handled by http interceptor
      }
    }
  })
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除「${row.name}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    if (row.entityType === 'bodyPart') {
      await bodyPartDelete(row.id)
    } else {
      await rebuildProjectDelete(row.id)
    }
    ElMessage.success('删除成功')
    loadData()
  } catch {
    // user cancel or error
  }
}

const handleToggleStatus = async (row: any) => {
  const newStatus = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}「${row.name}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    if (row.entityType === 'bodyPart') {
      await bodyPartChangeStatus(row.id, newStatus)
    } else {
      await rebuildProjectChangeStatus(row.id, newStatus)
    }
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel or error
  }
}

// ========== 校验规则 ==========
const partRules: FormRules = {
  name: [{ required: true, message: '请输入部位名称', trigger: 'blur' }],
}

const projectRules: FormRules = {
  bodyPartId: [{ required: true, message: '请选择关联部位', trigger: 'change' }],
  name: [{ required: true, message: '请输入重建项目名称', trigger: 'blur' }],
}

// ========== 生命周期 ==========
watch([filterCategory, filterStatus], () => {
  loadData()
})

watch(searchText, () => {
  // 搜索防抖，300ms 后重新加载
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => loadData(), 300)
})

let searchTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 项目信息列 ──
.project-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .project-avatar {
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

  .project-detail {
    min-width: 0;
  }
}

.action-btns {
  display: flex;
  align-items: center;
  gap: 0;
}

.price-text {
  font-size: 13px;
  font-weight: 600;
  color: #f56c6c;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;

  &.urgent {
    color: #e6a23c;
  }
}

// ── 详情弹窗内部 ──
.detail-dialog-shell {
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

  &.mt-10 {
    margin-top: 12px;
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

// ── 弹窗 ──
.part-dialog-shell,
.project-dialog-shell {
  padding: 8px 0;
}
</style>
