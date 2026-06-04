<template>
  <div class="page-body-panel">
    <el-card class="list-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="card-title">经典案例</div>
        </div>
      </template>
      <!-- 表格 -->
      <div class="roles-list-wrap table-scroll-container">
        <el-table :data="list" v-loading="loading" :header-cell-style="{ background: '#f9fafb' }"
           height="100%">
          <el-table-column type="index" label="序号" width="55" align="center" fixed />
          <el-table-column prop="orderCode" label="订单编号" min-width="120">
            <template #default="{ row }">
              <span class="cc-code">{{ row.orderCode }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="patientName" label="患者信息" min-width="170" align="center">
            <template #default="{ row }">
              {{ row.patientName }}
              <span style="margin-left:4px;color:#909399">{{ row.patientGenderName }}/{{ row.patientAge }}岁</span>
            </template>
          </el-table-column>
          <el-table-column prop="hospitalName" label="医院" min-width="160" show-overflow-tooltip />
          <el-table-column prop="orgName" label="提单机构" min-width="160" show-overflow-tooltip />
          <el-table-column prop="operatorName" label="业务员" min-width="100" align="center" />
          <el-table-column prop="orderTypeName" label="订单类型" width="110" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.orderType === 1 ? 'primary' : 'warning'" effect="plain">
                {{ row.orderTypeName }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="businessTypeName" label="业务类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" type="info" effect="plain">{{ row.businessTypeName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="statusName" label="状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag size="small" type="success" effect="plain">{{ row.statusName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="classicCaseTime" label="标记时间" min-width="120">
            <template #default="{ row }">
              {{ row.classicCaseTime ? dayjs(row.classicCaseTime).format('YYYY-MM-DD HH:mm:ss') : '—' }}
            </template>
          </el-table-column>
          <el-table-column prop="classicCaseByName" label="标记人" width="100" align="center" />
          <el-table-column label="操作" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-button text class="action-btn" @click="handleView(row)" title="查看详情"><span
                class="iconfont icon-chakan2"></span></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <!-- 分页 -->
      <page-box :current-page="pager.currentPage" :page-size="pager.pageSize" :total-count="pager.totalCount"
        @current-change="handlePageChange" />
    </el-card>
  </div>

  <!-- 经典案例详情弹窗 -->
  <order-detail-dialog v-model="showDetailDialog" :order="detailOrder"
    :is-classic-case="true" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import pageBox from '@/components/pageBox.vue'
import orderDetailDialog from './orderDetailDialog.vue'
import { classicCaseDetail, classicCaseList, ClassicCaseListQuery, type ClassicCaseVO } from '@/api/order'
import dayjs from 'dayjs'

defineOptions({ name: 'ClassicCaseList' })
const props = defineProps<{
  queryParams: ClassicCaseListQuery
}>()

const pager = reactive({
  currentPage: 1,
  pageSize: 10,
  totalCount: 0,
})

// ── 列表数据 ─────────────────────────────────────────────────────────

const loading = ref(false)
const list = ref<ClassicCaseVO[]>([])

// ── 详情 ─────────────────────────────────────────────────────────────

const showDetailDialog = ref(false)
const detailOrder = ref<any>(null)
const detailOrderId = ref<number>(0)

const handleView = async (row: ClassicCaseVO) => {
  const res = await classicCaseDetail(row.id)
  detailOrder.value = res
  showDetailDialog.value = true
}

// ── 数据加载 ─────────────────────────────────────────────────────────

const fetchList = async () => {
  loading.value = true
  try {
    const params = {
      ...props.queryParams,
      pageNum: pager.currentPage,
      pageSize: pager.pageSize,
    }
    const dateRange = (props.queryParams as any).classicCaseTime
    if (dateRange && dateRange.length === 2) {
      params.startTime = `${dateRange[0]}`
      params.endTime = `${dateRange[1]}`
    }
    delete (params as any).classicCaseTime
    const res = await classicCaseList(params)
    list.value = res.records
    pager.totalCount = res.total
  } finally {
    loading.value = false
  }
}

const handlePageChange = (page: number) => {
  pager.currentPage = page
  fetchList()
}
defineExpose({
  fetchList,
})
onMounted(() => {
  fetchList()
})
</script>

<style scoped lang="scss">
@use '@/assets/style/authCommon.scss' as *;

.cc-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #fafbfc;
  border-bottom: 1px solid #f0f2f5;
}


:deep(.el-card) {
  height: 100%;

  .el-card__body {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 0;
  }
}

.cc-code {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 12.5px;
  color: #2f5bff;
}
</style>
