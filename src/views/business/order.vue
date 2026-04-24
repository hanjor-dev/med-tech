<template>
  <list-template ref="listTemplateRef" page-class="order" hero-eyebrow="Business" hero-title="订单管理"
    hero-desc="管理所有医疗订单，支持创建、审核、修改全流程" :stats="stats" :filter-inputs="filterInputs" :filter-selects="filterSelects"
    :filter-date-ranges="filterDateRanges" :show-filter-reset="false" :show-filter-create="false"
    :hideFilter="activeTab === 'draft'" @filter-input-change="onFilterInputChange" @filter-change="onFilterChange">
    <!-- Tab 栏 -->
    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button class="segment-tabs__btn" :class="{ 'is-active': activeTab === 'draft' }" @click="switchTab('draft')">
          我的草稿
        </button>
        <button class="segment-tabs__btn" :class="{ 'is-active': activeTab === 'order' }" @click="switchTab('order')">
          订单列表
        </button>
        <button class="segment-tabs__btn" :class="{ 'is-active': activeTab === 'dataAudit' }"
          @click="switchTab('dataAudit')">
          修改审核
        </button>
        <button class="segment-tabs__btn" :class="{ 'is-active': activeTab === 'modifyApply' }"
          @click="switchTab('modifyApply')">
          我的修改申请
        </button>
      </div>
    </template>
    <!-- 筛选栏右侧操作 -->
    <template #filter-extra-actions v-if="activeTab !== 'draft'">
      <div class="filter-actions">
        <el-button class="filter-btn" @click="handleFilterReset">重置</el-button>
        <!-- <el-button plain @click="orderListRef?.openAdvancedFilter()" v-if="activeTab === 'order'">
          <el-icon>
            <Filter />
          </el-icon>
          高级筛选
          <span class="adv-filter-badge" v-if="false">已筛选</span>
        </el-button> -->
        <el-button type="primary" class="table-btn-primary" @click="handleCreate" v-if="activeTab === 'order'">
          <el-icon>
            <Plus />
          </el-icon>
          新建订单
        </el-button>
      </div>
    </template>
    <!-- 主内容区 -->
    <div class="order-body">
      <!-- 草稿列表 -->
      <order-draft-list v-if="activeTab === 'draft'" ref="draftListRef" @edit="handleEditDraft"
        @delete="handleDeleteDraft" />

      <!-- 订单列表 -->
      <order-list v-else-if="activeTab === 'order'" ref="orderListRef" :query-params="orderQuery"
        @execute-modify="handleExecuteModify" @sort-change="onSortChange" />

      <!-- 数据审核 -->
      <order-data-audit v-else-if="activeTab === 'dataAudit'" ref="dataAuditListRef" @view="handleViewOrder" />

      <!-- 修改申请 -->
      <order-modify-apply v-else-if="activeTab === 'modifyApply'" ref="modifyApplyListRef" />
    </div>
  </list-template>


  <!-- 执行修改弹窗 -->
  <el-dialog v-model="showExecuteModifyDialog" :title="`执行修改 - 订单 #${executeModifyOrderCode}`" width="640px"
    destroy-on-close>
    <div class="execute-modify-root" v-if="currentModifyApply">
      <el-alert type="info" :closable="false" show-icon style="margin-bottom: 16px;">
        <template #title>
          <span>修改类型：
            <el-tag size="small" type="warning" v-for="t in currentModifyApply.applyTypeNames.split(',')" :key="t"
              style="margin-right: 4px;">{{ t }}</el-tag>
          </span>
        </template>
      </el-alert>
      <el-alert v-if="currentModifyApply.applyReason" type="warning" :closable="false" show-icon>
        <template #title>
          <span>申请原因：{{ currentModifyApply.applyReason }}</span>
        </template>
      </el-alert>
      <div class="execute-form" v-if="executeModifyFormData">
        <template v-if="currentModifyApply.applyTypeCodes?.includes('14.1')">
          <el-form :model="executeModifyFormData.basicInfo" label-width="100px" label-position="right">
            <el-divider content-position="left">基础信息</el-divider>
            <el-form-item label="患者姓名">
              <el-input v-model="executeModifyFormData.basicInfo.patientName" clearable />
            </el-form-item>
            <el-form-item label="患者年龄">
              <el-input-number v-model="executeModifyFormData.basicInfo.patientAge" :min="0" :max="150" />
            </el-form-item>
            <el-form-item label="患者性别">
              <el-select v-model="executeModifyFormData.basicInfo.patientGender" placeholder="请选择">
                <el-option label="男" value="12.1" />
                <el-option label="女" value="12.2" />
              </el-select>
            </el-form-item>
            <el-form-item label="医生姓名">
              <el-input v-model="executeModifyFormData.basicInfo.doctorName" clearable />
            </el-form-item>
            <el-form-item label="医院">
              <el-select v-model="executeModifyFormData.basicInfo.hospitalId" placeholder="请选择" filterable
                style="width: 100%">
                <el-option v-for="h in hospitalOptions" :key="h.value" :label="h.label" :value="h.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="期望交付">
              <el-date-picker v-model="executeModifyFormData.basicInfo.expectedDeliveryDate" type="date"
                placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-form>
        </template>
        <template v-if="currentModifyApply.applyTypeCodes?.includes('14.3')">
          <el-divider content-position="left">重建项目</el-divider>
          <div class="rebuild-items-edit">
            <div v-for="(item, idx) in executeModifyFormData.items" :key="idx" class="rebuild-item-edit-row">
              <el-input v-model="item.bodyPartName" placeholder="部位" style="width: 120px;" />
              <el-input v-model="item.projectName" placeholder="项目" style="flex: 1;" />
              <el-button link type="danger" @click="removeRebuildItem(idx)">删除</el-button>
            </div>
            <el-button link type="primary" @click="addRebuildItem">+ 添加项目</el-button>
          </div>
        </template>
      </div>
    </div>
    <template #footer>
      <el-button @click="showExecuteModifyDialog = false">取消</el-button>
      <el-button type="primary" @click="confirmExecuteModify" :loading="executeLoading">确认修改</el-button>
    </template>
  </el-dialog>

</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  EditPen, List, DocumentChecked, Plus, Clock, Filter
} from '@element-plus/icons-vue'
import listTemplate from '@/components/listTemplate.vue'
import orderDraftList from './orderComponents/draft.vue'
import orderList from './orderComponents/orderList.vue'
import orderDataAudit from './orderComponents/dataAudit.vue'
import orderModifyApply from './orderComponents/modifyApply.vue'
import {
  orderDetail,
  modifyApplyDetail,
  modifyExecute,
  type OrderVO,
  type OrderDetailVO,
  type ModifyApplyDetailVO,
  getOrderPhase,
  getOrderStatus,
} from '@/api/order'
import { hospitalList } from '@/api/hospital'
import { getDictOptions } from '@/utils/dict'
import type { DraftVO } from '@/api/order'

// ── 子组件 Ref ─────────────────────────────────────────────────────────

const draftListRef = ref<InstanceType<typeof orderDraftList>>()
const orderListRef = ref<InstanceType<typeof orderList>>()
const dataAuditListRef = ref<InstanceType<typeof orderDataAudit>>()
const modifyApplyListRef = ref<InstanceType<typeof orderModifyApply>>()

// ── Tab 管理 ─────────────────────────────────────────────────────────

type TabType = 'draft' | 'order' | 'dataAudit' | 'modifyApply'
const activeTab = ref<TabType>('order')
const listTemplateRef = ref()

const draftCount = ref(0)
const orderCount = ref(0)
const dataAuditCount = ref(0)
const modifyApplyCount = ref(0)

const switchTab = (tab: TabType) => {
  if (activeTab.value === tab) return
  clearFilterState()
  activeTab.value = tab
  if (tab === 'order') {
    orderListRef.value?.fetchList()
  }
}

// ── 统计数据 ─────────────────────────────────────────────────────────

const stats = computed(() => [
  { label: '总订单', value: orderCount.value > 0 ? orderCount.value.toLocaleString() : '—', icon: List },
  { label: '草稿', value: draftCount.value > 0 ? draftCount.value.toLocaleString() : '—', icon: EditPen },
  { label: '数据审核', value: dataAuditCount.value > 0 ? dataAuditCount.value.toLocaleString() : '—', icon: Clock },
  { label: '修改申请', value: modifyApplyCount.value > 0 ? modifyApplyCount.value.toLocaleString() : '—', icon: DocumentChecked },
])

// ── 筛选条件（按 Tab 返回不同配置） ─────────────────────────────────

const filterInputs = computed(() => {
  if (activeTab.value === 'order') return [{ modelKey: 'orderCode', placeholder: '搜索订单编号...' }]
  if (activeTab.value === 'dataAudit') return [{ modelKey: 'orderCode', placeholder: '搜索订单编号...' }]
  if (activeTab.value === 'modifyApply') return [{ modelKey: 'orderCode', placeholder: '搜索订单编号...' }]
  return []
})

const filterSelects = computed(() => {
  if (activeTab.value === 'order') {
    return [
      { modelKey: 'businessType', placeholder: '全部业务类型', options: businessTypeOptions.value },
      { modelKey: 'status', placeholder: '全部状态', options: statusOptions.value },
    ]
  }
  if (activeTab.value === 'modifyApply') {
    return [
      { modelKey: 'applyStatus', placeholder: '全部状态', options: dataAuditStatusOptions },
    ]
  }
  return []
})

const filterDateRanges = computed(() => {
  if (activeTab.value === 'order') {
    return [{ modelKey: 'createTime', startPlaceholder: '创建开始', endPlaceholder: '创建结束', valueFormat: 'YYYY-MM-DD' }]
  }
  return []
})

const hospitalOptions = ref<{ label: string; value: number }[]>([])
const businessTypeOptions = ref<{ label: string; value: string }[]>([])
const statusOptions = ref<{ label: string; value: string }[]>([])
const dataAuditStatusOptions = [
  { label: '全部状态', value: 'ALL' },
  { label: '待审核', value: 'PENDING' },
  { label: '已通过', value: 'APPROVED' },
  { label: '已驳回', value: 'REJECTED' },
  { label: '已完成', value: 'COMPLETED' },
]

// ── 高级筛选 ─────────────────────────────────────────────────────────

interface AdvFilterForm {
  areaId?: number
  hospitalId?: number
  patientName?: string
  operatorId?: number
  bodyPartIds?: number[]
  projectIds?: number[]
  doctorName?: string
}

// ── 基础筛选 ─────────────────────────────────────────────────────────

const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  const tab = activeTab.value
  if (tab === 'order') {
    ; (orderQuery as any)[modelKey] = value || undefined
    orderListRef.value?.fetchList()
  } else if (tab === 'dataAudit') {
    ; (dataAuditListRef.value as any)?.onFilterInputChange?.({ modelKey, value })
  } else if (tab === 'modifyApply') {
    ; (modifyApplyListRef.value as any)?.onFilterInputChange?.({ modelKey, value })
  }
}

const onFilterChange = (key: string, value: any) => {
  const tab = activeTab.value
  if (tab === 'order') {
    ; (orderQuery as any)[key] = value || undefined
    orderListRef.value?.fetchList()
  } else if (tab === 'dataAudit') {
    ; (dataAuditListRef.value as any)?.onFilterChange?.(key, value)
  } else if (tab === 'modifyApply') {
    ; (modifyApplyListRef.value as any)?.onFilterChange?.(key, value)
  }
}

const clearFilterState = () => {
  if (listTemplateRef.value) {
    const { filterInputsData, filterSelectsData, filterDateRangesData } = listTemplateRef.value
    Object.keys(filterInputsData).forEach(k => { filterInputsData[k] = '' })
    Object.keys(filterSelectsData).forEach(k => { filterSelectsData[k] = undefined })
    Object.keys(filterDateRangesData).forEach(k => { filterDateRangesData[k] = null })
  }
}

const handleFilterReset = () => {
  clearFilterState()
  const tab = activeTab.value
  if (tab === 'order') {
    Object.assign(orderQuery, getDefaultOrderQuery())
    orderListRef.value?.fetchList()
  } else if (tab === 'dataAudit') {
    dataAuditListRef.value?.fetchList()
  } else if (tab === 'modifyApply') {
    modifyApplyListRef.value?.fetchList()
  }
}

const onSortChange = ({ sortField, sortOrder }: { sortField?: string; sortOrder?: string }) => {
  ;(orderQuery as any).sortField = sortField
  ;(orderQuery as any).sortOrder = sortOrder
  orderListRef.value?.fetchList()
}

// ── 草稿事件 ─────────────────────────────────────────────────────────

const handleEditDraft = (row: DraftVO) => {
  ElMessage.info(`编辑草稿 ${row.orderCode}（${row.id}）`)
}

const handleDeleteDraft = async (row: DraftVO) => {
  draftListRef.value?.fetchList()
}

// ── 订单列表 query ────────────────────────────────────────────────────

const getDefaultOrderQuery = () => ({
  pageNum: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'DESC',
} as any)

const orderQuery = reactive(getDefaultOrderQuery())

// ── 订单详情 ─────────────────────────────────────────────────────────

const detailOrder = ref<OrderDetailVO | null>(null)
const showOrderDetail = ref(false)

const handleViewOrder = async (row: OrderVO) => {
  try {
    const res = await orderDetail(row.id)
    detailOrder.value = res
    showOrderDetail.value = true
  } catch {
    ElMessage.error('加载订单详情失败')
  }
}

// 从详情弹窗点击申请修改
const handleDetailApplyModify = (order: OrderDetailVO) => {
  showOrderDetail.value = false
  // 跳转到订单列表并打开申请修改弹窗
  orderListRef.value?.openModifyDialog(order as unknown as OrderVO)
}

// ── 新建订单（委托给 orderList 子组件） ───────────────────────────────

const handleCreate = () => {
  orderListRef.value?.handleCreate()
}


// ── 执行修改 ─────────────────────────────────────────────────────────

const showExecuteModifyDialog = ref(false)
const executeModifyOrderCode = ref('')
const currentModifyApply = ref<ModifyApplyDetailVO | null>(null)
const executeLoading = ref(false)

interface ExecuteBasicInfo {
  patientName?: string
  patientAge?: number
  patientGender?: string
  doctorName?: string
  hospitalId?: number
  expectedDeliveryDate?: string
}

interface ExecuteFormData {
  basicInfo: ExecuteBasicInfo
  items: Array<{ bodyPartId?: number; bodyPartName: string; projectId?: number; projectName: string }>
}

const executeModifyFormData = ref<ExecuteFormData | null>(null)

const handleExecuteModify = async (row: OrderVO) => {
  executeModifyOrderCode.value = row.orderCode
  showExecuteModifyDialog.value = true

  // 查找对应的修改申请（通过 pendingModifyApplyId）
  if (row.pendingModifyApplyId) {
    try {
      const detail = await modifyApplyDetail(row.pendingModifyApplyId)
      currentModifyApply.value = detail
      initExecuteFormData(detail)
    } catch {
      ElMessage.error('加载修改申请详情失败')
    }
  }
}

const initExecuteFormData = (detail: ModifyApplyDetailVO) => {
  executeModifyFormData.value = {
    basicInfo: {
      patientName: '',
      patientAge: undefined,
      patientGender: '',
      doctorName: '',
      hospitalId: undefined,
      expectedDeliveryDate: '',
    },
    items: [],
  }
}

const addRebuildItem = () => {
  if (executeModifyFormData.value) {
    executeModifyFormData.value.items.push({ bodyPartName: '', projectName: '' })
  }
}

const removeRebuildItem = (idx: number) => {
  if (executeModifyFormData.value) {
    executeModifyFormData.value.items.splice(idx, 1)
  }
}

const confirmExecuteModify = async () => {
  if (!currentModifyApply.value) return
  executeLoading.value = true
  try {
    const applyId = currentModifyApply.value.id
    const data: Record<string, any> = {}

    if (executeModifyFormData.value?.basicInfo && currentModifyApply.value.applyTypeCodes?.includes('14.1')) {
      Object.assign(data, executeModifyFormData.value.basicInfo)
    }

    if (executeModifyFormData.value?.items && currentModifyApply.value.applyTypeCodes?.includes('14.3')) {
      data.items = executeModifyFormData.value.items
    }

    await modifyExecute(applyId, data)
    ElMessage.success('修改已完成')
    showExecuteModifyDialog.value = false
    orderListRef.value?.fetchList()
  } catch (err: any) {
    ElMessage.error(err.message || '执行修改失败')
  } finally {
    executeLoading.value = false
  }
}

// ── 辅助函数 ─────────────────────────────────────────────────────────

// ── 初始化 ─────────────────────────────────────────────────────────

const loadFilterOptions = async () => {
  try {
    const [hospitalRes, bizRes, statusRes] = await Promise.all([
      hospitalList({}),
      getDictOptions('11'),
      getOrderStatus(10),
    ])
    if (hospitalRes && hospitalRes.records) {
      hospitalOptions.value = hospitalRes.records.map((h: any) => ({
        label: h.label || h.hospitalName,
        value: h.id || h.value,
      }))
    } else if (hospitalRes && Array.isArray(hospitalRes)) {
      hospitalOptions.value = hospitalRes.map((h: any) => ({
        label: h.label || h.hospitalName,
        value: h.id || h.value,
      }))
    }
    if (bizRes) {
      businessTypeOptions.value = bizRes.map((d: any) => ({ label: d.label, value: d.value }))
    }
    const data = await getOrderPhase()
    console.log(data, 'data')
    console.log(statusRes, 'statusRes')
    if (statusRes && statusRes.length > 0) {
      statusOptions.value = statusRes
    }
  } catch { /* ignore */ }
}

onMounted(() => {
  loadFilterOptions()
 
  // orderListRef.value?.loadColumnConfig()
  // orderListRef.value?.fetchList()
  // dataAuditListRef.value?.fetchList()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 高级筛选按钮
.adv-filter-badge {
  font-size: 10px;
  font-weight: 700;
  background: rgba(79, 70, 229, 0.12);
  color: #4f46e5;
  padding: 1px 5px;
  border-radius: 8px;
  margin-left: 4px;
}

// ── 主内容区 ─────────────────────────────────────────────────────
.order-body {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 16px;
  overflow: hidden;
}

.execute-modify-root {
  padding: 8px 0;
}

.execute-form {
  margin-top: 16px;
}

.rebuild-items-edit {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rebuild-item-edit-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
