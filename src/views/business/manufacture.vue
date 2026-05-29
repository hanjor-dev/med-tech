<template>
  <list-template ref="listTemplateRef" page-class="production" hero-eyebrow="Production" hero-title="生产管理"
    hero-desc="管理生产工单全流程，跟踪打印、后处理、入库进度。"
    :stats="stats" :filter-inputs="filterInputs" :filter-selects="filterSelects"
    :filter-date-ranges="filterDateRanges" :show-filter-reset="true" :show-filter-create="false"
    @filter-input-change="onFilterInputChange" @filter-change="onFilterChange"
    @filter-reset="handleFilterReset">

    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button v-for="tab in statusTabs" :key="tab.value" class="segment-tabs__btn"
          :class="{ 'is-active': activeStatus === tab.value }"
          @click="switchStatus(tab.value)">
          {{ tab.label }}
        </button>
      </div>
    </template>

    <template #filter-extra-actions>
      <el-button @click="handleFilterReset">重置</el-button>
    </template>

    <div class="page-body-panel">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">工单列表</div>
          </div>
        </template>

        <div class="list-table-wrap" style="flex:1;min-height:0;overflow:hidden;">
          <el-table :data="tableData" v-loading="loading" height="100%"
            :header-cell-style="{ background: '#f9fafb' }">
            <el-table-column type="index" label="#" width="50" align="center" />

            <el-table-column label="流转卡编号" min-width="180">
              <template #default="{ row }">
                <span class="code-text primary">{{ row.recordNo || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="数据包编号" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="code-text purple">{{ row.designPackageCode || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="生产批号" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="code-text">{{ row.productionBatchNo || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="订单类型" width="100" align="center">
              <template #default="{ row }">
                <span>{{ row.orderType === 1 ? '医疗器械' : row.orderType === 2 ? '非医疗器械' : '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="产品总数" width="80" align="center">
              <template #default="{ row }">
                <span>{{ row.totalProductCount ?? '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="合格/不合格" width="100" align="center">
              <template #default="{ row }">
                <span style="color:#16a34a">{{ row.qualifiedCount }}</span>
                <span style="color:#94a3b8"> / </span>
                <span style="color:#dc2626">{{ row.unqualifiedCount }}</span>
              </template>
            </el-table-column>

            <el-table-column label="当前工序" width="100" align="center">
              <template #default="{ row }">
                <span>{{ row.currentProcess || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="生产状态" width="120" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="statusTagType(row.status)" effect="light" round>
                  {{ statusName(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column prop="createTime" label="创建时间" width="160" align="center" />

            <el-table-column label="操作" width="80" align="center" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="handleCommand($event, row)">
                  <el-button text :icon="MoreFilled" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="preview">
                        <el-icon><View /></el-icon>预览
                      </el-dropdown-item>
                      <el-dropdown-item v-if="[3010, 3020].includes(row.status)" command="config">
                        <el-icon><Setting /></el-icon>设备配置
                      </el-dropdown-item>
                      <el-dropdown-item v-if="[3030, 4010, 5010, 5050].includes(row.status)" command="flowcard">
                        <el-icon><Setting /></el-icon>流程卡
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <page-box :currentPage="pageInfo.currentPage" :pageSize="pageInfo.pageSize"
          :totalCount="pageInfo.totalCount" @current-change="(v) => { pageInfo.currentPage = v; fetchList() }"
          @size-change="(v) => { pageInfo.pageSize = v; pageInfo.currentPage = 1; fetchList() }" />
      </el-card>
    </div>
  </list-template>

  <production-detail-drawer v-model="detailDrawerVisible" :id="detailId" />
  <device-config-dialog v-model="deviceConfigVisible" :id="deviceConfigId" @success="handleDeviceConfigSuccess" />
  <production-flow-card-dialog v-model="flowCardVisible" :id="flowCardId" @success="handleDeviceConfigSuccess" />
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { MoreFilled, View, Setting } from '@element-plus/icons-vue'
import listTemplate from '@/components/listTemplate.vue'
import PageBox from '@/components/pageBox.vue'
import ProductionDetailDrawer from './manufactureComponents/productionDetailDrawer.vue'
import DeviceConfigDialog from './manufactureComponents/deviceConfigDialog.vue'
import ProductionFlowCardDialog from './manufactureComponents/productionFlowCardDialog.vue'
import { getProductionRecordList, type ProductionRecordVO } from '@/api/production'

const loading = ref(false)
const tableData = ref<ProductionRecordVO[]>([])
const pageInfo = reactive({ currentPage: 1, pageSize: 20, totalCount: 0 })
const activeStatus = ref<number | ''>('')
const totalStats = reactive({ all: 0 })

const STATUS_NAME: Record<number, string> = {
  2050: '待下载', 3010: '待打印', 3020: '打印中', 3030: '打印完成',
  3040: '打印失败', 4010: '后处理中', 5010: '质检中', 5050: '包装中',
  6010: '入库中', 8010: '已完成', 9010: '已取消',
}
const STATUS_TAG: Record<number, string> = {
  2050: 'info', 3010: 'warning', 3020: 'primary', 3030: 'success',
  3040: 'danger', 4010: 'warning', 5010: 'primary', 5050: 'primary',
  6010: 'success', 8010: 'success', 9010: 'info',
}
const statusName = (s: number) => STATUS_NAME[s] || '未知'
const statusTagType = (s: number) => (STATUS_TAG[s] || 'info') as any

const statusTabs = [
  { label: '全部', value: '' as const },
  { label: '待打印', value: 3010 },
  { label: '打印中', value: 3020 },
  { label: '打印完成', value: 3030 },
  { label: '后处理中', value: 4010 },
  { label: '质检中', value: 5010 },
  { label: '包装中', value: 5050 },
]

const stats = computed(() => [
  { label: '全部工单', value: totalStats.all, icon: 'List' as any, color: '#1e3a5f' },
])

const listQuery = reactive({
  keyword: '',
  status: '' as number | '',
  orderCreateTimeStart: '', orderCreateTimeEnd: '',
})

const filterInputs = computed(() => [
  { modelKey: 'keyword', placeholder: '搜索订单号、数据包编号、患者姓名...' },
])
const filterSelects = computed(() => [] as any[])
const filterDateRanges = computed(() => [
  { modelKey: 'orderCreateTime', startPlaceholder: '订单创建开始', endPlaceholder: '订单创建结束', valueFormat: 'YYYY-MM-DD HH:mm:ss' },
])

const fetchList = async () => {
  loading.value = true
  try {
    const res = await getProductionRecordList({
      pageNum: pageInfo.currentPage,
      pageSize: pageInfo.pageSize,
      keyword: listQuery.keyword || undefined,
      status: listQuery.status !== '' ? listQuery.status : undefined,
      orderCreateTimeStart: listQuery.orderCreateTimeStart || undefined,
      orderCreateTimeEnd: listQuery.orderCreateTimeEnd || undefined,
    })
    const data = (res as any).data ?? res
    tableData.value = data.records ?? []
    pageInfo.totalCount = data.total ?? 0
    totalStats.all = data.total ?? 0
  } finally {
    loading.value = false
  }
}

const switchStatus = (status: number | '') => {
  activeStatus.value = status
  listQuery.status = status
  pageInfo.currentPage = 1
  fetchList()
}

const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  ;(listQuery as any)[modelKey] = value || ''
  pageInfo.currentPage = 1
  fetchList()
}

const onFilterChange = (key: string, value: any) => {
  if (key === 'orderCreateTime') {
    listQuery.orderCreateTimeStart = value?.[0] || ''
    listQuery.orderCreateTimeEnd = value?.[1] || ''
  } else {
    ;(listQuery as any)[key] = value
  }
  pageInfo.currentPage = 1
  fetchList()
}

const handleFilterReset = () => {
  Object.assign(listQuery, { keyword: '', status: '', orderCreateTimeStart: '', orderCreateTimeEnd: '' })
  activeStatus.value = ''
  pageInfo.currentPage = 1
  fetchList()
}

const detailDrawerVisible = ref(false)
const detailId = ref<number | null>(null)
const deviceConfigVisible = ref(false)
const deviceConfigId = ref<number | null>(null)
const flowCardVisible = ref(false)
const flowCardId = ref<number | null>(null)

const handleCommand = (cmd: string, row: ProductionRecordVO) => {
  if (cmd === 'preview') {
    detailId.value = row.id
    detailDrawerVisible.value = true
  } else if (cmd === 'config') {
    deviceConfigId.value = row.id
    deviceConfigVisible.value = true
  } else if (cmd === 'flowcard') {
    flowCardId.value = row.id
    flowCardVisible.value = true
  }
}

const handleDeviceConfigSuccess = () => {
  fetchList()
}

onMounted(() => {
  fetchList()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

.production {
  --primary: #0d9488;
  --primary-pale: #f0fdfa;
  --secondary: #1e3a5f;
  --border: #e2e8f0;
  --text-muted: #64748b;
}

.tab-count {
  display: inline-block;
  min-width: 18px;
  padding: 0 4px;
  height: 18px;
  line-height: 18px;
  border-radius: 9px;
  background: #e2e8f0;
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  margin-left: 4px;
}

.segment-tabs__btn.is-active .tab-count {
  background: var(--primary, #0d9488);
  color: #fff;
}

.code-text {
  font-family: "DM Mono", monospace;
  font-size: 12px;
  font-weight: 600;
  &.primary { color: #0d9488; }
  &.purple { color: #7c3aed; }
}

.text-muted { color: #94a3b8; }

.product-line {
  display: flex;
  flex-direction: column;
  font-size: 12px;
  line-height: 1.5;
  span:first-child { font-weight: 600; color: #0f172a; }
  span:last-child { color: #94a3b8; font-size: 11px; }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title { font-size: 14px; font-weight: 700; color: #0f172a; }
</style>
