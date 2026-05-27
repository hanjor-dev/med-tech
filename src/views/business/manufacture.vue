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

            <el-table-column label="加急" width="60" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.isUrgent" size="small" type="danger" effect="dark">急</el-tag>
                <span v-else class="text-muted">—</span>
              </template>
            </el-table-column>

            <el-table-column label="生产批号" min-width="180">
              <template #default="{ row }">
                <span class="code-text primary">{{ row.productionNo || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="订单编号" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="code-text">{{ row.orderCode }}</span>
              </template>
            </el-table-column>

            <el-table-column label="数据包编号" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="code-text purple">{{ row.packageCode }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="patientName" label="患者" width="80" align="center" />

            <el-table-column prop="hospitalName" label="医院" min-width="130" show-overflow-tooltip />

            <el-table-column label="订单类型" width="100" align="center">
              <template #default="{ row }">
                <span>{{ row.orderTypeName || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="业务类型" width="100" align="center">
              <template #default="{ row }">
                <span>{{ row.businessTypeName || row.businessType || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="产品标记" min-width="130" show-overflow-tooltip>
              <template #default="{ row }">
                <span>{{ row.productMark || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="包装数量" width="80" align="center">
              <template #default="{ row }">
                <span>{{ row.packQuantity ?? '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="生产状态" width="120" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="statusTagType(row.status)" effect="light" round>
                  {{ row.statusName || statusName(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column prop="centerName" label="生产中心" width="120" align="center">
              <template #default="{ row }">
                <span>{{ row.centerName || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="producerName" label="负责人" width="90" align="center">
              <template #default="{ row }">
                <span>{{ row.producerName || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="expectedDeliveryDate" label="期望交付" width="120" align="center">
              <template #default="{ row }">
                <span>{{ row.expectedDeliveryDate || '—' }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="actualStartTime" label="实际开始" width="160" align="center">
              <template #default="{ row }">
                <span>{{ row.actualStartTime || '—' }}</span>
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
                      <el-dropdown-item v-if="[3030, 3040, 3050, 3060].includes(row.status)" command="flowcard">
                        <el-icon><Guide /></el-icon>流程卡
                      </el-dropdown-item>
                      <el-dropdown-item v-if="row.status === 3060" command="warehousing">
                        <el-icon><Upload /></el-icon>提交入库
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
import { MoreFilled, View, Setting, Upload } from '@element-plus/icons-vue'
import listTemplate from '@/components/listTemplate.vue'
import PageBox from '@/components/pageBox.vue'
import ProductionDetailDrawer from './manufactureComponents/productionDetailDrawer.vue'
import DeviceConfigDialog from './manufactureComponents/deviceConfigDialog.vue'
import ProductionFlowCardDialog from './manufactureComponents/productionFlowCardDialog.vue'

interface ProductListItem { productName: string; specName: string; materialName: string; quantity: number }
interface ProductionOrderVO {
  id: number; productionNo: string; orderCode: string; packageCode: string; packageSeq: number
  patientName: string; hospitalName: string; isUrgent: number; status: number; statusName?: string
  centerName: string; producerName: string; expectedDeliveryDate: string
  actualStartTime: string; createTime: string; productMark: string; packQuantity: number
  orderTypeName?: string; businessType?: string; businessTypeName?: string
  productList: ProductListItem[]
}

const MOCK_LIST: ProductionOrderVO[] = [
  { id: 1, productionNo: '20260513000001-1', orderCode: '20260513000001', packageCode: '20260513000001-PKG-1', packageSeq: 1, patientName: '张伟', hospitalName: '上海市第一人民医院', isUrgent: 1, status: 3010, centerName: '', producerName: '', expectedDeliveryDate: '2026-05-20', actualStartTime: '', createTime: '2026-05-13 08:00:00', orderTypeName: '医疗器械', businessType: '11.1', businessTypeName: '业务', productMark: '定制式3D打印种植导板', packQuantity: 2, productList: [{ productName: '定制式3D打印种植导板', specName: 'L号', materialName: '光敏树脂', quantity: 2 }] },
  { id: 2, productionNo: '20260513000002-1', orderCode: '20260513000002', packageCode: '20260513000002-PKG-1', packageSeq: 1, patientName: '赵丽', hospitalName: '广州医科大学附属第一医院', isUrgent: 0, status: 3020, centerName: '生产中心A', producerName: '李师傅', expectedDeliveryDate: '2026-05-22', actualStartTime: '2026-05-14 09:00:00', createTime: '2026-05-13 09:30:00', orderTypeName: '医疗器械', businessType: '11.2', businessTypeName: '业务', productMark: '正畸托槽定位器', packQuantity: 1, productList: [{ productName: '正畸托槽定位器', specName: 'M号', materialName: '光敏树脂', quantity: 1 }] },
  { id: 3, productionNo: '20260513000003-1', orderCode: '20260513000003', packageCode: '20260513000003-PKG-1', packageSeq: 1, patientName: '孙杰', hospitalName: '中山大学附属第一医院', isUrgent: 1, status: 3030, centerName: '生产中心B', producerName: '王师傅', expectedDeliveryDate: '2026-05-18', actualStartTime: '2026-05-13 10:00:00', createTime: '2026-05-13 10:15:00', orderTypeName: '医疗器械', businessType: '11.1', businessTypeName: '业务', productMark: '骨折复位固定板', packQuantity: 1, productList: [{ productName: '骨折复位固定板', specName: 'S号', materialName: 'PLA', quantity: 1 }] },
  { id: 4, productionNo: '20260512000001-1', orderCode: '20260512000001', packageCode: '20260512000001-PKG-1', packageSeq: 1, patientName: '刘洋', hospitalName: '武汉大学口腔医院', isUrgent: 0, status: 3040, centerName: '生产中心A', producerName: '张师傅', expectedDeliveryDate: '2026-05-19', actualStartTime: '2026-05-12 08:00:00', createTime: '2026-05-12 14:00:00', orderTypeName: '医疗器械', businessType: '11.3', businessTypeName: '业务', productMark: '全口义齿蜡型', packQuantity: 1, productList: [{ productName: '全口义齿蜡型', specName: '标准', materialName: '光敏树脂', quantity: 1 }] },
  { id: 5, productionNo: '20260511000001-1', orderCode: '20260511000001', packageCode: '20260511000001-PKG-1', packageSeq: 1, patientName: '王芳', hospitalName: '复旦大学附属中山医院', isUrgent: 0, status: 3050, centerName: '生产中心B', producerName: '李师傅', expectedDeliveryDate: '2026-05-17', actualStartTime: '2026-05-11 09:00:00', createTime: '2026-05-11 10:00:00', orderTypeName: '医疗器械', businessType: '11.1', businessTypeName: '业务', productMark: '骨科复位板', packQuantity: 2, productList: [{ productName: '骨科复位板（大腿）', specName: 'L号', materialName: 'PLA', quantity: 2 }] },
  { id: 6, productionNo: '20260510000001-1', orderCode: '20260510000001', packageCode: '20260510000001-PKG-1', packageSeq: 1, patientName: '李明', hospitalName: '北京协和医院', isUrgent: 0, status: 3060, centerName: '生产中心A', producerName: '王师傅', expectedDeliveryDate: '2026-05-16', actualStartTime: '2026-05-10 08:00:00', createTime: '2026-05-10 09:00:00', orderTypeName: '医疗器械', businessType: '11.2', businessTypeName: '业务', productMark: '牙冠修复体', packQuantity: 1, productList: [{ productName: '牙冠修复体', specName: '标准', materialName: '光敏树脂', quantity: 1 }] },
  { id: 7, productionNo: '20260509000001-1', orderCode: '20260509000001', packageCode: '20260509000001-PKG-1', packageSeq: 1, patientName: '陈刚', hospitalName: '南京鼓楼医院', isUrgent: 1, status: 3070, centerName: '生产中心B', producerName: '张师傅', expectedDeliveryDate: '2026-05-15', actualStartTime: '2026-05-09 08:00:00', createTime: '2026-05-09 07:00:00', orderTypeName: '医疗器械', businessType: '11.1', businessTypeName: '业务', productMark: '膝关节置换导板', packQuantity: 1, productList: [{ productName: '膝关节置换导板', specName: 'M号', materialName: '光敏树脂', quantity: 1 }] },
]

const loading = ref(false)
const tableData = ref<ProductionOrderVO[]>([])
const pageInfo = reactive({ currentPage: 1, pageSize: 20, totalCount: 0 })
const activeStatus = ref<number | ''>('')

const countData = computed(() => ({
  all: MOCK_LIST.length,
  designFinished: MOCK_LIST.filter(d => d.status === 3010).length,
  pendingPrint: MOCK_LIST.filter(d => d.status === 3020).length,
  printing: MOCK_LIST.filter(d => d.status === 3030).length,
  printFinished: MOCK_LIST.filter(d => d.status === 3040).length,
  postProcessing: MOCK_LIST.filter(d => d.status === 3050).length,
  packing: MOCK_LIST.filter(d => d.status === 3060).length,
  finished: MOCK_LIST.filter(d => d.status === 3070).length,
}))

const STATUS_NAME: Record<number, string> = {
  3010: '设计完成', 3020: '待打印', 3030: '打印中',
  3040: '打印完成', 3050: '后处理', 3060: '打包', 3070: '入库',
}
const STATUS_TAG: Record<number, string> = {
  3010: 'info', 3020: 'warning', 3030: 'primary',
  3040: 'success', 3050: 'warning', 3060: 'primary', 3070: 'success',
}
const statusName = (s: number) => STATUS_NAME[s] || '未知'
const statusTagType = (s: number) => (STATUS_TAG[s] || 'info') as any

const statusTabs = computed(() => [
  { label: '全部', value: '' as const, count: countData.value.all },
  { label: '设计完成', value: 3010, count: countData.value.designFinished },
  { label: '待打印', value: 3020, count: countData.value.pendingPrint },
  { label: '打印中', value: 3030, count: countData.value.printing },
  { label: '打印完成', value: 3040, count: countData.value.printFinished },
  { label: '后处理', value: 3050, count: countData.value.postProcessing },
  { label: '打包', value: 3060, count: countData.value.packing },
  // { label: '入库', value: 3070, count: countData.value.finished },
])

const stats = computed(() => [
  { label: '全部工单', value: countData.value.all, icon: 'List' as any, color: '#1e3a5f' },
  { label: '设计完成', value: countData.value.designFinished, icon: 'Clock' as any, color: '#64748b' },
  { label: '待打印', value: countData.value.pendingPrint, icon: 'Clock' as any, color: '#d97706' },
  { label: '打印中', value: countData.value.printing, icon: 'Guide' as any, color: '#0d9488' },
])

const listQuery = reactive({
  productionNo: '', orderCode: '', patientName: '',
  status: '' as number | '',
  isUrgent: '' as number | '',
  createTimeStart: '', createTimeEnd: '',
})

const filterInputs = computed(() => [
  { modelKey: 'productionNo', placeholder: '搜索生产批号...' },
  { modelKey: 'orderCode', placeholder: '搜索订单编号...' },
  { modelKey: 'patientName', placeholder: '搜索患者姓名...' },
])
const filterSelects = computed(() => [
  { modelKey: 'isUrgent', placeholder: '是否加急', options: [
    { label: '全部', value: '' },
    { label: '加急', value: 1 },
    { label: '普通', value: 0 },
  ]},
])
const filterDateRanges = computed(() => [
  { modelKey: 'createTime', startPlaceholder: '创建开始', endPlaceholder: '创建结束', valueFormat: 'YYYY-MM-DD' },
])

const fetchList = () => {
  let data = [...MOCK_LIST]
  if (listQuery.productionNo) data = data.filter(d => d.productionNo.includes(listQuery.productionNo))
  if (listQuery.orderCode) data = data.filter(d => d.orderCode.includes(listQuery.orderCode))
  if (listQuery.patientName) data = data.filter(d => d.patientName.includes(listQuery.patientName))
  if (listQuery.status !== '') data = data.filter(d => d.status === listQuery.status)
  if (listQuery.isUrgent !== '') data = data.filter(d => d.isUrgent === listQuery.isUrgent)
  data.sort((a, b) => (a.isUrgent !== b.isUrgent ? (a.isUrgent ? -1 : 1) : b.createTime.localeCompare(a.createTime)))
  pageInfo.totalCount = data.length
  const start = (pageInfo.currentPage - 1) * pageInfo.pageSize
  tableData.value = data.slice(start, start + pageInfo.pageSize)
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
  ;(listQuery as any)[key] = value
  pageInfo.currentPage = 1
  fetchList()
}

const handleFilterReset = () => {
  Object.assign(listQuery, { productionNo: '', orderCode: '', patientName: '', status: '', isUrgent: '', createTimeStart: '', createTimeEnd: '' })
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

const handleCommand = (cmd: string, row: ProductionOrderVO) => {
  if (cmd === 'preview') {
    detailId.value = row.id
    detailDrawerVisible.value = true
  } else if (cmd === 'config') {
    deviceConfigId.value = row.id
    deviceConfigVisible.value = true
  } else if (cmd === 'flowcard') {
    flowCardId.value = row.id
    flowCardVisible.value = true
  } else if (cmd === 'warehousing') {
    handleWarehousing(row)
  }
}

const handleWarehousing = (row: ProductionOrderVO) => {
  const target = MOCK_LIST.find(d => d.id === row.id)
  if (target) target.status = 3070
  fetchList()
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
