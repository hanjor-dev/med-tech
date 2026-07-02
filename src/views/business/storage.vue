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
  <storage-detail-drawer v-model="actionVisible" :record-id="actionRecordId" :mode="actionMode" @refresh="loadData" />
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import listTemplate from '@/components/listTemplate.vue'
import PageBox from '@/components/pageBox.vue'
import StorageDetailDrawer from './manufactureComponents/storageDetailDrawer.vue'
import { getWarehouseList, type WarehouseRecordVO } from '@/api/warehouse'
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
const actionMode = ref<'in' | 'out'>('in')
const actionRecordId = ref<number | null>(null)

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

const openAction = (row: WarehouseRecordVO, mode: 'in' | 'out') => {
  actionRecordId.value = row.recordId
  actionMode.value = mode
  actionVisible.value = true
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

<style scoped lang="scss">

/* 产品列表标题 */
.form-section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
.form-section-num {
  font-size: 10px; font-weight: 900; color: #fff; background: #0891b2;
  letter-spacing: 0.5px; width: 22px; height: 22px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 6px; flex-shrink: 0;
}
.form-section-line { display: block; width: 16px; height: 1px; background: #cbd5e1; }
.form-section-title { font-size: 13px; font-weight: 800; color: #1e293b; letter-spacing: 0.5px; flex: 1; }
.form-section-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 18px; padding: 0 6px;
  background: #e0f2fe; border-radius: 20px;
  font-size: 10px; font-weight: 700; color: #0369a1;
}

/* 产品列表 */
.prod-list { max-height: 500px; overflow-y: auto; }
.prod-list__empty { text-align: center; padding: 48px 0; color: #cbd5e1; font-size: 13px; }

.prod-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }

.prod-card {
  background: #fff; border: 1.5px solid #e2e8f0; border-radius: 12px;
  padding: 12px 14px; transition: all .2s cubic-bezier(.16,1,.3,1);
  display: flex; flex-direction: column;
  &:hover { border-color: #0ea5e9; box-shadow: 0 4px 16px rgba(14,165,233,.1); transform: translateY(-1px); }
}
.prod-card__header { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
.prod-card__name {
  font-size: 13px; font-weight: 800; color: #1e293b;
  flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.prod-card__tags { display: flex; gap: 4px; flex-shrink: 0; }

.prod-card__rows {
  display: flex; flex-direction: column; gap: 4px;
  border-top: 1px solid #f1f5f9; padding-top: 8px; flex: 1;
}
.prod-card__row { display: flex; align-items: flex-start; gap: 6px; }
.prod-card__key {
  font-size: 9.5px; font-weight: 800; color: #94a3b8;
  text-transform: uppercase; letter-spacing: .5px;
  white-space: nowrap; flex-shrink: 0; padding-top: 1px;
}
.prod-card__val {
  font-size: 11.5px; color: #475569; line-height: 1.5; word-break: break-all;
  &--mono { font-family: 'JetBrains Mono', 'SF Mono', monospace; }
}

.prod-card__action {
  display: flex; justify-content: flex-end;
  margin-top: 10px; padding-top: 8px; border-top: 1px solid #f1f5f9;
}

.wh-pill {
  display: inline-block; font-size: 10.5px; font-weight: 600;
  padding: 2px 7px; border-radius: 5px; white-space: nowrap;
  &--pending { background: #f1f5f9; color: #64748b; }
  &--in { background: #dcfce7; color: #16a34a; }
  &--out { background: #dbeafe; color: #2563eb; }
  &--qc-pass { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  &--qc-fail { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
}
</style>
