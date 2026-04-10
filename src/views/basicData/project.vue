<template>
  <list-template
    page-class="rebuild-project"
    hero-eyebrow="基础数据"
    hero-title="重建项目与部位"
    hero-desc="管理重建项目与部位信息，支持按项目分类等条件筛选。"
    :stats="stats"
    :hide-filter="true"
    :filter-selects="filterSelects"

  >
    <!-- Tree Table Panel -->
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">部位与重建项目</span>
            <div class="card-actions">
              <el-button type="primary" :icon="Plus" size="small" @click="handleCreatePart">
                新建部位
              </el-button>
              <el-button :icon="Plus" size="small" plain @click="handleCreateProject(null)">
                新建重建项目
              </el-button>
            </div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="filteredTreeData"
            row-key="id"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            default-expand-all
            height="100%"
          >
            <el-table-column label="名称" min-width="200">
              <template #default="{ row }">
                <div class="project-tree-name-cell">
                  <i class="iconfont project-tree-icon" :class="getTreeIconClass(row)">&#xe641;</i>
                  <span class="project-tree-name-cell__label">{{ row.name }}</span>
                  <el-tag v-if="row.code" size="small" effect="plain" class="project-tree-code-tag">{{ row.code }}</el-tag>
                  <span v-if="row.children?.length" class="project-tree-name-cell__count">{{ row.children.length }}</span>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="分类" width="100">
              <template #default="{ row }">
                <span v-if="row.categoryName" class="project-category-tag">{{ row.categoryName }}</span>
                <span v-else class="project-level-tag" :class="getLevelClass(row.level)">
                  {{ getLevelLabel(row.level) }}
                </span>
              </template>
            </el-table-column>

            <!-- <el-table-column label="标准价格" width="120" align="right">
              <template #default="{ row }">
                <span class="price-text" v-if="row.standardPrice != null">
                  ¥{{ Number(row.standardPrice).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
                <span class="data-scope-text" v-else>-</span>
              </template>
            </el-table-column>

            <el-table-column label="加急价格" width="120" align="right">
              <template #default="{ row }">
                <span class="price-text urgent" v-if="row.urgentPrice != null">
                  ¥{{ Number(row.urgentPrice).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
                <span class="data-scope-text" v-else>-</span>
              </template>
            </el-table-column> -->

            <el-table-column label="排序" width="70" align="center">
              <template #default="{ row }">
                <span class="project-sort-num">{{ row.sort ?? 0 }}</span>
              </template>
            </el-table-column>

            <el-table-column label="状态" width="150">
              <template #default="{ row }">
                <div class="status-cell">
                  <el-switch :model-value="row.status === 1" @change="handleToggleStatus(row)" />
                  <span class="status-badge" :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                    {{ row.statusName }}
                  </span>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <div class="table-actions">
                  <el-button v-if="row.entityType === 'bodyPart' || row.level === 2" text :icon="Plus" title="新增子项" @click="handleCreateChild(row)" />
                  <el-button text :icon="Edit" @click="handleEdit(row)" />
                  <el-button text :icon="Delete" style="color: #f56c6c" @click="handleDelete(row)" />
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
    </div>

    <!-- Detail Panel -->
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedItem }">
        <div v-if="!selectedItem" class="detail-empty">
          <el-empty description="请从左侧选择一项" :image-size="80" />
        </div>

        <el-card v-if="selectedItem" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">详情</div>
            </div>
          </template>

          <div class="role-detail">
            <div class="detail-header">
              <div class="detail-role-name">{{ selectedItem.name }}</div>
              <span class="status-badge"
                :class="selectedItem.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedItem.statusName }}
              </span>
            </div>

            <span class="tree-level-tag" :class="getLevelClass(selectedItem.level)" style="margin: 6px 0 12px; display: inline-block;">
              {{ getLevelLabel(selectedItem.level) }}
            </span>

            <div class="detail-stats" v-if="selectedItem.entityType === 'rebuildProject'">
              <div class="detail-stat">
                <p class="detail-label">标准价格</p>
                <p class="detail-value" v-if="selectedItem.standardPrice != null">
                  ¥{{ Number(selectedItem.standardPrice).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </p>
                <p class="detail-value" v-else>-</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">加急价格</p>
                <p class="detail-value" v-if="selectedItem.urgentPrice != null">
                  ¥{{ Number(selectedItem.urgentPrice).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </p>
                <p class="detail-value" v-else>-</p>
              </div>
            </div>
            <div class="detail-stats" v-if="selectedItem.entityType === 'rebuildProject'">
              <div class="detail-stat">
                <p class="detail-label">项目分类</p>
                <p class="detail-value">{{ selectedItem.categoryName || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">关联部位</p>
                <p class="detail-value">{{ selectedItem.bodyPartName || '-' }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">排序</p>
                <p class="detail-value">{{ selectedItem.sort ?? 0 }}</p>
              </div>
              <div class="detail-stat" v-if="selectedItem.entityType === 'bodyPart'">
                <p class="detail-label">设计师编号</p>
                <p class="detail-value mono">{{ selectedItem.designerCode || '-' }}</p>
              </div>
            </div>
            <div class="detail-item" v-if="selectedItem.entityType === 'rebuildProject' && selectedItem.estimatedHours != null">
              <p class="detail-label">预计耗时</p>
              <p class="detail-value">{{ selectedItem.estimatedHours }} 小时</p>
            </div>
            <div class="detail-item" v-if="selectedItem.remark">
              <p class="detail-label">备注说明</p>
              <p class="detail-value">{{ selectedItem.remark }}</p>
            </div>
            <div class="detail-item">
              <p class="detail-label">创建时间</p>
              <p class="detail-value">{{ formatDate(selectedItem.createTime) }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedItem)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleView(selectedItem)">
                <el-icon><View /></el-icon>查看详情
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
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
    <div class="dialog-shell">
      <el-form :model="partForm" label-position="top" :rules="partRules" ref="partFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="部位名称" prop="name">
              <el-input v-model="partForm.name" placeholder="请输入部位名称" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设计师编号">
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
              <el-switch v-model="partForm.enabled" active-text="启用" />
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
    <div class="dialog-shell">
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
                <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="name">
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
              <el-switch v-model="projectForm.enabled" active-text="启用" />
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
            <span class="detail-label">层级</span>
            <el-tag :type="getLevelTagType(viewingItem.level)" size="small">
              {{ getLevelLabel(viewingItem.level) }}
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
        <div class="detail-item" v-if="viewingItem.formingRequirements" style="margin-top: 12px">
          <span class="detail-label">成形需求模板</span>
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingItem.formingRequirements }}
          </span>
        </div>
      </div>

      <div class="detail-section" v-if="viewingItem.entityType === 'bodyPart' && viewingItem.designerCode">
        <div class="detail-section-title">设计师信息</div>
        <div class="detail-item">
          <span class="detail-label">设计师编号</span>
          <span class="detail-value mono">{{ viewingItem.designerCode }}</span>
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
            <span class="detail-value mono">{{ formatDate(viewingItem.createTime) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间</span>
            <span class="detail-value mono">{{ formatDate(viewingItem.updateTime) }}</span>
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
  View,
  Plus,
  OfficeBuilding,
  CircleCheck,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import listTemplate from '@/components/listTemplate.vue'
import { bodyPartTree, bodyPartOptions as fetchBodyPartOptions, bodyPartCreate, bodyPartUpdate, bodyPartDelete, bodyPartChangeStatus, type BodyPartVO } from '@/api/bodyPart'
import {
  rebuildProjectTree,
  rebuildProjectCreate,
  rebuildProjectUpdate,
  rebuildProjectDelete,
  rebuildProjectChangeStatus,
  type RebuildProjectVO,
} from '@/api/rebuildProject'
import { getDictOptions } from '@/utils/dict'

// ========== 统一树节点类型 ==========
type TreeNode = BodyPartVO | RebuildProjectVO
interface PartForm {
  name: string
  designerCode: string
  sort: number
  enabled: boolean
  remark: string
}
interface ProjectForm {
  bodyPartId: number | null
  parentId: number
  name: string
  standardPrice: number | null
  urgentPrice: number | null
  category: string
  estimatedHours: number | null
  description: string
  formingRequirements: string
  sort: number
  enabled: boolean
  remark: string
}

// ========== 状态 ==========
const loading = ref(false)
const filterCategory = ref<string | undefined>()
const filterStatus = ref<number | undefined>()
const selectedItem = ref<any>(null)
const tableRef = ref()

const partDialogVisible = ref(false)
const projectDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const partFormRef = ref<FormInstance>()
const projectFormRef = ref<FormInstance>()
const editingPart = ref<BodyPartVO | null>(null)
const editingProject = ref<RebuildProjectVO | null>(null)
const viewingItem = ref<any>(null)

// 用于新建子项时记住父节点
let pendingParentId: number | null = null
let pendingParentType: 'bodyPart' | 'project' | null = null

const partForm = ref<PartForm>({
  name: '',
  designerCode: '',
  sort: 0,
  enabled: true,
  remark: '',
})

const projectForm = ref<ProjectForm>({
  bodyPartId: null,
  parentId: 0,
  name: '',
  standardPrice: null,
  urgentPrice: null,
  category: '',
  estimatedHours: null,
  description: '',
  formingRequirements: '',
  sort: 0,
  enabled: true,
  remark: '',
})

// ========== 原始树数据缓存 ==========
const bodyPartsRaw = shallowRef<BodyPartVO[]>([])
const rebuildProjectsRaw = shallowRef<RebuildProjectVO[]>([])

// ========== 合并后的完整树 ==========
const unifiedTree = shallowRef<any[]>([])

// ========== 字典数据 ==========
const categoryOptions = ref<{ label: string; value: string }[]>([])

// ========== 部位下拉选项 ==========
const bodyPartSelectOptions = computed(() => {
  const flat: any[] = []
  const flatten = (list: any[]) => {
    list.forEach(item => {
      flat.push({ id: item.id, name: item.name })
      if (item.children?.length) flatten(item.children)
    })
  }
  flatten(bodyPartsRaw.value)
  return flat.filter(p => p.id)
})

// ========== 扁平化所有节点（用于统计，使用 any 避免属性冲突） ==========
const flatAllItems = shallowRef<any[]>([])

const updateFlatItems = () => {
  const result: any[] = []
  const flatten = (list: any[]) => {
    list.forEach(item => {
      result.push(item)
      if (item.children?.length) flatten(item.children)
    })
  }
  flatten(unifiedTree.value)
  flatAllItems.value = result
}

watch(unifiedTree, () => {
  updateFlatItems()
})

const stats = computed(() => [
  {
    label: '部位',
    value: flatAllItems.value.filter(o => o.entityType === 'bodyPart').length.toString(),
    icon: OfficeBuilding,
  },
  {
    label: '重建项目',
    value: flatAllItems.value.filter(o => o.entityType === 'rebuildProject').length.toString(),
    icon: CircleCheck,
  },
  {
    label: '正常',
    value: flatAllItems.value.filter(o => o.status === 1).length.toString(),
    icon: CircleCheck,
  },
  {
    label: '已停用',
    value: flatAllItems.value.filter(o => o.status === 0).length.toString(),
    icon: Delete,
  },
])

// ========== 筛选项配置 ==========
const filterSelects = computed(() => [
  // {
  //   modelKey: 'category',
  //   placeholder: '项目分类',
  //   options: categoryOptions.value,
  // },
  // {
  //   modelKey: 'status',
  //   placeholder: '状态',
  //   options: [
  //     { label: '正常', value: 1 },
  //     { label: '停用', value: 0 },
  //   ],
  // },
])

const onFilterChange = (key: string, value: any) => {
  if (key === 'category') filterCategory.value = value
  if (key === 'status') filterStatus.value = value
  loadData()
}

// ========== 过滤后的树（使用 any 避免模板访问运行时注入属性） ==========
const filteredTreeData = shallowRef<any[]>([])

const applyFilter = () => {
  let category = filterCategory.value
  let status = filterStatus.value

  if (!category && !status) {
    filteredTreeData.value = unifiedTree.value
    return
  }

  const filterNode = (node: any): any | null => {
    const matchesCategory = !category || node.entityType !== 'rebuildProject' || node.category === category
    const matchesStatus = status === undefined || node.status === status

    const filteredChildren = (node.children || [])
      .map((child: any) => filterNode(child))
      .filter((n: any) => n !== null)

    if ((matchesCategory && matchesStatus) || filteredChildren.length > 0) {
      return { ...node, children: filteredChildren }
    }
    return null
  }

  filteredTreeData.value = unifiedTree.value
    .map((node: any) => filterNode(node))
    .filter((node: any) => node !== null)
}

watch([unifiedTree, filterCategory, filterStatus], () => {
  applyFilter()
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
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585', '#f08080', '#20b2aa']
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

const getLevelLabel = (level: number): string => {
  if (level === 1) return '部位'
  if (level === 2) return '重建项目'
  if (level === 3) return '子项'
  return '未知'
}

const getLevelClass = (level: number): string => {
  if (level === 1) return 'level-part'
  if (level === 2) return 'level-project'
  if (level === 3) return 'level-sub'
  return ''
}

const getTreeIconClass = (row: any): string => {
  if (row.level === 1 || row.entityType === 'bodyPart') return 'icon-level-part'
  if (row.level === 2) return 'icon-level-project'
  return 'icon-level-sub'
}

const getLevelTagType = (level: number): string => {
  if (level === 1) return 'primary'
  if (level === 2) return 'success'
  return 'warning'
}

// ========== 加载数据 ==========
const loadData = async () => {
  loading.value = true
  try {
    const [parts, projects] = await Promise.all([
      bodyPartTree(),
      rebuildProjectTree(filterCategory.value),
    ])
    bodyPartsRaw.value = parts || []
    rebuildProjectsRaw.value = projects || []

    // 为部位节点注入 entityType（保留原有 children 结构）
    const injectType = (list: any[], type: string): any[] =>
      list.map((item: any) => ({ ...item, entityType: type, children: item.children ? injectType(item.children, type) : [] }))

    const partsWithType = injectType(parts || [], 'bodyPart')

    // 重建项目已经是树形结构，直接注入 entityType
    const injectProjectType = (list: any[]): any[] =>
      list.map((item: any) => ({ ...item, entityType: 'rebuildProject', children: item.children ? injectProjectType(item.children) : [] }))
    const projectsWithType = injectProjectType(projects || [])

    // 将顶级项目（parentId === 0）挂到对应的部位下，保留重建项目自己的树形结构
    const result = partsWithType.map((part: any) => {
      const topLevelProjects = projectsWithType.filter(p => p.bodyPartId === part.id && p.parentId === 0)
      return { ...part, children: [...(part.children || []), ...topLevelProjects] }
    })

    unifiedTree.value = result
    applyFilter()
    updateFlatItems()
  } catch {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
}

// ========== 合并树数据（部位树 + 重建项目树） ==========
const mergeTrees = (parts: any[], projects: any[]): any[] => {
  // 为部位节点注入 entityType
  const injectType = (list: any[], type: string): any[] =>
    list.map((item: any) => ({ ...item, entityType: type, children: item.children ? injectType(item.children, type) : [] }))

  // 为重建项目注入 entityType
  const injectProjectType = (list: any[]): any[] =>
    list.map((item: any) => ({ ...item, entityType: 'rebuildProject', children: item.children ? injectProjectType(item.children) : [] }))

  const partsWithType = injectType(parts || [], 'bodyPart')
  const projectsWithType = injectProjectType(projects || [])

  // 将顶级项目（parentId === 0）挂到对应的部位下
  return partsWithType.map((part: any) => {
    const topLevelProjects = projectsWithType.filter(p => p.bodyPartId === part.id && p.parentId === 0)
    return { ...part, children: [...(part.children || []), ...topLevelProjects] }
  })
}

watch([filterCategory, filterStatus], () => {
  loadData()
})

onMounted(async () => {
  // 字典 dictCode="13" 是项目分类
  categoryOptions.value = await getDictOptions('13')
  loadData()
})

// ========== 行选中 ==========
const handleCurrentChange = (row: TreeNode | null) => {
  selectedItem.value = row
}

// ========== 部位操作 ==========
const handleCreatePart = () => {
  editingPart.value = null
  pendingParentType = null
  pendingParentId = null
  partForm.value = { name: '', designerCode: '', sort: 0, enabled: true, remark: '' }
  partDialogVisible.value = true
}

const handleEditPart = (part: BodyPartVO) => {
  editingPart.value = part
  pendingParentType = null
  pendingParentId = null
  partForm.value = {
    name: part.name,
    designerCode: part.designerCode ?? '',
    sort: part.sort ?? 0,
    enabled: part.status === 1,
    remark: part.remark ?? '',
  }
  partDialogVisible.value = true
}

// ========== 重建项目操作 ==========
const handleCreateProject = (parent: any | null) => {
  editingProject.value = null
  pendingParentType = parent ? 'project' : null
  pendingParentId = parent?.id ?? null
  projectForm.value = {
    bodyPartId: parent?.entityType === 'bodyPart' ? parent.id : (parent?.bodyPartId ?? null),
    parentId: parent?.entityType === 'bodyPart' ? 0 : (parent?.id ?? 0),
    name: '',
    standardPrice: null,
    urgentPrice: null,
    category: '',
    estimatedHours: null,
    description: '',
    formingRequirements: '',
    sort: 0,
    enabled: true,
    remark: '',
  }
  projectDialogVisible.value = true
}

const handleCreateChild = (row: any) => {
  if (row.entityType === 'bodyPart') {
    // 新建重建项目，挂在该部位下
    handleCreateProject(row)
  } else {
    // 新建子项目，挂在该项目下
    handleCreateProject(row)
  }
}

const handleEditProject = (project: RebuildProjectVO) => {
  editingProject.value = project
  pendingParentType = null
  pendingParentId = null
  projectForm.value = {
    bodyPartId: project.bodyPartId,
    parentId: project.parentId,
    name: project.name,
    standardPrice: project.standardPrice ?? null,
    urgentPrice: project.urgentPrice ?? null,
    category: project.category ?? '',
    estimatedHours: project.estimatedHours ?? null,
    description: project.description ?? '',
    formingRequirements: project.formingRequirements ?? '',
    sort: project.sort ?? 0,
    enabled: project.status === 1,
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

const handleView = async (row: any) => {
  viewingItem.value = row
  detailDialogVisible.value = true
}

const handleSavePart = async () => {
  if (!partFormRef.value) return
  await partFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const payload: any = {
          name: partForm.value.name,
          parentId: pendingParentType === 'bodyPart' && pendingParentId ? pendingParentId : 0,
          designerCode: partForm.value.designerCode || undefined,
          sort: partForm.value.sort || undefined,
          status: partForm.value.enabled ? 1 : 0,
          remark: partForm.value.remark || undefined,
        }
        if (editingPart.value) {
          await bodyPartUpdate(editingPart.value.id, {
            name: partForm.value.name,
            designerCode: partForm.value.designerCode || undefined,
            sort: partForm.value.sort || undefined,
            status: partForm.value.enabled ? 1 : 0,
            remark: partForm.value.remark || undefined,
          })
          ElMessage.success('修改成功')
        } else {
          await bodyPartCreate(payload)
          ElMessage.success('创建成功')
        }
        partDialogVisible.value = false
        loadData()
      } catch {
        // error handled by interceptor
      }
    }
  })
}

const handleSaveProject = async () => {
  if (!projectFormRef.value) return
  await projectFormRef.value.validate(async (valid) => {
    if (valid) {
      if (!projectForm.value.bodyPartId) {
        ElMessage.warning('请选择关联部位')
        return
      }
      try {
        const payload = {
          bodyPartId: projectForm.value.bodyPartId,
          parentId: projectForm.value.parentId,
          name: projectForm.value.name,
          standardPrice: projectForm.value.standardPrice ?? undefined,
          urgentPrice: projectForm.value.urgentPrice ?? undefined,
          category: projectForm.value.category || undefined,
          estimatedHours: projectForm.value.estimatedHours ?? undefined,
          description: projectForm.value.description || undefined,
          formingRequirements: projectForm.value.formingRequirements || undefined,
          sort: projectForm.value.sort || undefined,
          status: projectForm.value.enabled ? 1 : 0,
          remark: projectForm.value.remark || undefined,
        }
        if (editingProject.value) {
          await rebuildProjectUpdate(editingProject.value.id, {
            bodyPartId: projectForm.value.bodyPartId,
            parentId: projectForm.value.parentId,
            name: projectForm.value.name,
            standardPrice: projectForm.value.standardPrice ?? undefined,
            urgentPrice: projectForm.value.urgentPrice ?? undefined,
            category: projectForm.value.category || undefined,
            estimatedHours: projectForm.value.estimatedHours ?? undefined,
            description: projectForm.value.description || undefined,
            formingRequirements: projectForm.value.formingRequirements || undefined,
            sort: projectForm.value.sort || undefined,
            status: projectForm.value.enabled ? 1 : 0,
            remark: projectForm.value.remark || undefined,
          })
          ElMessage.success('修改成功')
        } else {
          await rebuildProjectCreate(payload as any)
          ElMessage.success('创建成功')
        }
        projectDialogVisible.value = false
        loadData()
      } catch {
        // error handled by interceptor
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
    if (selectedItem.value?.id === row.id) {
      selectedItem.value = null
    }
    loadData()
  } catch {
    // user cancel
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
    // user cancel
  }
}

const handleReset = () => {
  filterCategory.value = undefined
  filterStatus.value = undefined
}

// ========== 校验规则 ==========
const partRules: FormRules = {
  name: [{ required: true, message: '请输入部位名称', trigger: 'blur' }],
}

const projectRules: FormRules = {
  bodyPartId: [{ required: true, message: '请选择关联部位', trigger: 'change' }],
  name: [{ required: true, message: '请输入重建项目名称', trigger: 'blur' }],
}
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 树形节点名称列样式（参考 resource.vue） ──
.project-tree-name-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 22px;

  .project-tree-icon {
    flex-shrink: 0;
    font-size: 18px;
    color: #2f5bff;

    &.icon-level-part {
      color: #2f5bff;
    }

    &.icon-level-project {
      color: #67c23a;
    }

    &.icon-level-sub {
      color: #909399;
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

.project-tree-code-tag {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #64748b;
  letter-spacing: 0.02em;
}

.project-level-tag {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  white-space: nowrap;
  letter-spacing: 0.02em;

  &.level-part {
    background: #dbeafe;
    color: #1d4ed8;
  }

  &.level-project {
    background: #dcfce7;
    color: #15803d;
  }

  &.level-sub {
    background: #fef9c3;
    color: #854d0e;
  }
}

.project-category-tag {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  white-space: nowrap;
  letter-spacing: 0.02em;
  background: #f3e8ff;
  color: #7e22ce;
}

.project-sort-num {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
}

// ── 价格 ──
.price-text {
  font-size: 13px;
  font-weight: 600;
  color: #f56c6c;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;

  &.urgent {
    color: #e6a23c;
  }
}

// ── 详情弹窗内部样式 ──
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
.dialog-shell {
  padding: 8px 0;
}
</style>
