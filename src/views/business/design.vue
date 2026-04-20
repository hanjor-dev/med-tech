<template>
  <list-template ref="listTemplateRef" page-class="design" hero-eyebrow="Designer" hero-title="我的工单"
    hero-desc="管理设计阶段全部工单，随时查看进度。上传文件、填写打印信息、生成指令单与图纸，直至提交审核。" :stats="stats" :filter-inputs="filterInputs"
    :filter-selects="filterSelects" :filter-date-ranges="filterDateRanges" :show-filter-reset="false"
    :show-filter-create="false" :hideFilter="false" @filter-input-change="onFilterInputChange"
    @filter-change="onFilterChange" @filter-reset="handleFilterReset">

    <!-- 状态流水线（filter-bottom slot） -->
    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button v-for="step in pipelineSteps" :key="step.value"
          class="segment-tabs__btn" :class="{ 'is-active': activeStatus === step.value }"
          @click="switchStatus(step.value)">
          {{ step.label }}
        </button>
      </div>
    </template>

    <!-- 筛选栏右侧操作 -->
    <template #filter-extra-actions>
      <div class="filter-actions">
        <el-button class="filter-btn" @click="handleFilterReset">重置</el-button>
        <el-button class="filter-btn" @click="handleExport">
          <el-icon>
            <Download />
          </el-icon>
          导出记录
        </el-button>
      </div>
    </template>

    <!-- 主内容：数据表格 -->
    <div class="page-body-panel panel-flex-1">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">工单列表</div>
          </div>
        </template>
        <div class="roles-list-wrap">
          <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange" ref="tableRef"
            :header-cell-style="{ background: '#f9fafb' }"
            :row-class-name="tableRowClassName" stripe>
            <el-table-column type="selection" width="42" align="center" />
            <el-table-column type="index" label="序号" width="55" align="center" />

            <!-- 动态列 -->
            <template v-for="col in visibleColumns" :key="col.field">
              <!-- 订单编号（可展开） -->
              <el-table-column v-if="col.field === 'orderCode'" :prop="col.field" :label="col.label"
                :width="col.width" :min-width="!col.width ? 170 : undefined">
                <template #header>
                  <span class="th-inner" :class="{ 'th-inner--sortable': !!col.sortField }"
                    @click="handleColumnSort(col)">
                    {{ col.label }}
                    <span v-if="col.sortField" class="th-sort-icon"
                      :class="{ 'th-sort-icon--active': currentSortField === col.sortField }">
                      <el-icon v-if="currentSortField === col.sortField && currentSortOrder === 'DESC'">
                        <CaretBottom />
                      </el-icon>
                      <el-icon v-else-if="currentSortField === col.sortField && currentSortOrder === 'ASC'">
                        <CaretTop />
                      </el-icon>
                      <el-icon v-else class="th-sort-icon--inactive">
                        <Sort />
                      </el-icon>
                    </span>
                  </span>
                </template>
                <template #default="{ row }">
                  <div class="order-code-cell">
                    <span class="expand-arrow" :class="{ expanded: expandedIds.has(row.id) }"
                      @click="toggleExpand(row)">
                      <el-icon><ArrowRight /></el-icon>
                    </span>
                    <span class="order-code-text">{{ row.orderCode }}</span>
                  </div>
                </template>
              </el-table-column>

              <!-- 状态 -->
              <el-table-column v-else-if="col.field === 'status'" :prop="col.field" :label="col.label"
                :width="col.width" align="center">
                <template #header>
                  <span class="th-inner" :class="{ 'th-inner--sortable': !!col.sortField }"
                    @click="handleColumnSort(col)">
                    {{ col.label }}
                    <span v-if="col.sortField" class="th-sort-icon"
                      :class="{ 'th-sort-icon--active': currentSortField === col.sortField }">
                      <el-icon v-if="currentSortField === col.sortField && currentSortOrder === 'DESC'">
                        <CaretBottom />
                      </el-icon>
                      <el-icon v-else-if="currentSortField === col.sortField && currentSortOrder === 'ASC'">
                        <CaretTop />
                      </el-icon>
                      <el-icon v-else class="th-sort-icon--inactive">
                        <Sort />
                      </el-icon>
                    </span>
                  </span>
                </template>
                <template #default="{ row }">
                  <el-tag size="small" :type="statusTagType(row.status)" effect="light" class="status-tag">
                    <span class="status-dot" :class="`status-dot--${row.status}`"></span>
                    {{ row.statusName }}
                  </el-tag>
                </template>
              </el-table-column>

              <!-- 加急 -->
              <el-table-column v-else-if="col.field === 'isUrgent'" :prop="col.field" :label="col.label"
                :width="col.width" align="center">
                <template #header>
                  <span class="th-inner" :class="{ 'th-inner--sortable': !!col.sortField }"
                    @click="handleColumnSort(col)">
                    {{ col.label }}
                    <span v-if="col.sortField" class="th-sort-icon"
                      :class="{ 'th-sort-icon--active': currentSortField === col.sortField }">
                      <el-icon v-if="currentSortField === col.sortField && currentSortOrder === 'DESC'">
                        <CaretBottom />
                      </el-icon>
                      <el-icon v-else-if="currentSortField === col.sortField && currentSortOrder === 'ASC'">
                        <CaretTop />
                      </el-icon>
                      <el-icon v-else class="th-sort-icon--inactive">
                        <Sort />
                      </el-icon>
                    </span>
                  </span>
                </template>
                <template #default="{ row }">
                  <el-tag v-if="row.isUrgent === 1" size="small" type="danger" effect="light"
                    class="urgent-tag">加急</el-tag>
                  <span v-else class="text-muted">—</span>
                </template>
              </el-table-column>

              <!-- 患者姓名 -->
              <el-table-column v-else-if="col.field === 'patientName'" :prop="col.field" :label="col.label"
                :width="col.width" :min-width="!col.width ? 100 : undefined" show-overflow-tooltip>
                <template #header>
                  <span class="th-inner" :class="{ 'th-inner--sortable': !!col.sortField }"
                    @click="handleColumnSort(col)">
                    {{ col.label }}
                    <span v-if="col.sortField" class="th-sort-icon"
                      :class="{ 'th-sort-icon--active': currentSortField === col.sortField }">
                      <el-icon v-if="currentSortField === col.sortField && currentSortOrder === 'DESC'">
                        <CaretBottom />
                      </el-icon>
                      <el-icon v-else-if="currentSortField === col.sortField && currentSortOrder === 'ASC'">
                        <CaretTop />
                      </el-icon>
                      <el-icon v-else class="th-sort-icon--inactive">
                        <Sort />
                      </el-icon>
                    </span>
                  </span>
                </template>
                <template #default="{ row }">
                  <span class="patient-name">{{ row.patientName }}</span>
                </template>
              </el-table-column>

              <!-- 数据包 -->
              <el-table-column v-else-if="col.field === 'packageCount'" :prop="col.field" :label="col.label"
                :width="col.width" align="center">
                <template #header>
                  <span class="th-inner">{{ col.label }}</span>
                </template>
                <template #default="{ row }">
                  <template v-if="row.packageCount > 0">
                    <span class="pkg-badge">
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                        <path d="M2 4.5C2 3.67 2.67 3 3.5 3h2C6.33 3 7 3.67 7 4.5v1C7 6.33 6.33 7 5.5 7h-2C2.67 7 2 6.33 2 5.5v-1z"
                          fill="currentColor" opacity=".5" />
                        <path d="M9 7.5C9 6.67 9.67 6 10.5 6h2c.83 0 1.5.67 1.5 1.5v1c0 .83-.67 1.5-1.5 1.5h-2c-.83 0-1.5-.67-1.5-1.5v-1z"
                          fill="currentColor" opacity=".5" />
                        <path d="M4 9h8M4 11h8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
                      </svg>
                      {{ row.packageCount }}
                    </span>
                  </template>
                  <span v-else class="text-muted pkg-none">未上传</span>
                </template>
              </el-table-column>

              <!-- 重建项目摘要 -->
              <el-table-column v-else-if="col.field === 'rebuildProjectSummary'" :prop="col.field"
                :label="col.label" :width="col.width" :min-width="!col.width ? 180 : undefined">
                <template #header>
                  <span class="th-inner">{{ col.label }}</span>
                </template>
                <template #default="{ row }">
                  <div class="project-tags">
                    <template v-if="row.rebuildProjectList && row.rebuildProjectList.length">
                      <el-tag v-for="p in row.rebuildProjectList.slice(0, 2)" :key="p.projectName"
                        size="small" type="info" effect="plain" class="project-tag">
                        <strong class="project-body">{{ p.bodyPartName }}</strong>
                        {{ p.projectName }}
                      </el-tag>
                      <span v-if="row.rebuildProjectList.length > 2" class="project-overflow">+{{
                        row.rebuildProjectList.length - 2 }}</span>
                    </template>
                    <span v-else class="text-muted">—</span>
                  </div>
                </template>
              </el-table-column>

              <!-- 实体交付 -->
              <el-table-column v-else-if="col.field === 'needsPhysicalDelivery'" :prop="col.field"
                :label="col.label" :width="col.width" align="center">
                <template #header>
                  <span class="th-inner">{{ col.label }}</span>
                </template>
                <template #default="{ row }">
                  <el-tag v-if="row.needsPhysicalDelivery === 1" size="small" type="success" effect="plain">
                    是
                  </el-tag>
                  <span v-else class="text-muted">否</span>
                </template>
              </el-table-column>

              <!-- 驳回原因 -->
              <el-table-column v-else-if="col.field === 'rejectReason'" :prop="col.field"
                :label="col.label" :width="col.width">
                <template #header>
                  <span class="th-inner">{{ col.label }}</span>
                </template>
                <template #default="{ row }">
                  <span class="reject-text">{{ row.rejectReason || '—' }}</span>
                </template>
              </el-table-column>

              <!-- 默认可排序列 -->
              <el-table-column v-else :prop="col.field" :label="col.label" :width="col.width"
                :min-width="!col.width ? 120 : undefined" show-overflow-tooltip>
                <template #header>
                  <span class="th-inner" :class="{ 'th-inner--sortable': !!col.sortField }"
                    @click="handleColumnSort(col)">
                    {{ col.label }}
                    <span v-if="col.sortField" class="th-sort-icon"
                      :class="{ 'th-sort-icon--active': currentSortField === col.sortField }">
                      <el-icon v-if="currentSortField === col.sortField && currentSortOrder === 'DESC'">
                        <CaretBottom />
                      </el-icon>
                      <el-icon v-else-if="currentSortField === col.sortField && currentSortOrder === 'ASC'">
                        <CaretTop />
                      </el-icon>
                      <el-icon v-else class="th-sort-icon--inactive">
                        <Sort />
                      </el-icon>
                    </span>
                  </span>
                </template>
                <template #default="{ row }">
                  <span>{{ (row as any)[col.field] || '—' }}</span>
                </template>
              </el-table-column>
            </template>

            <!-- 操作列 -->
            <el-table-column label="操作" width="130" align="center" fixed="right">
              <template #default="{ row }">
                <div class="action-cell">
                  <el-button v-if="row.status === 2010" type="primary" size="small" link class="accept-btn"
                    @click="handleAccept(row)">
                    接单
                  </el-button>
                  <el-button v-else type="primary" size="small" link class="process-btn"
                    @click="handleProcess(row)">
                    处理
                  </el-button>
                  <el-button type="info" size="small" link class="view-btn" @click="handleView(row)">
                    <el-icon><View /></el-icon>
                  </el-button>
                </div>
              </template>
            </el-table-column>

            <!-- 展开行 -->
            <el-table-column type="expand" width="1">
              <template #default="{ row }">
                <div v-if="expandedIds.has(row.id)" class="expand-panel">
                  <div class="expand-grid">
                    <div class="expand-field">
                      <div class="expand-label">提单机构</div>
                      <div class="expand-value">{{ row.orgName }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">操作员</div>
                      <div class="expand-value">{{ row.operatorName }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">联系电话</div>
                      <div class="expand-value">{{ row.operatorPhone || '—' }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">地区</div>
                      <div class="expand-value">{{ row.areaName }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">科室</div>
                      <div class="expand-value">{{ row.hospitalDeptName }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">设计师</div>
                      <div class="expand-value">{{ row.designerName || '—' }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">业务类型</div>
                      <div class="expand-value">{{ row.businessTypeName }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">是否实体交付</div>
                      <div class="expand-value">{{ row.needsPhysicalDelivery === 1 ? '是' : '否' }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">开始设计时间</div>
                      <div class="expand-value">{{ row.designStartTime || '—' }}</div>
                    </div>
                    <div class="expand-field">
                      <div class="expand-label">创建时间</div>
                      <div class="expand-value">{{ row.createTime }}</div>
                    </div>
                  </div>
                  <div v-if="row.rejectReason" class="reject-alert">
                    <el-icon class="reject-icon"><WarningFilled /></el-icon>
                    <div>
                      <div class="reject-title">驳回原因</div>
                      <div class="reject-msg">{{ row.rejectReason }}</div>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <page-box :currentPage="pager.currentPage" :pageSize="pager.pageSize" :totalCount="pager.total"
            @current-change="handlePageChange" />
        </div>
      </el-card>
    </div>
  </list-template>

  <!-- 工单详情弹窗 -->
  <design-workorder-detail-dialog v-model="showDetailDialog" :workorder-id="detailWorkorderId"
    @close="showDetailDialog = false" />
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { ElTable } from 'element-plus'
import Sortable from 'sortablejs'
import {
  ArrowRight, Download, View, Check, WarningFilled,
  Box, Clock, EditPen, CircleCheck,
  Sort, CaretTop, CaretBottom,
} from '@element-plus/icons-vue'
import listTemplate from '@/components/listTemplate.vue'
import DesignWorkorderDetailDialog from './DesignWorkorderDetailDialog.vue'
import {
  designWorkorderPage,
  designColumnConfigGet,
  designColumnConfigSave,
  type DesignWorkorderVO,
  type DesignWorkorderQuery,
} from '@/api/design'
import pageBox from '@/components/pageBox.vue'

defineOptions({ name: 'DesignView' })

// ── 常量 ───────────────────────────────────────────────────────────────

/** 排序字段白名单 */
const SORTABLE_FIELDS = [
  'createTime', 'updateTime', 'orderCode', 'patientName',
  'hospitalName', 'status', 'isUrgent', 'expectedDeliveryDate', 'designStartTime',
]

/** 系统默认列配置 */
const defaultColumns = [
  { field: 'isUrgent', label: '加急', visible: true, sort: 1, width: 65, fixed: undefined as string | undefined, sortField: 'isUrgent' },
  { field: 'orderCode', label: '订单编号', visible: true, sort: 2, width: 170, fixed: undefined, sortField: 'orderCode' },
  { field: 'status', label: '状态', visible: true, sort: 3, width: 105, fixed: undefined, sortField: 'status' },
  { field: 'businessTypeName', label: '业务类型', visible: true, sort: 4, width: 110, fixed: undefined, sortField: undefined },
  { field: 'orderTypeName', label: '订单类型', visible: true, sort: 5, width: 100, fixed: undefined, sortField: undefined },
  { field: 'patientName', label: '患者姓名', visible: true, sort: 6, width: 100, fixed: undefined, sortField: 'patientName' },
  { field: 'hospitalName', label: '医院', visible: true, sort: 7, width: 150, fixed: undefined, sortField: 'hospitalName' },
  { field: 'hospitalDeptName', label: '科室', visible: true, sort: 8, width: 100, fixed: undefined, sortField: undefined },
  { field: 'doctorName', label: '医生', visible: true, sort: 9, width: 90, fixed: undefined, sortField: undefined },
  { field: 'rebuildProjectSummary', label: '重建项目', visible: true, sort: 10, width: 180, fixed: undefined, sortField: undefined },
  { field: 'designerName', label: '设计师', visible: true, sort: 11, width: 90, fixed: undefined, sortField: undefined },
  { field: 'packageCount', label: '数据包', visible: true, sort: 12, width: 85, fixed: undefined, sortField: undefined },
  { field: 'designStartTime', label: '开始设计', visible: true, sort: 13, width: 135, fixed: undefined, sortField: 'designStartTime' },
  { field: 'expectedDeliveryDate', label: '期望交付', visible: true, sort: 14, width: 135, fixed: undefined, sortField: 'expectedDeliveryDate' },
  { field: 'createTime', label: '创建时间', visible: true, sort: 15, width: 165, fixed: undefined, sortField: 'createTime' },
  { field: 'needsPhysicalDelivery', label: '实体交付', visible: false, sort: 16, width: 90, fixed: undefined, sortField: undefined },
  { field: 'areaName', label: '地区', visible: false, sort: 17, width: 100, fixed: undefined, sortField: undefined },
  { field: 'rejectReason', label: '驳回原因', visible: false, sort: 18, width: 200, fixed: undefined, sortField: undefined },
]

// ── Refs ───────────────────────────────────────────────────────────────

const listTemplateRef = ref()
const tableRef = ref<InstanceType<typeof ElTable>>()
const loading = ref(false)
const tableData = ref<DesignWorkorderVO[]>([])
const selectedRows = ref<DesignWorkorderVO[]>([])
const expandedIds = ref(new Set<number>())

const pager = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0,
})

// ── 列配置 ──────────────────────────────────────────────────────────

interface ColDef {
  field: string
  label: string
  visible: boolean
  sort: number
  width?: number
  fixed?: string
  sortField?: string
}

const allColumns = ref<ColDef[]>([])

const visibleColumns = computed(() =>
  [...allColumns.value].filter(c => c.visible).sort((a, b) => a.sort - b.sort)
)

const currentSortField = computed(() => (currentQuery as any).sortField)
const currentSortOrder = computed(() => (currentQuery as any).sortOrder)

// ── 状态筛选 ─────────────────────────────────────────────────────────

const activeStatus = ref<string>('all')

const pipelineSteps = [
  { label: '全部', value: 'all' },
  { label: '待设计', value: '2010' },
  { label: '设计中', value: '2020' },
  { label: '审核中', value: '2040' },
  { label: '驳回', value: '2060' },
]

const switchStatus = (val: string) => {
  activeStatus.value = val
  pager.currentPage = 1
  fetchList()
}

// ── 统计数据 ────────────────────────────────────────────────────────

const stats = computed(() => [
  { label: '全部工单', value: pager.total > 0 ? pager.total : '—', icon: Box },
  { label: '待设计', value: '—', icon: Clock },
  { label: '设计中', value: '—', icon: EditPen },
  { label: '审核中', value: '—', icon: EditPen },
  { label: '驳回', value: '—', icon: WarningFilled },
])

// ── 筛选配置 ───────────────────────────────────────────────────────

const filterInputs = computed(() => [
  { modelKey: 'keyword', placeholder: '搜索订单编号 / 患者姓名…' },
])

const filterSelects = computed(() => [
  { modelKey: 'hospitalId', placeholder: '全部医院', options: hospitalOptions.value },
  { modelKey: 'businessType', placeholder: '全部业务类型', options: businessTypeOptions.value },
  {
    modelKey: 'isUrgent', placeholder: '全部加急', options: [
      { label: '是', value: 1 },
      { label: '否', value: 0 },
    ],
  },
])

const filterDateRanges = computed(() => [
  {
    modelKey: 'createTimeRange',
    startPlaceholder: '创建开始',
    endPlaceholder: '创建结束',
    valueFormat: 'YYYY-MM-DD',
  },
])

// ── 筛选数据 ─────────────────────────────────────────────────────

const hospitalOptions = ref<Array<{ label: string; value: number }>>([])
const businessTypeOptions = ref<Array<{ label: string; value: string }>>([])

const currentQuery = reactive<DesignWorkorderQuery>({
  pageNum: 1,
  pageSize: 20,
})

const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  ; (currentQuery as any)[modelKey] = value || undefined
  pager.currentPage = 1
  fetchList()
}

const onFilterChange = (key: string, value: any) => {
  ; (currentQuery as any)[key] = value || undefined
  pager.currentPage = 1
  fetchList()
}

const handleFilterReset = () => {
  Object.keys(currentQuery).forEach(k => {
    if (k !== 'pageNum' && k !== 'pageSize') {
      delete (currentQuery as any)[k]
    }
  })
  listTemplateRef.value?.handleFilterReset()
  pager.currentPage = 1
  fetchList()
}

// ── 数据加载 ───────────────────────────────────────────────────────

const fetchList = async () => {
  loading.value = true
  try {
    const params: DesignWorkorderQuery = {
      ...currentQuery,
      pageNum: pager.currentPage,
      pageSize: pager.pageSize,
    }
    if (activeStatus.value !== 'all') {
      params.status = Number(activeStatus.value)
    }
    const res: any = await designWorkorderPage(params)
    tableData.value = res.records
    pager.total = res.total
  } catch {
    ElMessage.error('加载工单列表失败')
  } finally {
    loading.value = false
  }
}

// ── 分页 ──────────────────────────────────────────────────────────

const handlePageChange = (page: number) => {
  pager.currentPage = page
  fetchList()
}

// ── 选中 ──────────────────────────────────────────────────────────

const handleSelectionChange = (rows: DesignWorkorderVO[]) => {
  selectedRows.value = rows
}

// ── 展开行 ───────────────────────────────────────────────────────

const toggleExpand = (row: DesignWorkorderVO) => {
  if (expandedIds.value.has(row.id)) {
    expandedIds.value.delete(row.id)
  } else {
    expandedIds.value.add(row.id)
  }
}

const tableRowClassName = ({ row }: { row: DesignWorkorderVO }) => {
  return expandedIds.value.has(row.id) ? 'row--expanded' : ''
}

// ── 状态标签类型 ──────────────────────────────────────────────────

const statusTagType = (status: number): '' | 'info' | 'warning' | 'danger' | 'success' => {
  switch (status) {
    case 2010: return 'info'
    case 2020: return 'warning'
    case 2040: return '' // violet default
    case 2060: return 'danger'
    default: return 'info'
  }
}

// ── 列排序 ──────────────────────────────────────────────────────

const handleColumnSort = (col: ColDef) => {
  if (!col.sortField) return
  const field = col.sortField
  if (currentSortField.value === field) {
    ; (currentQuery as any).sortOrder = currentSortOrder.value === 'ASC' ? 'DESC' : 'ASC'
  } else {
    ; (currentQuery as any).sortField = field
    ; (currentQuery as any).sortOrder = 'DESC'
  }
  pager.currentPage = 1
  fetchList()
}

// ── 列拖拽 ──────────────────────────────────────────────────────

let columnSortable: Sortable | null = null

const getTableHeaderRow = () => {
  const el = tableRef.value?.$el as HTMLElement
  return el?.querySelector('.el-table__header-wrapper thead tr') as HTMLElement | null
}

const initColumnSortable = () => {
  const headerRow = getTableHeaderRow()
  if (!headerRow || columnSortable) return
  columnSortable = Sortable.create(headerRow, {
    filter: 'th:nth-child(-n+2), th:nth-last-child(-n+1)',
    onEnd: ({ oldIndex, newIndex }) => {
      if (oldIndex == null || newIndex == null || oldIndex === newIndex) return
      const cols = allColumns.value.slice()
      const moved = cols.splice(oldIndex - 2, 1)
      cols.splice(newIndex - 2, 0, ...moved)
      cols.forEach((c, i) => { c.sort = i + 1 })
      allColumns.value = cols
      designColumnConfigSave({
        columns: allColumns.value.map(c => ({
          field: c.field,
          label: c.label,
          visible: c.visible,
          sort: c.sort,
          width: c.width,
          fixed: c.fixed,
        })),
      }).catch(() => ElMessage.error('列顺序保存失败'))
    },
  })
}

const destroyColumnSortable = () => {
  columnSortable?.destroy()
  columnSortable = null
}

const loadColumnConfig = async () => {
  destroyColumnSortable()
  try {
    const res = await designColumnConfigGet()
    if (res && res.columns && res.columns.length > 0) {
      allColumns.value = res.columns.map((col: any) => ({
        field: col.field,
        label: col.label,
        visible: col.visible,
        sort: col.sort,
        width: col.width ?? undefined,
        fixed: col.fixed ?? undefined,
        sortField: SORTABLE_FIELDS.includes(col.field) ? col.field : undefined,
      }))
    } else {
      allColumns.value = defaultColumns as ColDef[]
    }
  } catch {
    allColumns.value = defaultColumns as ColDef[]
  }
  await nextTick()
  initColumnSortable()
}

// ── 操作 ──────────────────────────────────────────────────────────

const handleAccept = async (row: DesignWorkorderVO) => {
  try {
    await ElMessageBox.confirm(
      `确定接单「${row.orderCode}」吗？`,
      '接单确认',
      { type: 'info', confirmButtonText: '确定接单', cancelButtonText: '取消' }
    )
    ElMessage.success('已接单')
    fetchList()
  } catch {
    // cancelled
  }
}

const handleProcess = (row: DesignWorkorderVO) => {
  ElMessage.info(`打开工单 ${row.orderCode} 详情`)
}

const showDetailDialog = ref(false)
const detailWorkorderId = ref<number | null>(null)

const handleView = (row: DesignWorkorderVO) => {
  detailWorkorderId.value = row.id
  showDetailDialog.value = true
}

const handleBatchAccept = async () => {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定批量接手选中的 ${selectedRows.value.length} 个工单？`,
      '批量接单',
      { type: 'info', confirmButtonText: '确定', cancelButtonText: '取消' }
    )
    ElMessage.success(`已接手 ${selectedRows.value.length} 个工单`)
    selectedRows.value = []
    fetchList()
  } catch {
    // cancelled
  }
}

const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

// ── 初始化 ───────────────────────────────────────────────────────

onMounted(async () => {
  await loadColumnConfig()
  fetchList()
})
</script>

<style lang="scss" scoped>
// ── Card ─────────────────────────────────────────────────────────

.panel-flex-1 {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.list-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  :deep(.el-card__body) {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 0;
  }

  :deep(.el-table) {
    flex: 1;
    overflow: auto;
  }
}

// ── Table Cells ─────────────────────────────────────────────────

.order-code-cell {
  display: flex;
  align-items: center;
  gap: 7px;
}

.expand-arrow {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #d1d5db;
  border-radius: 4px;
  transition: all 0.15s;
  flex-shrink: 0;

  &:hover {
    color: #374151;
    background: #f3f4f6;
  }

  &.expanded {
    transform: rotate(90deg);
    color: #0891b2;
  }

  .el-icon {
    font-size: 13px;
  }
}

.patient-name {
  font-weight: 500;
  font-size: 13px;
}

.hospital-text,
.doctor-text {
  font-size: 12.5px;
  color: #6b7280;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}

.project-tag {
  font-size: 11.5px;
  border-radius: 4px;

  .project-body {
    color: #0891b2;
    font-weight: 600;
    margin-right: 2px;
  }
}

.project-overflow {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 500;
}

.urgent-tag {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.3px;
  border-radius: 4px;
}

.pkg-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 600;
  color: #0891b2;
  background: rgba(14, 116, 144, 0.08);
  padding: 2px 7px;
  border-radius: 4px;
  cursor: default;
}

.pkg-none {
  font-size: 12px;
  color: #d1d5db;
}

.date-text {
  font-size: 12px;
  color: #6b7280;
}

.status-tag {
  font-size: 11.5px;
  font-weight: 600;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  gap: 5px;

  &.el-tag--warning {
    background: #fef3c7;
    color: #92400e;
    border-color: #fde68a;
  }

  &.el-tag--danger {
    background: #fee2e2;
    color: #991b1b;
    border-color: #fecaca;
  }

  &.el-tag--info {
    background: #f3f4f6;
    color: #4b5563;
    border-color: #e5e7eb;
  }

  &.el-tag--primary {
    background: #ede9fe;
    color: #5b21b6;
    border-color: #ddd6fe;
  }
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;

  &--2010 { background: #9ca3af; }
  &--2020 { background: #f59e0b; }
  &--2040 { background: #8b5cf6; }
  &--2060 { background: #ef4444; }
}

.reject-text {
  font-size: 12px;
  color: #ef4444;
}

.action-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.accept-btn {
  font-size: 12px;
  font-weight: 600;
  color: #059669 !important;
  padding: 2px 8px;
  border: 1px solid rgba(5, 150, 105, 0.25);
  border-radius: 5px;
  background: rgba(5, 150, 105, 0.05);

  &:hover {
    background: rgba(5, 150, 105, 0.1) !important;
    border-color: #059669 !important;
  }
}

.process-btn {
  font-size: 12px;
  font-weight: 600;
  color: #0891b2 !important;
  padding: 2px 8px;

  &:hover {
    color: #0369a1 !important;
  }
}

.view-btn {
  color: #9ca3af !important;
  padding: 2px 6px;

  &:hover {
    color: #374151 !important;
  }

  .el-icon {
    font-size: 13px;
  }
}

// ── Expand Panel ─────────────────────────────────────────────────

.expand-panel {
  padding: 14px 20px 16px 48px;
  background: #faf9f7;
  border-bottom: 1px solid #e5e7eb;
  animation: expandFade 0.2s ease;
}

@keyframes expandFade {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

.expand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px 24px;
}

.expand-label {
  font-size: 10.5px;
  font-weight: 700;
  color: #a8a29e;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 3px;
}

.expand-value {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

.reject-alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 12px;
  padding: 10px 14px;
  background: #fff1f2;
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
}

.reject-icon {
  color: #ef4444;
  font-size: 16px;
  flex-shrink: 0;
  margin-top: 1px;
}

.reject-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #991b1b;
  margin-bottom: 3px;
}

.reject-msg {
  font-size: 12.5px;
  color: #7f1d1d;
  line-height: 1.5;
}

// ── 列头排序 ─────────────────────────────────────────────────────

.th-inner {
  &--sortable {
    cursor: pointer;
    user-select: none;
    display: inline-flex;
    align-items: center;
    gap: 3px;

    &:hover {
      color: #2f5bff;
    }
  }
}

.th-sort-icon {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  color: #9ca3af;
  transition: color 0.2s;

  .th-inner--sortable:hover & {
    color: #2f5bff;
  }

  &--active {
    color: #2f5bff;
  }

  &--inactive {
    opacity: 1;
  }
}

// ── Table row hover ─────────────────────────────────────────────

:deep(.el-table tbody tr) {
  transition: background 0.12s;
}

:deep(.el-table tbody tr:hover .expand-arrow:not(.expanded)) {
  color: #374151;
}

:deep(.row--expanded) {
  background: #faf9f7 !important;
}

.text-muted {
  color: #9ca3af;
}
</style>
