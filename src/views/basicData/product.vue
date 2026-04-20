<template>
  <list-template
    page-class="product"
    hero-eyebrow="基础数据"
    hero-title="产品管理"
    hero-desc="管理系统产品信息，支持按产品名称、产品分类、关联注册证、状态等条件筛选。"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索产品名称或编码..."
    :filter-selects="filterSelects"
    filter-create-label="新建产品"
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
            <div class="card-title">产品列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden; position: relative;">
          <el-table
            ref="tableRef"
            :data="productTreeData"
            row-key="uid"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            default-expand-all
            height="100%"
          >
            <el-table-column label="名称" min-width="160">
              <template #default="{ row }">
                <div class="product-tree-name-cell">
                  <i class="iconfont product-tree-icon" :class="getTreeIconClass(row)">&#xe641;</i>
                  <span class="product-tree-name-cell__label">{{ row.name }}</span>
                  <el-tag v-if="row.code" size="small" effect="plain" class="product-tree-code-tag">{{ row.code }}</el-tag>
                  <span v-if="row.level === 1 && row.children?.length" class="product-tree-name-cell__count">{{ row.children.length }}</span>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="分类" >
              <template #default="{ row }">
                <span v-if="row.categoryName" class="product-category-tag">{{ row.categoryName }}</span>
                <span v-else class="product-level-tag" :class="getLevelClass(row.level)">
                  {{ getLevelLabel(row.level) }}
                </span>
              </template>
            </el-table-column>

            <el-table-column label="关联注册证" >
              <template #default="{ row }">
                <span v-if="row.certNo" class="cert-link" @click="handleViewCert(row)">
                  {{ row.certNo }}
                </span>
                <span v-else class="data-scope-text" style="color: #d1d5db">-</span>
              </template>
            </el-table-column>

            <el-table-column label="标准价格" >
              <template #default="{ row }">
                <span v-if="row.price != null" class="price-text">
                  ¥{{ Number(row.price).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
                <span v-else class="data-scope-text">-</span>
              </template>
            </el-table-column>

            <el-table-column label="状态">
              <template #default="{ row }">
                <span class="status-badge" :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ row.statusName }}
                </span>
              </template>
            </el-table-column>

            <el-table-column label="操作"  fixed="right">
              <template #default="{ row }">
                <template v-if="row.level === 1">
                  <el-dropdown trigger="click" @command="(cmd) => handleCommand(cmd, row)">
                    <el-button text :icon="MoreFilled" />
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="addSpec">
                          <el-icon><Plus /></el-icon>添加规格
                        </el-dropdown-item>
                        <el-dropdown-item command="edit" :divided="true">
                          <el-icon><Edit /></el-icon>编辑产品
                        </el-dropdown-item>
                        <el-dropdown-item command="view">
                          <el-icon><View /></el-icon>查看详情
                        </el-dropdown-item>
                        <el-dropdown-item command="toggle">
                          <el-icon><Switch /></el-icon>
                          {{ row.status === 1 ? '停用产品' : '启用产品' }}
                        </el-dropdown-item>
                        <el-dropdown-item command="delete" divided>
                          <span style="color: #e11d48">
                            <el-icon><Delete /></el-icon>删除产品
                          </span>
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </template>
                <template v-else>
                  <el-button text size="small" @click="handleEditSpec(row)" :icon="Edit">编辑</el-button>
                  <el-button text size="small" @click="handleDeleteSpec(row)" style="color: #e11d48">
                    <el-icon><Delete /></el-icon>删除
                  </el-button>
                </template>
              </template>
            </el-table-column>
          </el-table>
          <auth-pagination
            v-if="pageInfo.totalCount"
            :total-count="pageInfo.totalCount"
            :current-page="pageInfo.currentPage"
            :page-size="pageInfo.pageSize"
            :page-sizes="[10, 20, 50]"
            @current-change="currentChange"
            @size-change="sizeChange"
          />
        </div>
      </el-card>
    </div>

    <!-- Detail Panel -->
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedItem }">
        <!-- 空状态 -->
        <div v-if="!selectedItem" class="detail-empty">
          <el-empty description="请从左侧选择一个产品或规格" :image-size="80" />
        </div>

        <!-- 已选产品详情（level 1） -->
        <el-card v-if="selectedItem && selectedItem.level === 1" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">产品详情</div>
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

            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">
              {{ selectedItem.code || '-' }}
            </span>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">产品分类</p>
                <p class="detail-value">
                  <span class="product-category-tag">{{ selectedItem.categoryName || selectedItem.category || '-' }}</span>
                </p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">规格数量</p>
                <p class="detail-value">{{ selectedItem.children?.length || 0 }} 个</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">材质</p>
                <p class="detail-value">{{ selectedItem.material || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">标准价格</p>
                <p class="detail-value price-text" v-if="selectedItem.price != null">
                  ¥{{ Number(selectedItem.price).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </p>
                <p class="detail-value" v-else>-</p>
              </div>
            </div>
            <div class="detail-item" v-if="selectedItem.colorOptions">
              <p class="detail-label">可选颜色</p>
              <div class="color-tags">
                <el-tag v-for="color in parseColorOptions(selectedItem.colorOptions)" :key="color" size="small">
                  {{ color }}
                </el-tag>
              </div>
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

        <!-- 已选规格详情（level 2） -->
        <el-card v-if="selectedItem && selectedItem.level === 2" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">规格详情</div>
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

            <div class="detail-stats" style="margin-top: 12px">
              <div class="detail-stat">
                <p class="detail-label">所属产品</p>
                <p class="detail-value">{{ selectedItem.productName || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">关联注册证</p>
                <p class="detail-value">
                  <span v-if="selectedItem.certNo" class="cert-link" @click="handleViewCert(selectedItem)">
                    {{ selectedItem.certNo }}
                  </span>
                  <span v-else>-</span>
                </p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">排序</p>
                <p class="detail-value">{{ selectedItem.sort ?? '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">创建时间</p>
                <p class="detail-value">{{ formatDate(selectedItem.createTime) }}</p>
              </div>
            </div>
            <div class="detail-item" v-if="selectedItem.remark">
              <p class="detail-label">备注说明</p>
              <p class="detail-value">{{ selectedItem.remark }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEditSpec(selectedItem)">
                <el-icon><Edit /></el-icon>编辑规格
              </el-button>
              <el-button style="flex: 1" type="danger" plain @click="handleDeleteSpec(selectedItem)">
                <el-icon><Delete /></el-icon>删除规格
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </list-template>

  <!-- 新建/编辑产品弹窗 -->
  <dialog-modal
    v-model="productDialogVisible"
    :title="editingProduct ? '编辑产品' : '新建产品'"
    subtitle="配置产品基本信息"
    width="720px"
    @modal-close="productDialogVisible = false"
    @modal-confirm="handleSaveProduct"
  >
    <div class="product-dialog-shell">
      <el-form :model="productForm" label-position="top" :rules="productRules" ref="productFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="产品名称" prop="productName">
              <el-input v-model="productForm.productName" placeholder="请输入产品名称" maxlength="128" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品分类">
              <el-select v-model="productForm.category" placeholder="选择产品分类" clearable filterable style="width: 100%">
                <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="材质">
              <el-input v-model="productForm.material" placeholder="请输入产品材质" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标准价格">
              <el-input-number
                v-model="productForm.price"
                :min="0"
                :precision="2"
                :step="100"
                placeholder="0.00"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="颜色选项">
              <el-select
                v-model="colorOptionsModel"
                multiple
                placeholder="选择可选颜色"
                clearable
                style="width: 100%"
                @change="onColorOptionsChange"
              >
                <el-option v-for="color in colorPresets" :key="color" :label="color" :value="color" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品状态">
              <el-select v-model="productForm.status" placeholder="选择状态" style="width: 100%">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="产品图片URL">
              <el-input v-model="productForm.imageUrl" placeholder="请输入产品图片URL" maxlength="512" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input
                v-model="productForm.remark"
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

  <!-- 新建/编辑规格弹窗 -->
  <dialog-modal
    v-model="specDialogVisible"
    :title="editingSpec ? '编辑规格' : '新建规格'"
    :subtitle="editingSpec ? `所属产品：${editingSpec.productName}` : `所属产品：${specParentProduct?.name || ''}`"
    width="560px"
    @modal-close="specDialogVisible = false"
    @modal-confirm="handleSaveSpec"
  >
    <div class="product-dialog-shell">
      <el-form :model="specForm" label-position="top" :rules="specRules" ref="specFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="规格名称" prop="specName">
              <el-input v-model="specForm.specName" placeholder="请输入规格名称" maxlength="128" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联注册证">
              <el-select
                v-model="specForm.certId"
                placeholder="选择关联注册证"
                clearable
                filterable
                :loading="certLoading"
                style="width: 100%"
              >
                <el-option
                  v-for="cert in validCerts"
                  :key="cert.id"
                  :label="cert.certCode"
                  :value="cert.id"
                >
                  <div class="cert-select-option">
                    <span class="cert-code">{{ cert.certCode }}</span>
                    <span class="cert-name">{{ cert.certName }}</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="specForm.sort" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="specForm.status" placeholder="选择状态" style="width: 100%">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input
                v-model="specForm.remark"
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
    title="产品详情"
    :subtitle="viewingProduct?.productName || ''"
    width="560px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="product-detail-dialog-shell" v-if="viewingProduct">
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">产品编码</span>
            <span class="detail-value mono">{{ viewingProduct.productCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">产品名称</span>
            <span class="detail-value strong">{{ viewingProduct.productName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">产品分类</span>
            <span class="detail-value">{{ viewingProduct.category || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">规格型号</span>
            <span class="detail-value">{{ viewingProduct.spec || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">材质</span>
            <span class="detail-value">{{ viewingProduct.material || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">标准价格</span>
            <span class="detail-value price-text" v-if="viewingProduct.price != null">
              ¥{{ Number(viewingProduct.price).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
            </span>
            <span class="detail-value" v-else>-</span>
          </div>
        </div>
      </div>
      <div class="detail-section" v-if="viewingProduct.certId && viewingProduct.certCode">
        <div class="detail-section-title">注册证信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">注册证号</span>
            <span class="detail-value mono">{{ viewingProduct.certCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">关联状态</span>
            <span class="status-badge status-badge--active">已关联</span>
          </div>
        </div>
      </div>
      <div class="detail-section" v-if="viewingProduct.colorOptions">
        <div class="detail-section-title">可选颜色</div>
        <div class="color-tags">
          <el-tag v-for="color in parseColorOptions(viewingProduct.colorOptions)" :key="color" size="small">
            {{ color }}
          </el-tag>
        </div>
      </div>
      <div class="detail-section" v-if="viewingProduct.imageUrl">
        <div class="detail-section-title">产品图片</div>
        <div class="detail-item">
          <el-link type="primary" :href="viewingProduct.imageUrl" target="_blank">
            {{ viewingProduct.imageUrl }}
          </el-link>
        </div>
      </div>
      <div class="detail-section">
        <div class="detail-section-title">状态信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="status-badge" :class="viewingProduct.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
              {{ viewingProduct.statusName }}
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ formatDate(viewingProduct.createTime) }}</span>
          </div>
        </div>
      </div>
      <div class="detail-section" v-if="viewingProduct.remark">
        <div class="detail-section-title">备注说明</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--el-text-color-secondary); line-height: 1.7">
            {{ viewingProduct.remark }}
          </span>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, shallowRef, onMounted, watch } from 'vue'
import {
  Plus,
  Edit,
  Delete,
  MoreFilled,
  Switch,
  View,
  Goods,
  CircleCheck,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import authPagination from '@/components/pageBox.vue'
import { productPage, productDetail, productCreate, productUpdate, productDelete, type ProductVO, type ProductQuery, type CreateProductDTO, type UpdateProductDTO, type CreateProductSpecDTO, type UpdateProductSpecDTO, productSpecCreate, productSpecUpdate, productSpecDelete, productSpecList } from '@/api/product'
import { certValidList, type RegistrationCertVO } from '@/api/registrationCert'

export type ProductCommand = 'addSpec' | 'edit' | 'view' | 'toggle' | 'delete'
export type SpecCommand = 'edit' | 'delete'

// ========== 产品树形节点类型 ==========
interface ProductTreeNode {
  uid: string
  id: number
  name: string
  code?: string
  level: 1 | 2
  category?: string
  categoryName?: string
  material?: string
  price?: number
  status: number
  statusName: string
  colorOptions?: string
  remark?: string
  createTime?: string
  productId?: number
  productName?: string
  certId?: number
  certNo?: string
  sort?: number
  children: ProductTreeNode[]
}

// ========== 产品分类选项 ==========
const categoryOptions = [
  '种植体', '注射类玻尿酸', '童颜针', '肉毒素', '脂肪溶解针',
  '胶原蛋白', '线材', '假体', '敷料', '设备耗材',
  '手术器械', '检验试剂', '其他',
]

// ========== 颜色预设 ==========
const colorPresets = [
  '银色', '金色', '白色', '黑色', '透明',
  '粉色', '浅蓝', '浅绿', '肤色', '红色',
]

// ========== 数据类型 ==========
interface ProductForm {
  productName: string
  category: string
  material: string
  colorOptions: string
  price: number | null
  imageUrl: string
  status: number | null
  remark: string
}

// ========== 状态 ==========
const loading = ref(false)
const certLoading = ref(false)
const searchText = ref('')
const filterCategory = ref<string | undefined>()
const filterStatus = ref<number | undefined>()
const selectedItem = ref<ProductTreeNode | null>(null)
const tableRef = ref()

const productDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const specDialogVisible = ref(false)
const productFormRef = ref<FormInstance>()
const specFormRef = ref<FormInstance>()
const editingProduct = ref<ProductVO | null>(null)
const viewingProduct = ref<ProductVO | null>(null)
const editingSpec = ref<ProductTreeNode | null>(null)
const specParentProduct = ref<ProductTreeNode | null>(null)

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const productForm = ref<ProductForm>({
  productName: '',
  category: '',
  material: '',
  colorOptions: '',
  price: null,
  imageUrl: '',
  status: 1,
  remark: '',
})

const colorOptionsModel = ref<string[]>([])

const specForm = ref({
  specName: '',
  certId: null as number | null,
  sort: 0,
  status: 1,
  remark: '',
})

const specRules: FormRules = {
  specName: [{ required: true, message: '请输入规格名称', trigger: 'blur' }],
}

// ========== 产品树形数据 ==========
const productTreeData = shallowRef<ProductTreeNode[]>([])

// ========== 产品列表（扁平） ==========
const products = ref<ProductVO[]>([])

// ========== 有效注册证列表 ==========
const validCerts = ref<RegistrationCertVO[]>([])

// ========== 统计数据（Stats） ==========
const stats = computed(() => [
  {
    label: '产品总数',
    value: products.value.length.toString(),
    icon: Goods,
  },
  {
    label: '正常',
    value: products.value.filter(p => p.status === 1).length.toString(),
    icon: CircleCheck,
  },
  {
    label: '已禁用',
    value: products.value.filter(p => p.status === 0).length.toString(),
    icon: Delete,
  },
  {
    label: '已关联注册证',
    value: products.value.filter(p => p.certId != null && p.certId > 0).length.toString(),
    icon: View,
  },
])

// ========== 筛选项配置 ==========
const filterSelects = [
  {
    modelKey: 'category',
    placeholder: '产品分类',
    options: categoryOptions.map(c => ({ label: c, value: c })),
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
  if (key === 'category') filterCategory.value = value
  if (key === 'status') filterStatus.value = value
}

// ========== 树形辅助函数 ==========
const getLevelLabel = (level: number): string => {
  if (level === 1) return '产品'
  if (level === 2) return '规格'
  return '未知'
}

const getLevelClass = (level: number): string => {
  if (level === 1) return 'level-product'
  if (level === 2) return 'level-spec'
  return ''
}

const getTreeIconClass = (row: ProductTreeNode): string => {
  if (row.level === 1) return 'icon-level-product'
  return 'icon-level-spec'
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
  loadValidCerts()
})

// ========== 监听搜索和筛选变化 ==========
watch([searchText, filterCategory, filterStatus], () => {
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

const parseColorOptions = (colorOptions: string | undefined): string[] => {
  if (!colorOptions) return []
  try {
    const parsed = JSON.parse(colorOptions)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const onColorOptionsChange = (val: string[]) => {
  productForm.value.colorOptions = JSON.stringify(val)
}

// ========== 加载有效注册证列表 ==========
const loadValidCerts = async () => {
  certLoading.value = true
  try {
    validCerts.value = await certValidList()
  } catch {
    // error handled by http interceptor
  } finally {
    certLoading.value = false
  }
}

// ========== 方法 ==========
const loadData = async () => {
  loading.value = true
  try {
    const query: ProductQuery = {
      pageNum: pageInfo.currentPage,
      pageSize: pageInfo.pageSize,
      productName: searchText.value.trim() || undefined,
      category: filterCategory.value,
      status: filterStatus.value,
    }
    const res = await productPage(query)
    const productList = res.records || []
    products.value = productList
    pageInfo.totalCount = res.total || 0

    // 并行获取每个产品下的规格列表
    const specResults = await Promise.all(
      productList.map(p => productSpecList(p.id).catch(() => []))
    )

    // 构建树形结构
    productTreeData.value = productList.map((p, idx) => {
      const specs: any[] = Array.isArray(specResults[idx]) ? specResults[idx] : []
      return {
        uid: `product_${p.id}`,
        id: p.id,
        name: p.productName,
        code: p.productCode,
        level: 1 as const,
        category: p.category,
        categoryName: p.categoryName || p.category,
        material: p.material,
        price: p.price,
        status: p.status,
        statusName: p.statusName,
        colorOptions: p.colorOptions,
        remark: p.remark,
        createTime: p.createTime,
        children: specs.map((s: any) => ({
          uid: `spec_${s.id}`,
          id: s.id,
          name: s.specName,
          level: 2 as const,
          productId: p.id,
          productName: p.productName,
          certId: s.certId,
          certNo: s.certNo,
          sort: s.sort,
          status: s.status,
          statusName: s.statusName,
          remark: s.remark,
          createTime: s.createTime,
          children: [],
        })),
      }
    })

    if (!selectedItem.value && productTreeData.value.length > 0) {
      selectedItem.value = productTreeData.value[0]
      tableRef.value?.setCurrentRow(productTreeData.value[0])
    }
  } catch {
    // error handled by http interceptor
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  searchText.value = ''
  filterCategory.value = undefined
  filterStatus.value = undefined
  pageInfo.currentPage = 1
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
  loadData()
}

const sizeChange = (val: number) => {
  pageInfo.pageSize = val
  pageInfo.currentPage = 1
  loadData()
}

const handleCurrentChange = (row: ProductTreeNode | null) => {
  selectedItem.value = row
}

const getRowClassName = ({ row }: { row: ProductTreeNode }) => {
  return selectedItem.value?.uid === row.uid ? 'selected-row' : ''
}

const handleCommand = (command: ProductCommand, row: ProductTreeNode) => {
  switch (command) {
    case 'addSpec':
      handleAddSpec(row)
      break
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
  editingProduct.value = null
  productForm.value = {
    productName: '',
    category: '',
    material: '',
    colorOptions: '',
    price: null,
    imageUrl: '',
    status: 1,
    remark: '',
  }
  colorOptionsModel.value = []
  productDialogVisible.value = true
}

const handleEdit = (row: ProductTreeNode) => {
  if (row.level === 2) {
    handleEditSpec(row)
    return
  }
  const product = products.value.find(p => p.id === row.id)
  if (!product) return
  editingProduct.value = product
  const colors = parseColorOptions(product.colorOptions)
  productForm.value = {
    productName: product.productName,
    category: product.category || '',
    material: product.material || '',
    colorOptions: product.colorOptions || '',
    price: product.price || null,
    imageUrl: product.imageUrl || '',
    status: product.status,
    remark: product.remark || '',
  }
  colorOptionsModel.value = colors
  productDialogVisible.value = true
}

const handleView = async (row: ProductTreeNode) => {
  try {
    const res = await productDetail(row.id)
    viewingProduct.value = res
    detailDialogVisible.value = true
  } catch {
    // error handled by http interceptor
  }
}

const handleViewCert = (row: ProductTreeNode) => {
  if (row.certId) {
    const cert = validCerts.value.find(c => c.id === row.certId)
    if (cert) {
      ElMessage.info(`注册证号：${cert.certCode}，名称：${cert.certName}`)
    }
  }
}

const handleSaveProduct = async () => {
  if (!productFormRef.value) return
  await productFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingProduct.value) {
          const data: UpdateProductDTO = {
            productName: productForm.value.productName,
            category: productForm.value.category || undefined,
            material: productForm.value.material || undefined,
            colorOptions: productForm.value.colorOptions || undefined,
            price: productForm.value.price || undefined,
            imageUrl: productForm.value.imageUrl || undefined,
            status: productForm.value.status ?? 1,
            remark: productForm.value.remark || undefined,
          }
          await productUpdate(editingProduct.value.id, data)
          ElMessage.success('修改成功')
        } else {
          const data: CreateProductDTO = {
            productName: productForm.value.productName,
            category: productForm.value.category || undefined,
            material: productForm.value.material || undefined,
            colorOptions: productForm.value.colorOptions || undefined,
            price: productForm.value.price || undefined,
            imageUrl: productForm.value.imageUrl || undefined,
            remark: productForm.value.remark || undefined,
          }
          await productCreate(data)
          ElMessage.success('创建成功')
        }
        productDialogVisible.value = false
        loadData()
      } catch {
        // error handled by http interceptor
      }
    }
  })
}

const handleDelete = async (row: ProductTreeNode) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除产品「${row.name}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    await productDelete(row.id)
    ElMessage.success('删除成功')
    if (selectedItem.value?.id === row.id) {
      selectedItem.value = null
    }
    loadData()
  } catch {
    // user cancel or error
  }
}

const handleToggleStatus = async (row: ProductTreeNode) => {
  const newStatus = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}产品「${row.name}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    const data: UpdateProductDTO = { status: newStatus }
    await productUpdate(row.id, data)
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel or error
  }
}

// ========== 校验规则 ==========
const productRules: FormRules = {
  productName: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
}

// ========== 规格操作 ==========
const handleAddSpec = (row: ProductTreeNode) => {
  editingSpec.value = null
  specParentProduct.value = row
  specForm.value = {
    specName: '',
    certId: null,
    sort: 0,
    status: 1,
    remark: '',
  }
  specDialogVisible.value = true
}

const handleEditSpec = (row: ProductTreeNode) => {
  editingSpec.value = row
  specParentProduct.value = productTreeData.value.find(p => p.id === row.productId) || null
  specForm.value = {
    specName: row.name,
    certId: row.certId || null,
    sort: row.sort ?? 0,
    status: row.status,
    remark: row.remark || '',
  }
  specDialogVisible.value = true
}

const handleDeleteSpec = async (row: ProductTreeNode) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除规格「${row.name}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    await productSpecDelete(row.id)
    ElMessage.success('删除成功')
    if (selectedItem.value?.id === row.id) {
      selectedItem.value = null
    }
    loadData()
  } catch {
    // user cancel or error
  }
}

const handleSaveSpec = async () => {
  if (!specFormRef.value) return
  await specFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingSpec.value) {
          const data: UpdateProductSpecDTO = {
            specName: specForm.value.specName,
            certId: specForm.value.certId || undefined,
            sort: specForm.value.sort,
            status: specForm.value.status,
            remark: specForm.value.remark || undefined,
          }
          await productSpecUpdate(editingSpec.value.id, data)
          ElMessage.success('修改成功')
        } else {
          const productId = specParentProduct.value?.id
          if (!productId) return
          const data: CreateProductSpecDTO = {
            specName: specForm.value.specName,
            certId: specForm.value.certId || undefined,
            sort: specForm.value.sort,
            status: specForm.value.status,
            remark: specForm.value.remark || undefined,
          }
          await productSpecCreate(productId, data)
          ElMessage.success('创建成功')
        }
        specDialogVisible.value = false
        loadData()
      } catch {
        // error handled by http interceptor
      }
    }
  })
}
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── Product 特有样式 ──
.product-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .product-avatar {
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

  .product-detail {
    min-width: 0;
  }
}

.spec-material-cell {
  font-size: 13px;
  color: #606266;

  .spec-text {
    font-weight: 500;
  }

  .material-text {
    font-size: 12px;
    color: #909399;
    margin-top: 2px;
  }
}

.product-category-tag {
  display: inline-flex;
  align-items: center;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #64748b;
  white-space: nowrap;
  letter-spacing: 0.02em;
}

.cert-link {
  color: #2f5bff;
  cursor: pointer;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 12px;

  &:hover {
    text-decoration: underline;
  }
}

.cert-select-option {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .cert-code {
    font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
    font-size: 12px;
  }

  .cert-name {
    font-size: 11px;
    color: #9ca3af;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.color-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.price-text {
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  font-weight: 600;
  color: #e6a23c;
}

// ── 详情弹窗内部样式 ──
.product-detail-dialog-shell {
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

  &.price-text {
    font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
    font-size: 13px;
    font-weight: 600;
    color: #e6a23c;
  }
}

// ── 树形节点名称列样式 ──
.product-tree-name-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 22px;

  .product-tree-icon {
    flex-shrink: 0;
    font-size: 18px;

    &.icon-level-product {
      color: #2f5bff;
    }

    &.icon-level-spec {
      color: #67c23a;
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

.product-tree-code-tag {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #64748b;
  letter-spacing: 0.02em;
}

.product-level-tag {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  white-space: nowrap;
  letter-spacing: 0.02em;

  &.level-product {
    background: #dbeafe;
    color: #1d4ed8;
  }

  &.level-spec {
    background: #dcfce7;
    color: #15803d;
  }
}

.product-dialog-shell {
  padding: 8px 0;
}
</style>
