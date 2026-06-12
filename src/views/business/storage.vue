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
              <el-tag v-if="currentRecord.isUrgent === 1" size="small" type="danger" effect="plain" style="margin-left:6px">加急</el-tag>
              <el-tag v-if="currentRecord.isPostal === 1" size="small" type="info" effect="plain" style="margin-left:4px">邮寄</el-tag>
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

      <!-- 产品列表 -->
      <div v-loading="productsLoading" class="prod-list">
        <div v-for="p in products" :key="p.id" class="prod-card">
          <div class="prod-card__top">
            <div class="prod-card__main">
              <span class="prod-card__no">{{ p.productNo }}</span>
              <span class="prod-card__name">{{ p.productName }}</span>
            </div>
            <div class="prod-card__tags">
              <el-tag v-if="p.status === 'warehoused'" size="small" type="success" effect="plain">已入库</el-tag>
              <el-tag v-else-if="p.status === 'warehouse_out'" size="small" type="info" effect="plain">已出库</el-tag>
              <el-tag v-else size="small" effect="plain">待入库</el-tag>
              <el-tag v-if="p.qcResult === 'pass'" size="small" type="success" effect="plain">质检合格</el-tag>
              <el-tag v-else-if="p.qcResult === 'fail'" size="small" type="danger" effect="plain">质检不合格</el-tag>
            </div>
          </div>
          <div class="prod-card__attrs">
            <span v-if="p.specName"><label>规格</label>{{ p.specName }}</span>
            <span v-if="p.materialName"><label>材质</label>{{ p.materialName }}</span>
            <span v-if="p.colorName"><label>颜色</label>{{ p.colorName }}</span>
            <span v-if="p.certNo"><label>注册证号</label>{{ p.certNo }}</span>
            <span v-if="p.udiCode"><label>UDI码</label>{{ p.udiCode }}</span>
            <span v-if="p.fileName"><label>文件名</label>{{ p.fileName }}</span>
          </div>
          <div class="prod-card__bottom">
            <div class="prod-card__times">
              <span v-if="p.warehouseInTime">入库：{{ p.warehouseInTime }}</span>
              <span v-if="p.warehouseOutTime">出库：{{ p.warehouseOutTime }}</span>
            </div>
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
        <div v-if="!productsLoading && !products.length" class="prod-list__empty">暂无产品</div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import listTemplate from '@/components/listTemplate.vue'
import PageBox from '@/components/pageBox.vue'
import DialogModal from '@/components/dialogModal.vue'
import StorageDetailDrawer from './manufactureComponents/storageDetailDrawer.vue'
import { getWarehouseList, getWarehouseDetail, warehouseIn, warehouseOut, type WarehouseRecordVO } from '@/api/warehouse'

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

onMounted(() => loadData())
</script>

<style scoped>
.wh-op-shell { display: flex; flex-direction: column; gap: 16px; padding: 8px 16px 16px; }

.wh-op-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.wh-op-header__left { display: flex; align-items: flex-start; gap: 12px; }
.wh-op-avatar {
  width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 800; color: #fff;
  box-shadow: 0 4px 12px rgba(14,165,233,0.25);
}
.wh-op-patient { font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 4px; display: flex; align-items: center; }
.wh-op-meta { font-size: 12px; color: #64748b; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.wh-op-sep { color: #cbd5e1; }

.wh-op-stats { display: flex; gap: 8px; flex-shrink: 0; }
.wh-op-stat {
  display: flex; flex-direction: column; align-items: center;
  padding: 8px 14px; border-radius: 10px; background: #f1f5f9; min-width: 58px;
}
.wh-op-stat--pending { background: #fef3c7; }
.wh-op-stat--in { background: #dcfce7; }
.wh-op-stat--out { background: #e0f2fe; }
.wh-op-stat__num { font-size: 20px; font-weight: 700; color: #1e293b; line-height: 1.2; }
.wh-op-stat__label { font-size: 11px; color: #64748b; margin-top: 2px; }

.prod-list { display: flex; flex-direction: column; gap: 10px; max-height: 420px; overflow-y: auto; padding-top: 8px; }
.prod-list__empty { text-align: center; padding: 32px; color: #94a3b8; font-size: 13px; }

.prod-card {
  border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px;
  background: #fff; transition: box-shadow 0.15s;
}
.prod-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

.prod-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.prod-card__main { display: flex; flex-direction: column; gap: 2px; }
.prod-card__no { font-size: 13px; font-weight: 600; color: #1e293b; }
.prod-card__name { font-size: 12px; color: #64748b; }
.prod-card__tags { display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }

.prod-card__attrs {
  display: flex; flex-wrap: wrap; gap: 6px 16px;
  font-size: 12px; color: #475569; margin-bottom: 10px;
}
.prod-card__attrs label { color: #94a3b8; margin-right: 3px; }

.prod-card__bottom { display: flex; align-items: center; justify-content: space-between; }
.prod-card__times { display: flex; gap: 12px; font-size: 11px; color: #94a3b8; }
</style>
