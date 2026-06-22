<template>
  <list-template
    ref="listTemplateRef"
    page-class="storage-page"
    hero-eyebrow="Storage"
    hero-title="仓储管理"
    hero-desc="管理产品入库与出库，以流转卡为维度展示库存状态。"
    :stats="[]"
    :filter-inputs="filterInputs"
    :filter-selects="[]"
    :filter-date-ranges="filterDateRanges"
    :show-filter-reset="true"
    :show-filter-create="false"
    @filter-input-change="onFilterInputChange"
    @filter-date-range-change="onFilterChange"
    @filter-reset="handleFilterReset">

    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button v-for="tab in statusTabs" :key="tab.value"
          class="segment-tabs__btn"
          :class="{ 'is-active': activeStatus === tab.value }"
          @click="switchStatus(tab.value)">
          {{ tab.label }}
        </button>
      </div>
    </template>

    <div class="page-body-panel">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">流转卡列表</div>
            <span style="font-size:12px;color:#64748b">共 {{ pageTotal }} 条</span>
          </div>
        </template>

        <el-table
          :data="tableData"
          v-loading="loading"
          highlight-current-row
          :header-cell-style="{ background: '#f9fafb' }"
          row-key="recordId">

          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="流转卡编号" min-width="160" prop="recordNo" show-overflow-tooltip />
          <el-table-column label="数据包编号" min-width="160" prop="designPackageCode" show-overflow-tooltip />
          <el-table-column label="状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.status" size="small" :style="statusStyle(row.status)" round>{{ statusLabel(row.status) }}</el-tag>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column label="生产批号" min-width="140" prop="productionBatchNo" show-overflow-tooltip />
          <el-table-column label="订单号" min-width="130" prop="orderNo" show-overflow-tooltip />
          <el-table-column label="医院名称" min-width="130" prop="hospitalName" show-overflow-tooltip />
          <el-table-column label="科室" min-width="110" prop="hospitalDeptName" show-overflow-tooltip />
          <el-table-column label="医生" width="90" prop="doctorName" show-overflow-tooltip />
          <el-table-column label="患者" width="90" prop="patientName" show-overflow-tooltip />

          <el-table-column label="加急" width="65" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.isUrgent === 1" size="small" type="danger" effect="plain">加急</el-tag>
              <span v-else>—</span>
            </template>
          </el-table-column>

          <el-table-column label="邮寄" width="65" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.isPostal === 1" size="small" type="info" effect="plain">邮寄</el-tag>
              <span v-else>—</span>
            </template>
          </el-table-column>

          <el-table-column label="期望交付" width="110" align="center" prop="expectedDeliveryDate" show-overflow-tooltip
            :formatter="(row: any) => row.expectedDeliveryDate?.replace('T', ' ')" />

          <el-table-column label="产品总数" width="80" align="center" prop="totalCount" />

          <el-table-column label="待入/已入/已出" width="130" align="center">
            <template #default="{ row }">
              <span style="color:#d97706;font-weight:600">{{ row.pendingWarehouseInCount }}</span>
              <span style="color:#cbd5e1"> / </span>
              <span style="color:#059669;font-weight:600">{{ row.warehousedCount }}</span>
              <span style="color:#cbd5e1"> / </span>
              <span style="color:#3b82f6;font-weight:600">{{ row.warehouseOutCount }}</span>
            </template>
          </el-table-column>

          <el-table-column label="最早入库" width="160" align="center" prop="earliestInTime" show-overflow-tooltip
            :formatter="(row: any) => row.earliestInTime?.replace('T', ' ') || '—'" />

          <el-table-column label="最晚出库" width="160" align="center" prop="latestOutTime" show-overflow-tooltip
            :formatter="(row: any) => row.latestOutTime?.replace('T', ' ') || '—'" />

          <el-table-column label="操作" width="140" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.pendingWarehouseInCount > 0"
                size="small" type="primary" link
                @click="openAction(row, 'in')">入库</el-button>
              <el-button
                v-if="row.warehousedCount > 0"
                size="small" type="warning" link
                @click="openAction(row, 'out')">出库</el-button>
              <el-button
                size="small" type="primary" link
                @click="openDetail(row.recordId)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <page-box
          :currentPage="pageInfo.currentPage"
          :pageSize="pageInfo.pageSize"
          :totalCount="pageTotal"
          @current-change="val => { pageInfo.currentPage = val; loadData() }"
        />
      </el-card>
    </div>
  </list-template>

  <storage-detail-drawer v-model="detailVisible" :record-id="detailId" @refresh="loadData" />

  <!-- 操作弹窗 -->
  <dialog-modal
    v-model="actionVisible"
    :title="actionMode === 'in' ? '产品入库' : '产品出库'"
    :subtitle="currentRecord?.recordNo || ''"
    width="1000px"
    :show-footer="false"
    @modal-close="actionVisible = false">

    <div v-if="currentRecord" class="wh-op-shell">
      <!-- 顶部基本信息 -->
      <div class="wh-op-header">
        <div class="wh-op-header__left">
          <div class="wh-op-avatar">{{ currentRecord.patientName?.charAt(0) || '?' }}</div>
          <div>
            <div class="wh-op-patient">{{ currentRecord.patientName }}
              <span v-if="currentRecord.isUrgent === 1" class="wh-badge wh-badge--urgent">加急</span>
              <span v-if="currentRecord.isPostal === 1" class="wh-badge wh-badge--postal">邮寄</span>
            </div>
            <div class="wh-op-meta">
              <span>{{ currentRecord.hospitalName }}</span>
              <span class="wh-op-sep">·</span>
              <span>{{ currentRecord.hospitalDeptName }}</span>
              <span class="wh-op-sep">·</span>
              <span>医生：{{ currentRecord.doctorName }}</span>
              <span class="wh-op-sep">·</span>
              <span>订单：{{ currentRecord.orderNo }}</span>
            </div>
            <div class="wh-op-meta" style="margin-top:2px">
              <span>数据包：{{ currentRecord.designPackageCode }}</span>
              <span class="wh-op-sep">·</span>
              <span>批号：{{ currentRecord.productionBatchNo }}</span>
            </div>
          </div>
        </div>
        <div class="wh-op-stats">
          <div class="wh-op-stat wh-op-stat--pending">
            <span class="wh-op-stat__num">{{ currentRecord.pendingWarehouseInCount }}</span>
            <span class="wh-op-stat__label">待入库</span>
          </div>
          <div class="wh-op-stat wh-op-stat--in">
            <span class="wh-op-stat__num">{{ currentRecord.warehousedCount }}</span>
            <span class="wh-op-stat__label">已入库</span>
          </div>
          <div class="wh-op-stat wh-op-stat--out">
            <span class="wh-op-stat__num">{{ currentRecord.warehouseOutCount }}</span>
            <span class="wh-op-stat__label">已出库</span>
          </div>
          <div class="wh-op-stat">
            <span class="wh-op-stat__num">{{ currentRecord.totalCount }}</span>
            <span class="wh-op-stat__label">总数</span>
          </div>
        </div>
      </div>

      <!-- 产品列表标题 -->
      <div class="wh-section-header">
        <span class="wh-section-num">01</span>
        <span class="wh-section-line"></span>
        <span class="wh-section-title">产品列表</span>
        <span class="wh-section-count">{{ products.length }}</span>
      </div>

      <!-- 产品网格 -->
      <div v-loading="productsLoading" class="prod-list">
        <div class="prod-grid">
          <div v-for="p in products" :key="p.id" class="prod-card">
            <div class="prod-card__header">
              <div class="prod-card__name">{{ p.fileName || p.productName }}</div>
              <div class="prod-card__tags">
                <span v-if="p.status === 'warehoused'" class="wh-pill wh-pill--in">已入库</span>
                <span v-else-if="p.status === 'warehouse_out'" class="wh-pill wh-pill--out">已出库</span>
                <span v-else class="wh-pill wh-pill--pending">待入库</span>
                <span v-if="p.qcResult === 'pass'" class="wh-pill wh-pill--qc-pass">合格</span>
                <span v-else-if="p.qcResult === 'fail'" class="wh-pill wh-pill--qc-fail">不合格</span>
              </div>
            </div>
            <div class="prod-card__rows">
              <div class="prod-card__row">
                <span class="prod-card__key">编号</span>
                <span class="prod-card__val prod-card__val--mono">{{ p.productNo || '—' }}</span>
              </div>
              <div v-if="p.specName" class="prod-card__row">
                <span class="prod-card__key">规格</span>
                <span class="prod-card__val">{{ p.specName }}</span>
              </div>
              <div v-if="p.materialName" class="prod-card__row">
                <span class="prod-card__key">材质</span>
                <span class="prod-card__val">{{ p.materialName }}</span>
              </div>
              <div v-if="p.colorName" class="prod-card__row">
                <span class="prod-card__key">颜色</span>
                <span class="prod-card__val">{{ p.colorName }}</span>
              </div>
              <div v-if="p.certNo" class="prod-card__row">
                <span class="prod-card__key">注册证号</span>
                <span class="prod-card__val prod-card__val--mono">{{ p.certNo }}</span>
              </div>
              <div v-if="p.udiCode" class="prod-card__row">
                <span class="prod-card__key">UDI</span>
                <span class="prod-card__val prod-card__val--mono">{{ p.udiCode }}</span>
              </div>
              <div v-if="p.warehouseInTime" class="prod-card__row">
                <span class="prod-card__key">入库</span>
                <span class="prod-card__val prod-card__val--mono">{{ p.warehouseInTime }}</span>
              </div>
              <div v-if="p.warehouseOutTime" class="prod-card__row">
                <span class="prod-card__key">出库</span>
                <span class="prod-card__val prod-card__val--mono">{{ p.warehouseOutTime }}</span>
              </div>
            </div>
            <div class="prod-card__action">
              <el-button
                v-if="actionMode === 'in' && p.status === 'pending_warehouse_in'"
                size="small" type="primary"
                :loading="actionLoading === p.id"
                @click="doWarehouseIn(p.id)">入库</el-button>
              <el-button
                v-else-if="actionMode === 'out' && p.status === 'warehoused'"
                size="small" type="warning"
                :loading="actionLoading === p.id"
                @click="doWarehouseOut(p.id)">出库</el-button>
            </div>
          </div>
        </div>
        <div v-if="!productsLoading && !products.length" class="prod-list__empty">暂无产品</div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import listTemplate from '@/components/listTemplate.vue'
import PageBox from '@/components/pageBox.vue'
import DialogModal from '@/components/dialogModal.vue'
import StorageDetailDrawer from './manufactureComponents/storageDetailDrawer.vue'
import { getWarehouseList, getWarehouseDetail, warehouseIn, warehouseOut, type WarehouseRecordVO } from '@/api/warehouse'
import { statusLabel, statusStyle } from './statusConfig'

const listTemplateRef = ref()
const loading = ref(false)
const tableData = ref<WarehouseRecordVO[]>([])
const pageTotal = ref(0)
const filterData = reactive({ keyword: '' })
const pageInfo = reactive({ currentPage: 1, pageSize: 10 })
const activeStatus = ref<number | ''>('')

// 详情抽屉
const detailVisible = ref(false)
const detailId = ref<number | null>(null)
const openDetail = (id: number) => { detailId.value = id; detailVisible.value = true }

// 操作弹窗
const actionVisible = ref(false)
const actionMode = ref<'in' | 'out' | 'view'>('view')
const currentRecord = ref<WarehouseRecordVO | null>(null)
const products = ref<any[]>([])
const productsLoading = ref(false)
const actionLoading = ref<number | null>(null)

const statusTabs: { label: string; value: number | '' }[] = [
  { label: '全部', value: '' },
  { label: '待入库', value: 6010 },
  { label: '已入库', value: 6020 },
  { label: '已出库', value: 6030 },
]

const filterInputs = computed(() => [
  { modelKey: 'keyword', placeholder: '流转卡编号 / 订单编号 / 产品编号' },
])

const filterDateRanges = computed(() => [
  {
    modelKey: 'warehouseInTime',
    startPlaceholder: '入库时间开始',
    endPlaceholder: '入库时间结束',
    valueFormat: 'YYYY-MM-DD',
  },
])

const buildQuery = () => {
  const inRange = listTemplateRef.value?.filterDateRangesData?.warehouseInTime
  return {
    page: pageInfo.currentPage,
    size: pageInfo.pageSize,
    keyword: filterData.keyword || undefined,
    status: activeStatus.value !== '' ? activeStatus.value : undefined,
    warehouseInTimeStart: inRange?.[0] ? inRange[0] + ' 00:00:00' : undefined,
    warehouseInTimeEnd: inRange?.[1] ? inRange[1] + ' 23:59:59' : undefined,
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getWarehouseList(buildQuery()) as any
    tableData.value = res.records || []
    pageTotal.value = res.total || 0
  } finally {
    loading.value = false
  }
}

const openAction = async (row: WarehouseRecordVO, mode: 'in' | 'out' | 'view') => {
  currentRecord.value = row
  actionMode.value = mode
  actionVisible.value = true
  productsLoading.value = true
  try {
    const res = await getWarehouseDetail(row.recordId) as any
    products.value = res.products || []
  } finally {
    productsLoading.value = false
  }
}

const refreshProducts = async () => {
  if (!currentRecord.value) return
  productsLoading.value = true
  try {
    const res = await getWarehouseDetail(currentRecord.value.recordId) as any
    products.value = res.products || []
    // 同步列表行统计数据
    const idx = tableData.value.findIndex(r => r.recordId === currentRecord.value!.recordId)
    if (idx !== -1) {
      tableData.value[idx] = { ...tableData.value[idx], ...res }
      currentRecord.value = tableData.value[idx]
    }
  } finally {
    productsLoading.value = false
  }
}

const doWarehouseIn = async (productId: number) => {
  actionLoading.value = productId
  try {
    await warehouseIn(productId)
    ElMessage.success('入库成功')
    await refreshProducts()
  } finally {
    actionLoading.value = null
  }
}

const doWarehouseOut = async (productId: number) => {
  actionLoading.value = productId
  try {
    await warehouseOut(productId)
    ElMessage.success('出库成功')
    await refreshProducts()
  } finally {
    actionLoading.value = null
  }
}

const switchStatus = (val: number | '') => {
  activeStatus.value = val
  pageInfo.currentPage = 1
  loadData()
}

const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  ;(filterData as any)[modelKey] = value
  pageInfo.currentPage = 1
  loadData()
}

const onFilterChange = () => { pageInfo.currentPage = 1; loadData() }

const handleFilterReset = () => {
  filterData.keyword = ''
  activeStatus.value = ''
  pageInfo.currentPage = 1
  loadData()
}

const route = useRoute()
const router = useRouter()

watch(() => route.query.detailId, (queryDetailId) => {
  if (queryDetailId) {
    openDetail(Number(queryDetailId))
    router.replace({ query: {} })
  }
}, { immediate: true })

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.wh-op-shell { display: flex; flex-direction: column; gap: 16px; padding: 8px 16px 16px; }

.wh-op-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: 16px; padding: 14px 16px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e8f4fd 100%);
  border: 1px solid #bae6fd; border-radius: 12px;
}
.wh-op-header__left { display: flex; align-items: flex-start; gap: 12px; }
.wh-op-avatar {
  width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 800; color: #fff;
  box-shadow: 0 4px 12px rgba(14,165,233,0.3);
}
.wh-op-patient { font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 4px; display: flex; align-items: center; gap: 5px; }
.wh-op-meta { font-size: 12px; color: #64748b; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.wh-op-sep { color: #cbd5e1; }

.wh-badge { font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; }
.wh-badge--urgent { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
.wh-badge--postal { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; }

.wh-op-stats { display: flex; gap: 8px; flex-shrink: 0; }
.wh-op-stat {
  display: flex; flex-direction: column; align-items: center;
  padding: 8px 14px; border-radius: 10px; background: #f8fafc;
  border: 1px solid #e2e8f0; min-width: 58px;
}
.wh-op-stat--pending { background: #fffbeb; border-color: #fde68a; }
.wh-op-stat--in { background: #f0fdf4; border-color: #86efac; }
.wh-op-stat--out { background: #eff6ff; border-color: #93c5fd; }
.wh-op-stat__num { font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.2; }
.wh-op-stat__label { font-size: 11px; color: #94a3b8; margin-top: 2px; }

/* 产品列表标题 */
.wh-section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
.wh-section-num {
  font-size: 10px; font-weight: 900; color: #fff; background: #0891b2;
  width: 22px; height: 22px; display: inline-flex; align-items: center;
  justify-content: center; border-radius: 6px; flex-shrink: 0;
}
.wh-section-line { display: block; width: 16px; height: 1px; background: #cbd5e1; }
.wh-section-title { font-size: 13px; font-weight: 800; color: #1e293b; letter-spacing: 0.5px; flex: 1; }
.wh-section-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 18px; padding: 0 6px;
  background: #e0f2fe; border-radius: 20px;
  font-size: 10px; font-weight: 700; color: #0369a1;
}

/* 产品网格 */
.prod-list { max-height: 420px; overflow-y: auto; padding-top: 4px; }
.prod-list__empty { text-align: center; padding: 32px; color: #94a3b8; font-size: 13px; }

.prod-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }

.prod-card {
  background: #fff; border: 1.5px solid #e2e8f0; border-radius: 12px;
  padding: 12px 14px; transition: all .2s cubic-bezier(.16,1,.3,1);
  display: flex; flex-direction: column;
  &:hover { border-color: #0ea5e9; box-shadow: 0 4px 16px rgba(14,165,233,.1); transform: translateY(-1px); }
}
.prod-card__header { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
.prod-card__name { font-size: 13px; font-weight: 800; color: #1e293b; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.prod-card__tags { display: flex; gap: 4px; flex-shrink: 0; flex-wrap: wrap; }

.prod-card__rows { display: flex; flex-direction: column; gap: 4px; border-top: 1px solid #f1f5f9; padding-top: 8px; flex: 1; }
.prod-card__row { display: flex; align-items: flex-start; gap: 6px; }
.prod-card__key { font-size: 9.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: .5px; white-space: nowrap; flex-shrink: 0; padding-top: 1px; }
.prod-card__val { font-size: 11.5px; color: #475569; line-height: 1.5; word-break: break-all; }
.prod-card__val--mono { font-family: 'JetBrains Mono', 'SF Mono', monospace; }

.prod-card__action { display: flex; justify-content: flex-end; margin-top: 10px; padding-top: 8px; border-top: 1px solid #f1f5f9; }

.wh-pill { display: inline-block; font-size: 10.5px; font-weight: 600; padding: 2px 7px; border-radius: 5px; white-space: nowrap; }
.wh-pill--pending { background: #f1f5f9; color: #64748b; }
.wh-pill--in { background: #dcfce7; color: #16a34a; }
.wh-pill--out { background: #dbeafe; color: #2563eb; }
.wh-pill--qc-pass { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
.wh-pill--qc-fail { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
</style>
