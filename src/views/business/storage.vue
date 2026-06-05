<template>
  <list-template
    ref="listTemplateRef"
    page-class="storage-page"
    hero-eyebrow="Storage"
    hero-title="仓储管理"
    hero-desc="已完成质检并流转至包装的批次列表。"
    :stats="[]"
    :filter-inputs="filterInputs"
    :filter-selects="[]"
    :filter-date-ranges="filterDateRanges"
    :show-filter-reset="true"
    :show-filter-create="false"
    @filter-input-change="onFilterInputChange"
    @filter-date-range-change="onFilterChange"
    @filter-reset="handleFilterReset">

    <div class="page-body-panel">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">数据包列表</div>
            <span style="font-size:12px;color:#64748b">共 {{ filteredData.length }} 条</span>
          </div>
        </template>

        <el-table
          :data="pagedData"
          v-loading="loading"
          highlight-current-row
          :header-cell-style="{ background: '#f9fafb' }"
          row-key="id">

          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="流转卡编号" min-width="160" prop="recordNo" show-overflow-tooltip />
          <el-table-column label="数据包编号" min-width="160" prop="designPackageCode" show-overflow-tooltip />
          <el-table-column label="生产批号" min-width="140" prop="productionBatchNo" show-overflow-tooltip />
          <el-table-column label="订单号" min-width="130" prop="orderCode" show-overflow-tooltip />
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

          <el-table-column label="期望交付" width="110" align="center" prop="expectedDeliveryDate" show-overflow-tooltip :formatter="row => row.expectedDeliveryDate?.replace('T', ' ')" />
          <el-table-column label="机构" min-width="110" prop="orgName" show-overflow-tooltip />
          <el-table-column label="产品数" width="70" align="center" prop="totalProductCount" />

          <el-table-column label="合格/不合格" width="120" align="center">
            <template #default="{ row }">
              <span style="color:#059669;font-weight:600">{{ row.qualifiedCount || 0 }}</span>
              <span style="color:#cbd5e1"> / </span>
              <span style="color:#dc2626;font-weight:600">{{ row.unqualifiedCount || 0 }}</span>
            </template>
          </el-table-column>

          <el-table-column label="创建时间" width="160" align="center" prop="createTime" :formatter="row => row.createTime?.replace('T', ' ')" />

          <el-table-column label="操作" width="80" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" link @click="openDetail(row.id)" v-permission="'storage:View'">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <page-box
          :currentPage="pageInfo.currentPage"
          :pageSize="pageInfo.pageSize"
          :totalCount="filteredData.length"
          @current-change="val => pageInfo.currentPage = val"
        />
      </el-card>
    </div>
  </list-template>

  <production-detail-drawer v-model="detailVisible" :id="detailId" />
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import listTemplate from '@/components/listTemplate.vue'
import PageBox from '@/components/pageBox.vue'
import ProductionDetailDrawer from './manufactureComponents/productionDetailDrawer.vue'
import { getProductionRecordList } from '@/api/production'

const listTemplateRef = ref()
const loading = ref(false)
const tableData = ref<any[]>([])
const detailVisible = ref(false)
const detailId = ref<number | null>(null)

const openDetail = (id: number) => { detailId.value = id; detailVisible.value = true }
const filterData = reactive({ productionCode: '', orderNo: '' })
const pageInfo = reactive({ currentPage: 1, pageSize: 10 })

const filterInputs = computed(() => [
  { modelKey: 'productionCode', placeholder: '流转卡编号' },
  { modelKey: 'orderNo', placeholder: '订单号' },
])

const filterDateRanges = computed(() => [
  {
    modelKey: 'createTime',
    startPlaceholder: '创建时间开始',
    endPlaceholder: '结束日期',
    valueFormat: 'YYYY-MM-DD',
  },
])

const filteredData = computed(() => {
  const dateRange = listTemplateRef.value?.filterDateRangesData?.createTime
  return tableData.value.filter(r => {
    if (filterData.productionCode && !r.recordNo?.toLowerCase().includes(filterData.productionCode.toLowerCase())) return false
    if (filterData.orderNo && !r.orderCode?.toLowerCase().includes(filterData.orderNo.toLowerCase())) return false
    if (dateRange?.[0] && r.createTime < dateRange[0]) return false
    if (dateRange?.[1] && r.createTime > dateRange[1] + ' 23:59:59') return false
    return true
  })
})

const pagedData = computed(() => {
  const start = (pageInfo.currentPage - 1) * pageInfo.pageSize
  return filteredData.value.slice(start, start + pageInfo.pageSize)
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getProductionRecordList({ pageNum: 1, pageSize: 200, status: 8010 }) as any
    tableData.value = res.records
  } finally {
    loading.value = false
  }
}

const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  ;(filterData as any)[modelKey] = value
  pageInfo.currentPage = 1
}

const onFilterChange = () => { pageInfo.currentPage = 1 }

const handleFilterReset = () => {
  filterData.productionCode = ''
  filterData.orderNo = ''
  pageInfo.currentPage = 1
}

onMounted(() => loadData())
</script>

<style scoped>
</style>
