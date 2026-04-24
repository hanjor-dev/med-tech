<template>
  <dialog-modal v-model="visible" title="填写打印信息" :subtitle="subtitle" :width="width" :show-footer="true"
    :loading="loading" @modal-close="handleClose">
    <div class="dpid2-root" v-if="!loading">

      <!-- 主内容区：左侧数据包列表 + 右侧打印信息 -->
      <div class="dpid2-body">
        <!-- 左侧：数据包列表 -->
        <div class="dpid2-sidebar">
          <div class="dpid2-sidebar__header">
            <span class="dpid2-sidebar__num">01</span>
            <span class="dpid2-sidebar__title">数据包</span>
            <span class="dpid2-sidebar__count">{{ packages.length }}</span>
            <button class="dpid2-sidebar__refresh" @click="loadPackages" :loading="packagesLoading" title="刷新">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
            </button>
          </div>

          <div class="dpid2-sidebar__list">
            <div v-if="packages.length === 0 && !packagesLoading" class="dpid2-sidebar__empty">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#b0c8e0" stroke-width="1.5">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
              <span>暂无数据包</span>
              <span class="dpid2-sidebar__empty-sub">请先上传打印文件包</span>
            </div>

            <div v-for="pkg in packages" :key="pkg.id" class="dpid2-pkg-item"
              :class="{ 'dpid2-pkg-item--active': selectedPkgId === pkg.id }" @click="selectPackage(pkg)">
              <div class="dpid2-pkg-item__header">
                <svg class="dpid2-pkg-item__icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
                <span class="dpid2-pkg-item__name">{{ pkg.packageCode || `数据包 #${pkg.packageSeq}` }}</span>
                <span class="dpid2-pkg-item__badge">×{{ pkg.fileCount }}</span>
              </div>
              <div class="dpid2-pkg-item__files">
                <span v-for="f in (pkg.files || []).slice(0, 3)" :key="f.id" class="dpid2-pkg-item__tag">
                  {{ stripExt(f.fileName) }}
                </span>
                <span v-if="(pkg.files || []).length > 3" class="dpid2-pkg-item__more">
                  +{{ (pkg.files || []).length - 3 }}
                </span>
              </div>
              <div class="dpid2-pkg-item__status" v-if="(pkg.printInfoCount ?? 0) > 0">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                已填 {{ pkg.printInfoCount }} 条
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：包内文件 + 打印信息表单 -->
        <div class="dpid2-info-panel" :class="{ 'dpid2-info-panel--empty': !selectedPkg }">
          <div class="dpid2-info-panel__header">
            <span class="dpid2-info-panel__num">02</span>
            <span class="dpid2-info-panel__title">生产产品信息</span>
            <span class="dpid2-info-panel__badge">必填</span>
          </div>

          <!-- 未选数据包提示 -->
          <div class="dpid2-info-empty" v-if="!selectedPkg">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#b0c8e0" stroke-width="1.5">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M9 9h6M9 12h6M9 15h4" />
            </svg>
            <span>请在左侧选择一个数据包</span>
            <span class="dpid2-info-empty__sub">选择后可在下方填写对应的打印信息</span>
          </div>

          <!-- 打印信息内容 -->
          <template v-else>
            <!-- 订单上下文横条 -->
            <div class="dpid2-orderbar">
              <div class="dpid2-orderbar__row">
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">订单编号</span>
                  <span class="dpid2-orderbar__value">{{ orderInfo?.orderCode || orderCode || '—' }}</span>
                </div>
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">客户</span>
                  <span class="dpid2-orderbar__value">{{ orderInfo?.orgName || '—' }}</span>
                </div>
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">联系人</span>
                  <span class="dpid2-orderbar__value">{{ orderInfo?.operatorName || '—' }}</span>
                </div>
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">患者姓名</span>
                  <span class="dpid2-orderbar__value">{{ orderInfo?.patientName || '—' }}</span>
                </div>
              </div>
              <div class="dpid2-orderbar__separator"></div>
              <div class="dpid2-orderbar__row">
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">医院</span>
                  <span class="dpid2-orderbar__value">{{ orderInfo?.hospitalName || '—' }}</span>
                </div>
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">预交货</span>
                  <span class="dpid2-orderbar__value">{{ orderInfo?.expectedDeliveryDate || '—' }}</span>
                </div>
                <div class="dpid2-orderbar__item">
                  <span class="dpid2-orderbar__label">是否邮寄</span>
                  <span class="dpid2-orderbar__tag" :class="orderInfo?.isPostal === 1 ? 'dpid2-orderbar__tag--yes' : 'dpid2-orderbar__tag--no'">
                    <svg v-if="orderInfo?.isPostal === 1" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    {{ orderInfo?.isPostal === 1 ? '是' : '否' }}
                  </span>
                </div>
                <div class="dpid2-orderbar__item dpid2-orderbar__item--wide" v-if="orderInfo?.isPostal === 1 && orderInfo?.postalAddress">
                  <span class="dpid2-orderbar__label">邮寄地址</span>
                  <span class="dpid2-orderbar__value dpid2-orderbar__value--postal">{{ orderInfo.postalAddress }}</span>
                </div>
              </div>
            </div>

            <!-- 可滚动内容区 -->
            <div class="dpid2-info-scroll">
              <div class="dpid2-product-rows">
                <div v-for="(row, idx) in productRows" :key="row._uid" class="dpid2-card"
                  :style="{ animationDelay: `${idx * 0.07}s` }">
                  <!-- 卡片头部 -->
                  <div class="dpid2-card__header">
                    <div class="dpid2-card__num">
                      <span class="dpid2-card__num-text">{{ idx + 1 }}</span>
                    </div>
                    <span class="dpid2-card__title">产品 {{ idx + 1 }}</span>
                    <span class="dpid2-card__category-badge" v-if="getCategoryName(row.categoryId)">{{ getCategoryName(row.categoryId) }}</span>
                    <div class="dpid2-card__actions">
                      <button class="dpid2-card__delete" @click="removeRow(idx)" :disabled="productRows.length <= 1" title="删除">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- 卡片主体 -->
                  <div class="dpid2-card__body">
                    <!-- Row: 分类 / 产品 / 规格 -->
                    <div class="dpid2-field-row">
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">产品分类<span class="dpid2-field__req">*</span></label>
                        <el-select v-model="row.categoryId" placeholder="请选择分类" size="small" clearable
                          @change="(val: any) => onCategoryChange(val, row)">
                          <el-option v-for="p in categoryOptions" :key="p.id" :label="p.name" :value="p.id" />
                        </el-select>
                      </div>
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">产品名称<span class="dpid2-field__req">*</span></label>
                        <el-select v-model="row.productId" placeholder="请选择产品" size="small" clearable
                          :disabled="!row.categoryId" @change="(val: any) => onProductChange(val, row)">
                          <el-option v-for="p in getProducts(row.categoryId)" :key="p.id" :label="p.productName" :value="p.id" />
                        </el-select>
                      </div>
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">型号规格<span class="dpid2-field__req">*</span></label>
                        <el-select v-model="row.specId" placeholder="先选产品" size="small" clearable
                          :disabled="!row.productId" @change="(val: any) => onSpecChange(val, row)">
                          <el-option v-for="s in getSpecs(row.productId)" :key="s.id" :label="s.specName" :value="s.id" />
                        </el-select>
                      </div>
                    </div>

                    <!-- Row: 材质 / 颜色 / 数量 -->
                    <div class="dpid2-field-row">
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">材质<span class="dpid2-field__req">*</span></label>
                        <el-select v-model="row.materialCode" placeholder="请选择材质" size="small" clearable
                          :disabled="!row.specId" @change="(val: any) => onMaterialChange(val, row)">
                          <el-option v-for="m in materialOptions" :key="m.code" :label="m.name" :value="m.code" />
                        </el-select>
                      </div>
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">颜色<span class="dpid2-field__req">*</span></label>
                        <el-select v-model="row.colorCode" placeholder="请选择颜色" size="small" clearable
                          :disabled="!row.categoryId">
                          <el-option v-for="c in getColors(row.categoryId)" :key="c.code" :label="c.name" :value="c.code" />
                        </el-select>
                      </div>
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">数量<span class="dpid2-field__req">*</span></label>
                        <el-input-number v-model="row.quantity" :min="1" :max="999" size="small"
                          controls-position="right" />
                      </div>
                    </div>

                    <!-- Row: 预交日期 / 产品标识 / 注册证号 -->
                    <div class="dpid2-field-row">
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">预交日期</label>
                        <el-date-picker v-model="row.deliveryDate" type="date" placeholder="选择日期" size="small"
                          value-format="YYYY-MM-DD" style="width: 100%;" clearable />
                      </div>
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">产品标识</label>
                        <el-input v-model="row.productMark" placeholder="用于追溯" size="small" clearable />
                      </div>
                      <div class="dpid2-field">
                        <label class="dpid2-field__label">注册证号</label>
                        <el-input :model-value="getCertNo(row.specId)" placeholder="自动带出" size="small" readonly
                          class="dpid2-field--readonly" />
                      </div>
                    </div>

                    <!-- Row: 打印模型（多选） -->
                    <div class="dpid2-field dpid2-field--full">
                      <label class="dpid2-field__label">打印模型<span class="dpid2-field__req">*</span></label>
                      <el-select v-model="row.packageFileIds" placeholder="请选择打印模型" size="small" multiple clearable
                        :disabled="pkgFiles.length === 0">
                        <el-option v-for="f in pkgFiles" :key="f.id" :label="stripExt(f.fileName)" :value="f.id" />
                      </el-select>
                    </div>

                    <!-- Row: 备注（全宽） -->
                    <div class="dpid2-field dpid2-field--full">
                      <label class="dpid2-field__label">备注</label>
                      <el-input v-model="row.remark" placeholder="选填，例如特殊工艺要求、后处理说明等" size="small" clearable type="textarea" :rows="2" />
                    </div>
                  </div>
                </div>

                <!-- 添加产品按钮 -->
                <button class="dpid2-add-btn" @click="addRow" :disabled="!selectedPkg">
                  <span class="dpid2-add-btn__icon">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                  </span>
                  添加产品
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- 加载中 -->
    <div class="dpid2-loading" v-else>
      <el-icon class="dpid2-loading__icon" :size="28">
        <Loading />
      </el-icon>
      <span>加载打印信息选项…</span>
    </div>

    <!-- 底部按钮 -->
    <template #footer-btn>
      <!-- <div class="dpid2-footer"> -->
        <el-button @click="handleClose" class="btn btn-ghost">取消</el-button>
        <el-button type="primary" class="btn btn-primary" size="default" @click="handleSave" :loading="saving">
          保存打印信息
        </el-button>
      <!-- </div> -->
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Delete, Plus, Loading, CircleCheckFilled } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import { designPrintInfoOptions, designWorkorderDetail, designPackageList, designPackageFiles, designPrintInfoSave } from '@/api/design'
import { getDictOptions } from '@/utils/dict'

// ============================================================
// 类型定义
// ============================================================

/** 数据包列表项 */
interface PackageItem {
  id: number
  packageCode: string
  packageSeq: number
  fileCount: number
  files?: PackageFileItem[]
  printInfoCount?: number
}

/** 包内文件项 */
interface PackageFileItem {
  id: number
  packageId: number
  fileName: string
  fileExt: string
  sortOrder: number
}

/** 打印信息选项响应 */
interface PrintInfoOptionsVO {
  designMode: any
  products: {
    id: number
    productName: string
    category: string
    categoryName: string
    specs: { id: number; specName: string; certId: number; certNo: string }[]
  }[]
  materials: { code: string; name: string; isDefault: boolean }[]
  colorGroups: { categoryCode: string; colors: { code: string; name: string }[] }[]
  printModels: { id: number; modelName: string; materialCode: string }[]
}

/** 产品行 */
interface ProductRow {
  _uid: string
  _packageFileId?: number
  packageFileIds?: number[]
  categoryId?: string
  productId?: number
  specId?: number
  materialCode?: string
  colorCode?: string
  quantity: number
  deliveryDate?: string
  productMark?: string
  remark?: string
  printModelIds?: number[]
}

// ============================================================
// Props / Emits
// ============================================================
const props = defineProps<{
  modelValue: boolean
  orderId: number | null
  orderCode?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

// ============================================================
// 弹框控制
// ============================================================
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const subtitle = computed(() => props.orderCode ? `订单号：${props.orderCode}` : '')
const width = '1120px'

// ============================================================
// 状态
// ============================================================
const loading = ref(false)
const saving = ref(false)

// 订单基本信息
const orderInfo = ref<{
  orderCode: string
  orgName: string
  operatorName: string
  patientName: string
  hospitalName: string
  expectedDeliveryDate: string
  isPostal: number
  postalAddress: string | null
} | null>(null)

// 数据包列表
const packages = ref<PackageItem[]>([])
const packagesLoading = ref(false)
const selectedPkgId = ref<number | null>(null)
const selectedPkg = computed(() => packages.value.find(p => p.id === selectedPkgId.value) || null)

// 包内文件
const pkgFiles = ref<PackageFileItem[]>([])
const pkgFilesLoading = ref(false)

// 打印信息选项
const printInfoOptions = ref<PrintInfoOptionsVO | null>(null)

// 分类选项（字典 17）
const categoryOptions = ref<{ id: string; name: string }[]>([])

// 产品列表（当前行）
const productRows = ref<ProductRow[]>([])

// 分类名称映射
const getCategoryName = (categoryId?: string) => {
  if (!categoryId) return ''
  return categoryOptions.value.find(c => c.id === categoryId)?.name || ''
}

const getProducts = (categoryId?: string) => {
  if (!printInfoOptions.value || !categoryId) return []
  return printInfoOptions.value.products.filter(p => p.category === categoryId)
}

const materialOptions = computed(() => printInfoOptions.value?.materials || [])
const printModelOptions = computed(() => printInfoOptions.value?.printModels || [])

const getDefaultMaterialCode = () => {
  const defaultMaterial = materialOptions.value.find((m: any) => m.isDefault === true)
  return defaultMaterial?.code || '树脂'
}

// ============================================================
// 辅助方法
// ============================================================
let _uidCounter = 0
const mkuid = () => `row_${++_uidCounter}_${Date.now()}`

const stripExt = (filename: string) => filename.replace(/\.[^.]+$/, '')

const makeRow = (partial: Partial<ProductRow> = {}): ProductRow => {
  const defaultMaterial = materialOptions.value.find((m: any) => m.isDefault === true)
  return {
    _uid: mkuid(),
    packageFileIds: [],
    categoryId: undefined,
    productId: undefined,
    specId: undefined,
    materialCode: defaultMaterial?.code || '树脂',
    colorCode: undefined,
    quantity: 1,
    deliveryDate: undefined,
    productMark: undefined,
    remark: undefined,
    printModelIds: [],
    ...partial,
  }
}

const getSpecs = (productId?: number) => {
  if (!printInfoOptions.value || !productId) return []
  const product = printInfoOptions.value.products.find(p => p.id === productId)
  return product?.specs || []
}

const getColors = (categoryId?: string) => {
  if (!printInfoOptions.value || !categoryId) return []
  return printInfoOptions.value.colorGroups
    .filter(g => g.categoryCode === categoryId)
    .flatMap(g => g.colors)
}

const getCertNo = (specId?: number) => {
  if (!printInfoOptions.value || !specId) return ''
  for (const product of printInfoOptions.value.products) {
    const spec = product.specs.find(s => s.id === specId)
    if (spec) return spec.certNo || ''
  }
  return ''
}

// 级联：选分类 → 清产品/规格/材质/颜色
const onCategoryChange = (val: any, row: ProductRow) => {
  row.productId = undefined
  row.specId = undefined
  row.materialCode = undefined
  row.colorCode = undefined
  row.printModelIds = []
}

// 级联：选产品 → 清规格/材质/颜色
const onProductChange = (val: any, row: ProductRow) => {
  row.specId = undefined
  row.materialCode = undefined
  row.colorCode = undefined
  row.printModelIds = []
}

// 级联：选规格 → 清材质/颜色
const onSpecChange = (val: any, row: ProductRow) => {
  row.materialCode = undefined
  row.colorCode = undefined
  row.printModelIds = []
}

// 级联：选材质 → 清打印模型
const onMaterialChange = (val: any, row: ProductRow) => {
  row.printModelIds = []
}

// ============================================================
// 数据加载
// ============================================================
const loadOptions = async () => {
  try {
    loading.value = true
    const [detailRes, categoryRes] = await Promise.all([
      designWorkorderDetail(props.orderId!),
      getDictOptions('17'),
    ])
    const categories = categoryRes as { label: string; value: string }[]
    categoryOptions.value = categories.map(c => ({ id: c.value, name: c.label }))
    if (detailRes) {
      orderInfo.value = {
        orderCode: detailRes.orderCode || '',
        orgName: detailRes.orgName || '',
        operatorName: detailRes.operatorName || '',
        patientName: detailRes.patientName || '',
        hospitalName: detailRes.hospitalName || '',
        expectedDeliveryDate: detailRes.expectedDeliveryDate || '',
        isPostal: detailRes.isPostal ?? 0,
        postalAddress: detailRes.postalAddress || null,
      }
    }
  } catch {
    ElMessage.error('加载打印信息选项失败')
  } finally {
    loading.value = false
  }
}

const loadPackages = async () => {
  try {
    packagesLoading.value = true
    const res: any = await designPackageList(props.orderId!)
    packages.value = res?.data || res || []
    if (packages.value.length > 0 && !selectedPkgId.value) {
      selectPackage(packages.value[0])
    }
  } catch {
    ElMessage.error('加载数据包列表失败')
  } finally {
    packagesLoading.value = false
  }
}

const loadPackageFiles = async () => {
  if (!selectedPkgId.value) return
  try {
    pkgFilesLoading.value = true
    const res: any = await designPackageFiles(props.orderId!, selectedPkgId.value)
    pkgFiles.value = res?.data || res || []
    const data = await designPrintInfoOptions(props.orderId!, selectedPkgId.value)
    printInfoOptions.value = data
  } catch {
    ElMessage.error('加载包内文件失败')
  } finally {
    pkgFilesLoading.value = false
  }
}

// ============================================================
// 交互方法
// ============================================================
const selectPackage = async (pkg: PackageItem) => {
  selectedPkgId.value = pkg.id
  await loadPackageFiles()
  productRows.value = [makeRow({ materialCode: getDefaultMaterialCode() })]
}

const addRow = () => {
  productRows.value.push(makeRow())
}

const removeRow = (idx: number) => {
  productRows.value.splice(idx, 1)
}

const handleSave = async () => {
  if (!selectedPkgId.value) {
    ElMessage.warning('请先选择数据包')
    return
  }
  for (let i = 0; i < productRows.value.length; i++) {
    const row = productRows.value[i]
    if (!row.productId) { ElMessage.warning(`第 ${i + 1} 行：请选择产品名称`); return }
    if (!row.specId) { ElMessage.warning(`第 ${i + 1} 行：请选择型号规格`); return }
    if (!row.materialCode) { ElMessage.warning(`第 ${i + 1} 行：请选择材质`); return }
    if (!row.colorCode) { ElMessage.warning(`第 ${i + 1} 行：请选择颜色`); return }
    if (!row.quantity || row.quantity < 1) { ElMessage.warning(`第 ${i + 1} 行：请填写数量`); return }
    if (!row.packageFileIds || row.packageFileIds.length === 0) { ElMessage.warning(`第 ${i + 1} 行：请选择打印模型`); return }
  }

  try {
    saving.value = true
    const items = productRows.value.map(row => {
      const spec = printInfoOptions.value?.products.flatMap(p => p.specs).find(s => s.id === row.specId)
      const material = materialOptions.value.find(m => m.code === row.materialCode)
      const color = printInfoOptions.value?.colorGroups.flatMap(g => g.colors).find(c => c.code === row.colorCode)
      return {
        packageFileIds: row.packageFileIds || [],
        productId: row.productId,
        specId: row.specId,
        materialId: row.materialCode,
        materialName: material?.name || '',
        colorId: row.colorCode,
        colorName: color?.name || '',
        quantity: row.quantity,
        deliveryDate: row.deliveryDate || '',
        productMark: row.productMark || '',
        remark: row.remark || '',
      }
    })

    await designPrintInfoSave(props.orderId!, selectedPkgId.value, {
      items,
      productMark: productRows.value[0]?.productMark || '',
      remark: productRows.value[0]?.remark || '',
    })

    ElMessage.success('打印信息保存成功')
    emit('success')
    emit('update:modelValue', false)
  } catch (err: any) {
    ElMessage.error(err.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const handleClose = () => {
  emit('update:modelValue', false)
}

// ============================================================
// 监听弹窗打开
// ============================================================
watch(visible, async (val) => {
  if (val) {
    selectedPkgId.value = null
    packages.value = []
    pkgFiles.value = []
    productRows.value = []
    printInfoOptions.value = null
    orderInfo.value = null

    await Promise.all([loadOptions(), loadPackages()])
    if (productRows.value.length === 0) {
      productRows.value = [makeRow()]
    }
  }
})
</script>

<style lang="scss" scoped>
// ─── Variables ─────────────────────────────────────────────────────────────────
$blue:       #1e6fd9;
$blue-mid:   #3b8af5;
$blue-light: #dbeeff;
$blue-pale:  #f0f8ff;
$blue-dark:  #1557b0;
$blue-darker:#0d3f8c;

$teal:         #0d9488;
$teal-light:   #e0f5f3;
$amber:        #d97706;
$amber-light:  #fef3c7;
$danger:       #dc2626;
$danger-light: #fee2e2;
$success:      #059669;
$success-light:#d1fae5;

$text:         #0f172a;
$text-mid:     #1e3a5f;
$text-muted:   #4a6a8a;
$text-faint:   #7a9ab8;
$text-xfaint:  #b0c8e0;

$border:       #d0dfe9;
$border-mid:   #aec5db;
$border-strong:#7a9ab8;

$surface:      #ffffff;
$surface-raised:#f4f8fd;
$surface-hover:#edf5ff;

$shadow-xs:   0 1px 2px rgba(15, 23, 42, 0.05);
$shadow-sm:   0 2px 8px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04);
$shadow:      0 4px 16px rgba(15, 23, 42, 0.09), 0 2px 6px rgba(15, 23, 42, 0.05);
$shadow-lg:   0 12px 40px rgba(15, 23, 42, 0.13), 0 4px 12px rgba(15, 23, 42, 0.07);
$shadow-blue: 0 4px 20px rgba(30, 111, 217, 0.2);

$radius-xs:   4px;
$radius:      8px;
$radius-lg:   12px;
$radius-xl:   16px;
$radius-full: 9999px;

// ─── Root ──────────────────────────────────────────────────────────────────────
.dpid2-root {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  padding: 0;
}

// ─── Body ──────────────────────────────────────────────────────────────────────
.dpid2-body {
  display: flex;
  gap: 0;
  min-height: 540px;
  max-height: 65vh;
  overflow: hidden;
}

// ─── Sidebar ───────────────────────────────────────────────────────────────────
.dpid2-sidebar {
  width: 256px;
  flex-shrink: 0;
  border-right: 1px solid $border;
  display: flex;
  flex-direction: column;
  background: $surface-raised;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    top: 0; right: -1px;
    width: 1px; height: 100%;
    background: linear-gradient(180deg, $blue-mid 0%, transparent 40%, transparent 60%, $blue-mid 100%);
    opacity: 0.12;
    pointer-events: none;
  }
}

.dpid2-sidebar__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 16px 12px;
  flex-shrink: 0;
}

.dpid2-sidebar__num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 10px;
  font-weight: 600;
  color: $blue;
  background: $blue-light;
  padding: 2px 6px;
  border-radius: $radius-xs;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.dpid2-sidebar__title {
  font-size: 11px;
  font-weight: 700;
  color: $text-mid;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex: 1;
}

.dpid2-sidebar__count {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 10px;
  font-weight: 600;
  color: $blue;
  background: $blue-light;
  padding: 1px 6px;
  border-radius: $radius-full;
  min-width: 22px;
  text-align: center;
}

.dpid2-sidebar__refresh {
  width: 26px;
  height: 26px;
  border-radius: $radius;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: $text-faint;
  transition: all 0.15s;

  &:hover {
    background: $blue-pale;
    color: $blue;
  }
}

.dpid2-sidebar__list {
  flex: 1;
  overflow-y: auto;
  padding: 4px 12px 16px;
  scrollbar-width: thin;
  scrollbar-color: $border-mid transparent;
}

.dpid2-sidebar__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 40px 16px;
  color: $text-faint;
  font-size: 12px;
  text-align: center;
}

.dpid2-sidebar__empty-sub {
  font-size: 11px;
  color: $text-xfaint;
}

// Package items
.dpid2-pkg-item {
  padding: 11px 12px;
  border-radius: $radius-lg;
  border: 1.5px solid transparent;
  background: $surface;
  cursor: pointer;
  margin-bottom: 6px;
  transition: all 0.2s ease;
  position: relative;
  box-shadow: $shadow-xs;

  &::before {
    content: '';
    position: absolute;
    left: 0; top: 50%;
    transform: translateY(-50%);
    width: 3px; height: 0;
    background: $blue;
    border-radius: 0 2px 2px 0;
    transition: height 0.2s ease;
  }

  &:hover {
    border-color: $blue-light;
    background: $surface-hover;

    &::before { height: 40%; }
  }

  &--active {
    border-color: $blue;
    background: $blue-pale;
    box-shadow: $shadow-blue;

    &::before { height: 70%; }
  }
}

.dpid2-pkg-item__header {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 7px;
}

.dpid2-pkg-item__icon {
  color: $blue;
  flex-shrink: 0;
}

.dpid2-pkg-item__name {
  font-size: 12px;
  font-weight: 600;
  color: $text;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dpid2-pkg-item__badge {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  color: $text-faint;
  background: $border;
  padding: 1px 5px;
  border-radius: $radius-xs;
  flex-shrink: 0;
}

.dpid2-pkg-item--active .dpid2-pkg-item__badge {
  background: $blue-light;
  color: $blue-dark;
}

.dpid2-pkg-item__files {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 5px;
}

.dpid2-pkg-item__tag {
  font-size: 10px;
  color: $blue-mid;
  background: $blue-light;
  border-radius: $radius-xs;
  padding: 1px 6px;
  max-width: 72px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}

.dpid2-pkg-item__more {
  font-size: 10px;
  color: $text-faint;
  align-self: center;
}

.dpid2-pkg-item__status {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: $success;
  font-weight: 500;
}

// ─── Info Panel ────────────────────────────────────────────────────────────────
.dpid2-info-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: dpidFadeIn 0.35s ease both;
}

.dpid2-info-panel--empty {
  align-items: center;
  justify-content: center;
}

.dpid2-info-panel__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 20px 14px;
  border-bottom: 1px solid $border;
  flex-shrink: 0;
}

.dpid2-info-panel__num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 10px;
  font-weight: 600;
  color: $blue;
  background: $blue-light;
  padding: 2px 6px;
  border-radius: $radius-xs;
  letter-spacing: 0.5px;
}

.dpid2-info-panel__title {
  font-size: 11px;
  font-weight: 700;
  color: $text-mid;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex: 1;
}

.dpid2-info-panel__badge {
  font-size: 10px;
  font-weight: 600;
  color: $amber;
  background: $amber-light;
  padding: 1px 7px;
  border-radius: $radius-full;
}

.dpid2-info-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 60px 24px;
  color: $text-faint;
  font-size: 13px;
  text-align: center;
}

.dpid2-info-empty__sub {
  font-size: 11px;
  color: $text-xfaint;
}

// ─── Order Bar ─────────────────────────────────────────────────────────────────
.dpid2-orderbar {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: $surface-raised;
  border-bottom: 1px solid $border;
  flex-shrink: 0;
  overflow-x: hidden;
}

.dpid2-orderbar__row {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  gap: 0;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar { display: none; }
}

.dpid2-orderbar__separator {
  height: 1px;
  background: $border;
  margin: 0 20px;
}

.dpid2-orderbar__item {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 0 20px 0 0;
  min-width: 80px;
  flex-shrink: 0;

  &:first-child { padding-left: 0; }

  &--wide {
    min-width: 200px;
    max-width: 260px;
  }
}

.dpid2-orderbar__divider {
  display: none;
}

.dpid2-orderbar__label {
  font-size: 10px;
  color: $text-faint;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  white-space: nowrap;
}

.dpid2-orderbar__value {
  font-size: 12px;
  font-weight: 600;
  color: $text;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 130px;

  &--postal {
    font-size: 11px;
    font-weight: 400;
    color: $text-muted;
    max-width: 240px;
  }
}

.dpid2-orderbar__tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: $radius-full;

  &--yes {
    background: $teal-light;
    color: $teal;
  }

  &--no {
    background: $border;
    color: $text-muted;
  }
}

// ─── Scroll Area ───────────────────────────────────────────────────────────────
.dpid2-info-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px 20px;
  scrollbar-width: thin;
  scrollbar-color: $border-mid transparent;
}

// ─── Product Rows ─────────────────────────────────────────────────────────────
.dpid2-product-rows {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

// Product Card
.dpid2-card {
  border: 1.5px solid $border;
  border-radius: $radius-lg;
  overflow: hidden;
  background: $surface;
  box-shadow: $shadow-xs;
  animation: dpidCardIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover {
    border-color: #bfdbfe;
    box-shadow: $shadow-sm;
  }
}

@keyframes dpidCardIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dpid2-card__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: linear-gradient(135deg, $blue-pale 0%, #e8f4ff 100%);
  border-bottom: 1px solid $border;
}

.dpid2-card__num {
  width: 26px;
  height: 26px;
  background: linear-gradient(135deg, $blue, $blue-dark);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(30, 111, 217, 0.3);
}

.dpid2-card__num-text {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 600;
  color: white;
}

.dpid2-card__title {
  font-size: 12px;
  font-weight: 700;
  color: $text-mid;
  letter-spacing: 0.3px;
  flex: 1;
}

.dpid2-card__category-badge {
  font-size: 10px;
  font-weight: 600;
  color: $blue-mid;
  background: $blue-light;
  padding: 2px 8px;
  border-radius: $radius-full;
}

.dpid2-card__actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dpid2-card__delete {
  width: 28px;
  height: 28px;
  border-radius: $radius;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: $text-faint;
  transition: all 0.15s;

  &:hover {
    background: $danger-light;
    color: $danger;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
    &:hover { background: transparent; color: $text-faint; }
  }
}

.dpid2-card__body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

// Field layout
.dpid2-field-row {
  display: flex;
  gap: 12px;

  > * { flex: 1; min-width: 0; }
}

.dpid2-field {
  display: flex;
  flex-direction: column;
  gap: 5px;

  &--full {
    width: 100%;
    flex: unset;
  }
}

.dpid2-field__label {
  font-size: 11px;
  color: $text-muted;
  font-weight: 500;
  letter-spacing: 0.2px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 3px;
}

.dpid2-field__req {
  color: $danger;
  font-size: 12px;
}

:deep(.dpid2-field--readonly .el-input__wrapper) {
  background: $surface-raised;
  cursor: default;
}

// Add button
.dpid2-add-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border: 2px dashed $border-mid;
  border-radius: $radius-lg;
  background: transparent;
  cursor: pointer;
  color: $text-muted;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s ease;
  width: 100%;
  justify-content: center;
  margin-top: 4px;

  &:hover:not(:disabled) {
    border-color: $blue-mid;
    color: $blue;
    background: $blue-pale;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.dpid2-add-btn__icon {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: $blue-light;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $blue;
  flex-shrink: 0;
  transition: background 0.2s;

  .dpid2-add-btn:hover:not(:disabled) & {
    background: $blue;
    color: white;
  }
}

// ─── Loading ───────────────────────────────────────────────────────────────────
.dpid2-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px;
  color: $text-faint;
  font-size: 13px;
}

.dpid2-loading__icon {
  animation: dpidSpin 1s linear infinite;
  color: $blue;
}

// ─── Footer ────────────────────────────────────────────────────────────────────
.dpid2-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

// ─── Animations ────────────────────────────────────────────────────────────────
@keyframes dpidFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes dpidSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
