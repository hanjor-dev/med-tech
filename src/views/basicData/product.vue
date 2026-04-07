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
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">产品列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="paginatedProducts"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <!-- 产品信息列 -->
            <el-table-column label="产品信息" min-width="240">
              <template #default="{ row }">
                <div class="product-info-cell">
                  <div class="product-avatar" :style="{ background: getAvatarBg(row.productName) }">
                    <el-icon><Goods /></el-icon>
                  </div>
                  <div class="product-detail">
                    <div class="role-name">{{ row.productName }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">{{ row.productCode }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 产品分类 -->
            <el-table-column label="产品分类" width="120">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.category || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 规格 -->
            <el-table-column label="规格" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.spec || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 材质 -->
            <el-table-column label="材质" width="100">
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.material || '-' }}</span>
              </template>
            </el-table-column>

            <!-- 关联注册证 -->
            <el-table-column label="关联注册证" min-width="200" show-overflow-tooltip>
              <template #default="{ row }">
                <span v-if="row.certId && row.certCode" class="cert-link" @click="handleViewCert(row)">
                  {{ row.certCode }}
                </span>
                <span v-else class="data-scope-text" style="color: #d1d5db">未关联</span>
              </template>
            </el-table-column>

            <!-- 标准价格 -->
            <el-table-column label="标准价格" width="120">
              <template #default="{ row }">
                <span v-if="row.price != null" class="price-text">¥{{ row.price.toFixed(2) }}</span>
                <span v-else class="data-scope-text">-</span>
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

  <!-- 新建/编辑产品弹窗 -->
  <dialog-modal
    v-model="productDialogVisible"
    :title="editingProduct ? '编辑产品' : '新建产品'"
    subtitle="配置产品基本信息"
    width="720px"
    @modal-close="handleClose"
    @modal-confirm="handleSave"
  >
    <div class="product-dialog-shell">
      <el-form :model="productForm" label-position="top" :rules="productRules" ref="productFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <!-- 产品名称 -->
          <el-col :span="12">
            <el-form-item label="产品名称" prop="productName">
              <el-input v-model="productForm.productName" placeholder="请输入产品名称" maxlength="128" />
            </el-form-item>
          </el-col>
          <!-- 产品分类 -->
          <el-col :span="12">
            <el-form-item label="产品分类" prop="category">
              <el-select v-model="productForm.category" placeholder="请选择产品分类" clearable filterable style="width: 100%">
                <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 规格 -->
          <el-col :span="12">
            <el-form-item label="规格">
              <el-input v-model="productForm.spec" placeholder="请输入规格型号" maxlength="128" />
            </el-form-item>
          </el-col>
          <!-- 材质 -->
          <el-col :span="12">
            <el-form-item label="材质">
              <el-input v-model="productForm.material" placeholder="请输入产品材质" maxlength="64" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 关联注册证 -->
          <el-col :span="12">
            <el-form-item label="关联注册证">
              <el-select
                v-model="productForm.certId"
                placeholder="请选择关联注册证"
                clearable
                filterable
                style="width: 100%"
                :loading="certLoading"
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
          <!-- 标准价格 -->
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
        </el-row>

        <el-row :gutter="16">
          <!-- 颜色选项 -->
          <el-col :span="12">
            <el-form-item label="颜色选项">
              <el-select
                v-model="colorOptionsModel"
                multiple
                placeholder="请选择可选颜色"
                clearable
                style="width: 100%"
                @change="onColorOptionsChange"
              >
                <el-option v-for="color in colorPresets" :key="color" :label="color" :value="color" />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 产品图片URL -->
          <el-col :span="12">
            <el-form-item label="产品图片">
              <el-input v-model="productForm.imageUrl" placeholder="请输入产品图片URL" maxlength="512" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <!-- 产品状态 -->
          <el-col :span="12">
            <el-form-item label="产品状态">
              <el-select v-model="productForm.status" placeholder="请选择状态" clearable style="width: 100%">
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
                v-model="productForm.remark"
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

  <!-- 产品详情弹窗 -->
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
            <span class="detail-value price-text" v-if="viewingProduct.price != null">¥{{ viewingProduct.price.toFixed(2) }}</span>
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
          <el-tag v-for="color in parseColorOptions(viewingProduct.colorOptions)" :key="color" size="small">{{ color }}</el-tag>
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
            <span class="detail-value mono">{{ viewingProduct.createTime }}</span>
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
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Edit,
  Delete,
  Switch,
  View,
  Plus,
  Goods,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'

// ========== 数据类型（对齐接口文档 ProductVO） ==========
interface ProductVO {
  id: number
  productCode: string
  productName: string
  category: string
  spec: string
  certId: number | null
  certCode: string
  material: string
  colorOptions: string
  price: number | null
  imageUrl: string
  status: number
  statusName: string
  remark: string
  createTime: string
  createBy: number
}

interface ProductForm {
  productName: string
  category: string
  spec: string
  certId: number | null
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
const tableRef = ref()

const productDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const productFormRef = ref<FormInstance>()
const editingProduct = ref<ProductVO | null>(null)
const viewingProduct = ref<ProductVO | null>(null)

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const productForm = ref<ProductForm>({
  productName: '',
  category: '',
  spec: '',
  certId: null,
  material: '',
  colorOptions: '',
  price: null,
  imageUrl: '',
  status: 1,
  remark: '',
})

const colorOptionsModel = ref<string[]>([])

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

// ========== 有效注册证列表（用于下拉选择） ==========
const validCerts = ref<Array<{ id: number; certCode: string; certName: string }>>([])

// ========== Mock 数据（对齐接口文档 ProductVO） ==========
const products = ref<ProductVO[]>([
  {
    id: 1, productCode: 'PROD-0001', productName: '瑞士ITI种植体（标准版）', category: '种植体',
    spec: '4.1*10mm', certId: 1, certCode: '国械注进20243015001', material: '纯钛',
    colorOptions: '["银色"]', price: 2999.00, imageUrl: 'https://example.com/implant.jpg',
    status: 1, statusName: '正常', remark: '热销种植体产品',
    createTime: '2026-03-01 10:00:00', createBy: 1,
  },
  {
    id: 2, productCode: 'PROD-0002', productName: '韩国奥齿泰种植体系统', category: '种植体',
    spec: '4.5*12mm', certId: 1, certCode: '国械注进20243015001', material: '钛合金',
    colorOptions: '["银色","金色"]', price: 1899.00, imageUrl: '',
    status: 1, statusName: '正常', remark: '性价比之选',
    createTime: '2026-03-02 11:00:00', createBy: 1,
  },
  {
    id: 3, productCode: 'PROD-0003', productName: '瑞蓝玻尿酸注射剂', category: '注射类玻尿酸',
    spec: '1ml/支', certId: 2, certCode: '国械注进20243015002', material: '交联透明质酸钠',
    colorOptions: '["透明"]', price: 2800.00, imageUrl: 'https://example.com/restylane.jpg',
    status: 1, statusName: '正常', remark: '进口三类医疗器械',
    createTime: '2026-03-03 09:00:00', createBy: 1,
  },
  {
    id: 4, productCode: 'PROD-0004', productName: '伊婉Volume Plus', category: '注射类玻尿酸',
    spec: '1ml/支', certId: 2, certCode: '国械注进20243015002', material: '交联透明质酸钠',
    colorOptions: '["透明"]', price: 1580.00, imageUrl: '',
    status: 1, statusName: '正常', remark: '韩国进口玻尿酸',
    createTime: '2026-03-04 10:30:00', createBy: 1,
  },
  {
    id: 5, productCode: 'PROD-0005', productName: '艾莉薇玻尿酸（Deep）', category: '注射类玻尿酸',
    spec: '1.1ml/支', certId: 2, certCode: '国械注进20243015002', material: '交联透明质酸钠',
    colorOptions: '["透明"]', price: 3200.00, imageUrl: '',
    status: 0, statusName: '禁用', remark: '暂时停用',
    createTime: '2026-03-05 14:00:00', createBy: 1,
  },
  {
    id: 6, productCode: 'PROD-0006', productName: '保妥适A型肉毒毒素', category: '肉毒素',
    spec: '100u/瓶', certId: 3, certCode: '国械注进20233015003', material: 'A型肉毒毒素蛋白',
    colorOptions: '["白色"]', price: 1800.00, imageUrl: 'https://example.com/botox.jpg',
    status: 1, statusName: '正常', remark: '美国艾尔建原装进口',
    createTime: '2026-03-06 08:30:00', createBy: 1,
  },
  {
    id: 7, productCode: 'PROD-0007', productName: '衡力A型肉毒毒素', category: '肉毒素',
    spec: '100u/瓶', certId: 3, certCode: '国械注进20233015003', material: 'A型肉毒毒素蛋白',
    colorOptions: '["白色"]', price: 680.00, imageUrl: '',
    status: 1, statusName: '正常', remark: '兰州国产肉毒素',
    createTime: '2026-03-07 11:00:00', createBy: 1,
  },
  {
    id: 8, productCode: 'PROD-0008', productName: '双美胶原蛋白植入剂', category: '胶原蛋白',
    spec: '1ml/支', certId: 5, certCode: '国械注进20213015005', material: '猪源胶原蛋白',
    colorOptions: '["肤色"]', price: 4500.00, imageUrl: 'https://example.com/colla.jpg',
    status: 1, statusName: '正常', remark: '台湾双美系列产品',
    createTime: '2026-03-08 16:45:00', createBy: 1,
  },
  {
    id: 9, productCode: 'PROD-0009', productName: '曼托假体（自然型）', category: '假体',
    spec: '225cc/中突', certId: 7, certCode: '国械注进20223015007', material: '硅凝胶',
    colorOptions: '["透明"]', price: 12000.00, imageUrl: '',
    status: 1, statusName: '正常', remark: '美国曼托隆胸假体',
    createTime: '2026-03-09 10:00:00', createBy: 1,
  },
  {
    id: 10, productCode: 'PROD-0010', productName: '可吸收提拉线材', category: '线材',
    spec: '19G/100mm', certId: 8, certCode: '国械注进20233015008', material: '聚对二氧环己酮',
    colorOptions: '["蓝色"]', price: 880.00, imageUrl: 'https://example.com/thread.jpg',
    status: 1, statusName: '正常', remark: '韩国进口可吸收线材',
    createTime: '2026-03-10 09:30:00', createBy: 1,
  },
  {
    id: 11, productCode: 'PROD-0011', productName: '菲洛嘉水光针剂', category: '注射类玻尿酸',
    spec: '3ml/支', certId: 4, certCode: '国械注进20223015004', material: '非交联透明质酸+营养成分',
    colorOptions: '["透明"]', price: 980.00, imageUrl: '',
    status: 1, statusName: '正常', remark: '法国进口动能素',
    createTime: '2026-03-11 14:20:00', createBy: 1,
  },
  {
    id: 12, productCode: 'PROD-0012', productName: '嗨体颈纹填充剂', category: '注射类玻尿酸',
    spec: '1.5ml/支', certId: 4, certCode: '国械注进20223015004', material: '非交联透明质酸',
    colorOptions: '["透明"]', price: 1680.00, imageUrl: '',
    status: 0, statusName: '禁用', remark: '暂时停用整改',
    createTime: '2026-03-12 15:00:00', createBy: 1,
  },
])

// ========== 统计数据（Stats） ==========
const stats = computed(() => [
  { label: '产品总数', value: products.value.length.toString(), icon: Goods },
  { label: '正常', value: products.value.filter(p => p.status === 1).length.toString(), icon: Plus },
  { label: '已禁用', value: products.value.filter(p => p.status === 0).length.toString(), icon: Delete },
  { label: '已关联注册证', value: products.value.filter(p => p.certId != null && p.certId > 0).length.toString(), icon: View },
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

// ========== 计算属性 ==========
const filteredProducts = computed(() => {
  const s = searchText.value.trim().toLowerCase()
  return products.value.filter(p => {
    const matchSearch = !s || p.productName.toLowerCase().includes(s) || p.productCode.toLowerCase().includes(s)
    const matchCategory = filterCategory.value === undefined || p.category === filterCategory.value
    const matchStatus = filterStatus.value === undefined || p.status === filterStatus.value
    return matchSearch && matchCategory && matchStatus
  })
})

const paginatedProducts = computed(() => {
  const start = ((pageInfo.currentPage ?? 1) - 1) * (pageInfo.pageSize ?? 10)
  const end = start + (pageInfo.pageSize ?? 10)
  return filteredProducts.value.slice(start, end)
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

const parseColorOptions = (colorOptions: string): string[] => {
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

// ========== 方法 ==========
const loadData = () => {
  loading.value = false
  pageInfo.totalCount = filteredProducts.value.length
}

const handleReset = () => {
  searchText.value = ''
  filterCategory.value = undefined
  filterStatus.value = undefined
  pageInfo.currentPage = 1
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
}

const handleCurrentChange = (_row: ProductVO | null) => {}

const handleCreate = () => {
  editingProduct.value = null
  productForm.value = {
    productName: '',
    category: '',
    spec: '',
    certId: null,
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

const handleEdit = (product: ProductVO) => {
  editingProduct.value = product
  const colors = parseColorOptions(product.colorOptions)
  productForm.value = {
    productName: product.productName,
    category: product.category,
    spec: product.spec,
    certId: product.certId,
    material: product.material,
    colorOptions: product.colorOptions,
    price: product.price,
    imageUrl: product.imageUrl,
    status: product.status,
    remark: product.remark,
  }
  colorOptionsModel.value = colors
  productDialogVisible.value = true
}

const handleView = (product: ProductVO) => {
  viewingProduct.value = product
  detailDialogVisible.value = true
}

const handleViewCert = (product: ProductVO) => {
  if (product.certId) {
    const cert = validCerts.value.find(c => c.id === product.certId)
    if (cert) {
      ElMessage.info(`注册证号：${cert.certCode}，名称：${cert.certName}`)
    }
  }
}

const handleClose = () => {
  productDialogVisible.value = false
  editingProduct.value = null
}

const handleSave = async () => {
  if (!productFormRef.value) return
  await productFormRef.value.validate(async (valid) => {
    if (valid) {
      if (editingProduct.value) {
        const idx = products.value.findIndex(p => p.id === editingProduct.value!.id)
        if (idx !== -1) {
          const cert = validCerts.value.find(c => c.id === productForm.value.certId) || { certCode: '' }
          Object.assign(products.value[idx], {
            productName: productForm.value.productName,
            category: productForm.value.category,
            spec: productForm.value.spec,
            certId: productForm.value.certId,
            certCode: productForm.value.certId ? cert.certCode : '',
            material: productForm.value.material,
            colorOptions: productForm.value.colorOptions,
            price: productForm.value.price,
            imageUrl: productForm.value.imageUrl,
            status: productForm.value.status ?? 1,
            statusName: (productForm.value.status ?? 1) === 1 ? '正常' : '禁用',
            remark: productForm.value.remark,
          })
        }
        ElMessage.success('修改成功')
      } else {
        const newId = Math.max(...products.value.map(p => p.id), 0) + 1
        const newCode = 'PROD-' + String(newId).padStart(4, '0')
        const cert = validCerts.value.find(c => c.id === productForm.value.certId) || { certCode: '' }
        products.value.unshift({
          id: newId,
          productCode: newCode,
          productName: productForm.value.productName,
          category: productForm.value.category,
          spec: productForm.value.spec,
          certId: productForm.value.certId,
          certCode: productForm.value.certId ? cert.certCode : '',
          material: productForm.value.material,
          colorOptions: productForm.value.colorOptions,
          price: productForm.value.price,
          imageUrl: productForm.value.imageUrl,
          status: productForm.value.status ?? 1,
          statusName: (productForm.value.status ?? 1) === 1 ? '正常' : '禁用',
          remark: productForm.value.remark,
          createTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
          createBy: 1,
        })
        ElMessage.success('创建成功')
      }
      productDialogVisible.value = false
      loadData()
    }
  })
}

const handleDelete = async (product: ProductVO) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除产品「${product.productName}」吗？`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    products.value = products.value.filter(p => p.id !== product.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    // user cancel
  }
}

const handleToggleStatus = async (product: ProductVO) => {
  const newStatus = product.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}产品「${product.productName}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    const idx = products.value.findIndex(p => p.id === product.id)
    if (idx !== -1) {
      Object.assign(products.value[idx], {
        status: newStatus,
        statusName: newStatus === 1 ? '正常' : '禁用',
      })
    }
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel
  }
}

// ========== 校验规则 ==========
const productRules: FormRules = {
  productName: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
  validCerts.value = [
    { id: 1, certCode: '国械注进20243015001', certName: '注射用交联透明质酸钠凝胶' },
    { id: 2, certCode: '国械注进20243015002', certName: '聚左旋乳酸面部填充剂' },
    { id: 3, certCode: '国械注进20233015003', certName: 'A型肉毒毒素注射剂' },
    { id: 4, certCode: '国械注进20223015004', certName: '皮下组织填充材料' },
    { id: 5, certCode: '国械注进20213015005', certName: '胶原蛋白植入剂' },
    { id: 7, certCode: '国械注进20223015007', certName: '硅凝胶乳房植入体' },
    { id: 8, certCode: '国械注进20233015008', certName: '面部提拉线材' },
  ]
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .product-avatar {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: #f0f2f5;
    color: #6b7280;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .product-detail {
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

.price-text {
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  font-weight: 600;
  color: #e6a23c;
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

.product-dialog-shell {
  padding: 8px 0;
}
</style>
