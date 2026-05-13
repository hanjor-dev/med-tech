<template>
  <list-template
    page-class="production"
    hero-eyebrow="Production"
    hero-title="生产设备管理"
    hero-desc="管理生产设备、配置工序模式、设置设备功能参数，支持固化3D打印机、酒精容器、UV固化机等设备的管理。"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索设备编号或名称..."
    :filter-selects="filterSelects"
    filter-create-label="新增设备"
    @filter-search="onSearch"
    @filter-reset="handleReset"
    @filter-change="onFilterChange"
  >

    <!-- 筛选栏右侧操作 -->
    <template #filter-extra-actions>
      <div class="filter-actions">
        <el-button class="filter-btn" @click="handleExport">
          <el-icon><Download /></el-icon>
          导出记录
        </el-button>
      </div>
    </template>

    <!-- Table Panel -->
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">设备列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            :data="paginatedDevices"
            highlight-current-row
            @current-change="handleCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <!-- 设备信息列 -->
            <el-table-column label="设备信息" min-width="220">
              <template #default="{ row }">
                <div class="device-info-cell">
                  <div class="device-avatar" :style="{ background: getAvatarBg(row.deviceName) }">
                    {{ getAvatarText(row.deviceName) }}
                  </div>
                  <div class="device-detail">
                    <div class="device-name-text" @click="handleView(row)">{{ row.deviceName }}</div>
                    <div class="device-code-text">
                      <span class="device-code-tag">{{ row.deviceCode }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 设备类型 -->
            <el-table-column label="设备类型" width="120" align="center">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="getDeviceTypeTagType(row.deviceType)">
                  {{ row.deviceTypeName }}
                </el-tag>
              </template>
            </el-table-column>

            <!-- 关联工序 -->
            <el-table-column label="关联工序" width="150" align="center">
              <template #default="{ row }">
                <span v-if="row.processStepName" class="process-step-text">{{ row.processStepName }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 设备型号 -->
            <el-table-column label="设备型号" width="120" show-overflow-tooltip>
              <template #default="{ row }">
                <span v-if="row.deviceModel" class="model-text">{{ row.deviceModel }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 设备状态 -->
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <span class="status-badge" :class="getDeviceStatusBadgeClass(row.status)">
                  <span class="status-dot" :class="`status-dot--${row.status}`" />
                  {{ row.statusName }}
                </span>
              </template>
            </el-table-column>

            <!-- 最后心跳 -->
            <el-table-column label="最后心跳" width="150" align="center">
              <template #default="{ row }">
                <span v-if="row.lastHeartbeat" class="heartbeat-text">{{ formatDateTime(row.lastHeartbeat) }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 操作 -->
            <el-table-column label="操作" width="60" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="(cmd: any) => emitDropdownCommand(cmd, row)">
                  <span class="action-trigger">
                    <el-button text :icon="MoreFilled" />
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="view">
                        <el-icon><View /></el-icon>查看详情
                      </el-dropdown-item>
                      <el-dropdown-item command="edit">
                        <el-icon><Edit /></el-icon>编辑设备
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <span style="color: #e11d48">
                          <el-icon><Delete /></el-icon>删除设备
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <page-box
          :currentPage="pageInfo.currentPage"
          :pageSize="pageInfo.pageSize"
          :totalCount="pageInfo.totalCount"
          @current-change="currentChange"
        />
      </el-card>
    </div>

    <!-- Detail Panel -->
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedDevice }">
        <!-- 空状态 -->
        <div v-if="!selectedDevice" class="detail-empty">
          <el-empty description="请从左侧选择一个设备" :image-size="80" />
        </div>

        <!-- 已选设备详情 -->
        <el-card v-if="selectedDevice" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">设备详情</div>
            </div>
          </template>

          <div class="device-detail-wrap">
            <div class="detail-header">
              <div class="detail-device-avatar" :style="{ background: getAvatarBg(selectedDevice.deviceName) }">
                {{ getAvatarText(selectedDevice.deviceName) }}
              </div>
              <div class="detail-device-info">
                <div class="detail-device-name">{{ selectedDevice.deviceName }}</div>
                <el-tag size="small" effect="plain" :type="getDeviceTypeTagType(selectedDevice.deviceType)" style="margin-top: 4px;">
                  {{ selectedDevice.deviceTypeName }}
                </el-tag>
              </div>
              <span class="status-badge" :class="getDeviceStatusBadgeClass(selectedDevice.status)">
                <span class="status-dot" :class="`status-dot--${selectedDevice.status}`" />
                {{ selectedDevice.statusName }}
              </span>
            </div>

            <div class="device-code-tag" style="margin: 8px 0 14px;">
              {{ selectedDevice.deviceCode }}
            </div>

            <div class="detail-stats-grid">
              <div class="detail-stat-item">
                <p class="detail-stat-label">设备型号</p>
                <p class="detail-stat-value">{{ selectedDevice.deviceModel || '-' }}</p>
              </div>
              <div class="detail-stat-item">
                <p class="detail-stat-label">制造商</p>
                <p class="detail-stat-value">{{ selectedDevice.manufacturer || '-' }}</p>
              </div>
              <div class="detail-stat-item">
                <p class="detail-stat-label">设备位置</p>
                <p class="detail-stat-value">{{ selectedDevice.location || '-' }}</p>
              </div>
              <div class="detail-stat-item">
                <p class="detail-stat-label">IP地址</p>
                <p class="detail-stat-value mono-text">{{ selectedDevice.ipAddress || '-' }}</p>
              </div>
              <div class="detail-stat-item">
                <p class="detail-stat-label">关联工序</p>
                <p class="detail-stat-value">{{ selectedDevice.processStepName || '-' }}</p>
              </div>
              <div class="detail-stat-item">
                <p class="detail-stat-label">最后心跳</p>
                <p class="detail-stat-value mono-text">{{ selectedDevice.lastHeartbeat ? formatDateTime(selectedDevice.lastHeartbeat) : '-' }}</p>
              </div>
            </div>

            <!-- 备注 -->
            <div class="detail-section" v-if="selectedDevice.remark">
              <div class="detail-section-title">备注说明</div>
              <p class="detail-remark">{{ selectedDevice.remark }}</p>
            </div>

            <div class="detail-section">
              <div class="detail-section-title">时间记录</div>
              <div class="detail-time-row">
                <div class="detail-time-item">
                  <span class="detail-label">创建时间</span>
                  <span class="detail-value mono-text">{{ formatDate(selectedDevice.createTime) }}</span>
                </div>
              </div>
            </div>

            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedDevice)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleView(selectedDevice)">
                <el-icon><View /></el-icon>查看详情
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </list-template>

  <!-- 新增/编辑设备弹窗 -->
  <dialog-modal
    v-model="deviceDialogVisible"
    :title="editingDevice ? '编辑设备' : '新增设备'"
    :subtitle="editingDevice ? '修改设备基本信息与功能配置' : '配置新设备基本信息与功能参数'"
    width="700px"
    @modal-close="deviceDialogVisible = false"
    @modal-confirm="handleSaveDevice"
  >
    <div class="dialog-shell">
      <el-form :model="deviceForm" label-position="top" :rules="deviceRules" ref="deviceFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备编号" prop="deviceCode">
              <el-input v-model="deviceForm.deviceCode" placeholder="请输入设备编号" :disabled="!!editingDevice" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称" prop="deviceName">
              <el-input v-model="deviceForm.deviceName" placeholder="请输入设备名称" maxlength="64" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备类型" prop="deviceType">
              <el-select v-model="deviceForm.deviceType" placeholder="请选择设备类型" style="width: 100%" @change="handleDeviceTypeChange">
                <el-option v-for="item in deviceTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联工序" prop="processStep">
              <el-select v-model="deviceForm.processStep" placeholder="请选择关联工序" style="width: 100%">
                <el-option v-for="item in processStepOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备型号">
              <el-input v-model="deviceForm.deviceModel" placeholder="请输入设备型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制造商">
              <el-input v-model="deviceForm.manufacturer" placeholder="请输入制造商" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备状态" prop="status">
              <el-select v-model="deviceForm.status" placeholder="请选择设备状态" style="width: 100%">
                <el-option v-for="item in deviceStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备位置">
              <el-input v-model="deviceForm.location" placeholder="请输入设备位置" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="IP地址">
              <el-input v-model="deviceForm.ipAddress" placeholder="请输入IP地址" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="deviceForm.remark" type="textarea" :rows="2" maxlength="512" show-word-limit placeholder="请输入备注（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- 设备详情弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    title="设备详情"
    :subtitle="viewingDevice?.deviceName || ''"
    width="720px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="device-detail-shell" v-if="viewingDevice">
      <!-- 基本信息 -->
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">设备编号</span>
            <span class="detail-value mono">{{ viewingDevice.deviceCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备名称</span>
            <span class="detail-value">{{ viewingDevice.deviceName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备类型</span>
            <el-tag size="small" effect="plain" :type="getDeviceTypeTagType(viewingDevice.deviceType)">
              {{ viewingDevice.deviceTypeName }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">关联工序</span>
            <span class="detail-value">{{ viewingDevice.processStepName || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备型号</span>
            <span class="detail-value">{{ viewingDevice.deviceModel || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">制造商</span>
            <span class="detail-value">{{ viewingDevice.manufacturer || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备状态</span>
            <span class="status-badge" :class="getDeviceStatusBadgeClass(viewingDevice.status)">
              <span class="status-dot" :class="`status-dot--${viewingDevice.status}`" />
              {{ viewingDevice.statusName }}
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备位置</span>
            <span class="detail-value">{{ viewingDevice.location || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">IP地址</span>
            <span class="detail-value mono">{{ viewingDevice.ipAddress || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">最后心跳</span>
            <span class="detail-value mono">{{ viewingDevice.lastHeartbeat ? formatDateTime(viewingDevice.lastHeartbeat) : '-' }}</span>
          </div>
        </div>
      </div>

      <!-- 备注 -->
      <div class="detail-section" v-if="viewingDevice.remark">
        <div class="detail-section-title">备注说明</div>
        <p class="detail-remark-text">{{ viewingDevice.remark }}</p>
      </div>

      <!-- 时间记录 -->
      <div class="detail-section">
        <div class="detail-section-title">时间记录</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ formatDate(viewingDevice.createTime) }}</span>
          </div>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Edit,
  Delete,
  View,
  Download,
  MoreFilled,
  OfficeBuilding,
  CircleCheck,
  WarnTriangleFilled,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import { formatDateTime } from '@/utils/format'
import {
  getDeviceTypeTagType,
  MOCK_DEVICE_LIST,
  type DeviceItem,
} from './production-device'

// ========== 状态 ==========
const loading = ref(false)
const searchText = ref('')
const filterStatus = ref<string | undefined>()
const selectedDevice = ref<DeviceItem | null>(null)
const viewingDevice = ref<DeviceItem | null>(null)
const editingDevice = ref<DeviceItem | null>(null)


const deviceDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const deviceFormRef = ref<FormInstance>()

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

// ========== 设备列表数据 ==========
const allDevices = ref<DeviceItem[]>([])

// ========== 统计数据 ==========
const stats = computed(() => [
  { label: '设备总数', value: allDevices.value.length.toString(), icon: OfficeBuilding },
  { label: '空闲设备', value: allDevices.value.filter(d => d.status === '1').length.toString(), icon: CircleCheck },
  { label: '使用中', value: allDevices.value.filter(d => d.status === '2').length.toString(), icon: OfficeBuilding },
  { label: '维护/故障', value: allDevices.value.filter(d => d.status === '3' || d.status === '4').length.toString(), icon: WarnTriangleFilled },
])

// ========== 筛选项配置 ==========
const filterSelects = [
  {
    modelKey: 'status',
    placeholder: '设备状态',
    options: [
      { label: '全部', value: '' },
      { label: '离线', value: '0' },
      { label: '空闲', value: '1' },
      { label: '使用中', value: '2' },
      { label: '维护中', value: '3' },
      { label: '故障', value: '4' },
    ],
  },
]

const onFilterChange = (key: string, value: any) => {
  if (key === 'status') filterStatus.value = value
}

// ========== 下拉选项 ==========
const deviceTypeOptions = [
  { label: '固化3D打印机', value: 'PRINTER' },
  { label: '酒精容器', value: 'WASHER' },
  { label: 'UV固化机', value: 'CURING' },
  { label: '超生清洗机', value: 'ULTRASONIC' },
  { label: '空气压缩机(干燥)', value: 'DRY' },
  { label: '封口机(包装)', value: 'PACK' },
  { label: '其他设备', value: 'OTHER' },
]

const processStepOptions = [
  { label: '设计工序', value: 'DESIGN' },
  { label: '3D打印机成型工序', value: 'PRINT' },
  { label: '酒精清洗含打磨工序', value: 'WASH' },
  { label: 'UV固化工序', value: 'CURING' },
  { label: '超生清洗工序', value: 'ULTRASONIC' },
  { label: '干燥工序', value: 'DRY' },
  { label: '包装工序', value: 'PACK' },
]

const deviceStatusOptions = [
  { label: '离线', value: '0' },
  { label: '空闲', value: '1' },
  { label: '使用中', value: '2' },
  { label: '维护中', value: '3' },
  { label: '故障', value: '4' },
]

// ========== 设备表单 ==========
const deviceForm = ref({
  deviceCode: '',
  deviceName: '',
  deviceType: '',
  processStep: '',
  deviceModel: '',
  manufacturer: '',
  status: '1',
  location: '',
  ipAddress: '',
  capability: {} as Record<string, string>,
  remark: '',
})

// ========== 计算属性：过滤 + 分页 ==========
const filteredDevices = computed(() => {
  return allDevices.value.filter(d => {
    const matchKeyword = !searchText.value ||
      d.deviceName.includes(searchText.value) ||
      d.deviceCode.includes(searchText.value)
    const matchStatus = !filterStatus.value || d.status === filterStatus.value
    return matchKeyword && matchStatus
  })
})

const paginatedDevices = computed(() => {
  const start = ((pageInfo.currentPage ?? 1) - 1) * (pageInfo.pageSize ?? 10)
  return filteredDevices.value.slice(start, start + (pageInfo.pageSize ?? 10))
})

// ========== 工具函数 ==========
const formatDate = (dateStr: string | undefined | null) => {
  if (!dateStr) return '--'
  return dateStr.slice(0, 10)
}

const getAvatarBg = (name: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585', '#f08080', '#20b2aa']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getAvatarText = (name: string): string => {
  if (!name) return '?'
  return name.length >= 2 ? name.slice(0, 2) : name[0]
}

const getDeviceStatusBadgeClass = (status: string): string => {
  const map: Record<string, string> = {
    '0': 'status-badge--offline',
    '1': 'status-badge--active',
    '2': 'status-badge--using',
    '3': 'status-badge--maintenance',
    '4': 'status-badge--fault',
  }
  return map[status] || 'status-badge--offline'
}

// ========== 方法 ==========
const loadData = async () => {
  loading.value = true
  try {
    allDevices.value = [...MOCK_DEVICE_LIST]
    pageInfo.totalCount = filteredDevices.value.length
  } finally {
    loading.value = false
  }
}

const onSearch = (val: string) => {
  searchText.value = val
  pageInfo.currentPage = 1
}

const handleReset = () => {
  searchText.value = ''
  filterStatus.value = undefined
  pageInfo.currentPage = 1
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
}

const handleCurrentChange = (row: DeviceItem | null) => {
  if (!row) {
    selectedDevice.value = null
    return
  }
  selectedDevice.value = row
}

const handleCommand = (cmd: string, row: DeviceItem) => {
  switch (cmd) {
    case 'view':
      handleView(row)
      break
    case 'edit':
      handleEdit(row)
      break
    case 'delete':
      handleDelete(row)
      break
  }
}

const emitDropdownCommand = (cmd: string, row: DeviceItem) => {
  handleCommand(cmd, row)
}

const handleView = async (device: DeviceItem) => {
  viewingDevice.value = device
  detailDialogVisible.value = true
}

const handleEdit = (device: DeviceItem) => {
  editingDevice.value = device
  deviceForm.value = {
    deviceCode: device.deviceCode,
    deviceName: device.deviceName,
    deviceType: device.deviceType,
    processStep: device.processStep,
    deviceModel: device.deviceModel,
    manufacturer: device.manufacturer,
    status: device.status,
    location: device.location,
    ipAddress: device.ipAddress,
    capability: { ...device.capability },
    remark: device.remark,
  }
  deviceDialogVisible.value = true
}

const handleDelete = async (device: DeviceItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除设备「${device.deviceName}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    // TODO: 调用 API 删除
    ElMessage.success('删除成功')
    loadData()
  } catch {
    // user cancel
  }
}

const handleSaveDevice = async () => {
  if (!deviceFormRef.value) return
  await deviceFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // TODO: 调用 API 保存
        console.log('保存设备', deviceForm.value)
        ElMessage.success(editingDevice.value ? '编辑成功' : '新增成功')
        deviceDialogVisible.value = false
        loadData()
      } catch {
        // error handled
      }
    }
  })
}

const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

const handleDeviceTypeChange = (val: string) => {
  const typeToStepMap: Record<string, string> = {
    PRINTER: 'PRINT',
    WASHER: 'WASH',
    CURING: 'CURING',
    ULTRASONIC: 'ULTRASONIC',
    DRY: 'DRY',
    PACK: 'PACK',
  }
  if (typeToStepMap[val]) {
    deviceForm.value.processStep = typeToStepMap[val]
  }
}

// ========== 校验规则 ==========
const deviceRules: FormRules = {
  deviceCode: [{ required: true, message: '请输入设备编号', trigger: 'blur' }],
  deviceName: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  deviceType: [{ required: true, message: '请选择设备类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择设备状态', trigger: 'change' }],
}

// ========== 监听搜索和筛选变化 ==========
watch([searchText, filterStatus], () => {
  pageInfo.currentPage = 1
  pageInfo.totalCount = filteredDevices.value.length
})

watch(() => pageInfo.currentPage, () => {
  // 分页变化时无需额外操作，数据已通过 computed 自动响应
})

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 设备信息列 ──
.device-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .device-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .device-detail {
    min-width: 0;
  }
}

.device-name-text {
  font-size: 13px;
  font-weight: 600;
  color: #2f5bff;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.device-code-tag {
  font-size: 11px;
  color: #909399;
  background: #f4f4f5;
  padding: 1px 6px;
  border-radius: 4px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
}

.process-step-text {
  font-size: 12px;
  color: #606266;
}

.model-text {
  font-size: 12px;
  color: #606266;
}

.heartbeat-text {
  font-size: 12px;
  color: #909399;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
}

.mono-text {
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 12px;
}

.text-gray {
  color: var(--el-text-color-placeholder);
}

// ── 状态徽章 ──
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-badge--offline {
  background: #f4f4f5;
  color: #909399;
  .status-dot--0 { background: #909399; }
}

.status-badge--active {
  background: #e8f8ee;
  color: #67c23a;
  .status-dot--1 { background: #67c23a; }
}

.status-badge--using {
  background: #fdf6ec;
  color: #e6a23c;
  .status-dot--2 { background: #e6a23c; }
}

.status-badge--maintenance {
  background: #f0f9eb;
  color: #67c23a;
  .status-dot--3 { background: #67c23a; }
}

.status-badge--fault {
  background: #fef0f0;
  color: #f56c6c;
  .status-dot--4 { background: #f56c6c; }
}

// ── 右侧详情 ──
.device-detail-wrap {
  padding: 4px 0;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.detail-device-avatar {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.detail-device-info {
  flex: 1;
  min-width: 0;
}

.detail-device-name {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  line-height: 1.3;
}

.device-code-tag {
  font-size: 11px;
  color: #909399;
  background: #f4f4f5;
  padding: 1px 8px;
  border-radius: 4px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  display: inline-block;
}

.detail-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.detail-stat-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.detail-stat-label {
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  letter-spacing: 0.02em;
}

.detail-stat-value {
  font-size: 13px;
  color: #111827;
  font-weight: 500;
}

// ── 详情弹窗 ──
.device-detail-shell {
  padding: 4px 0;
}

.detail-section {
  margin-bottom: 20px;
  &:last-child { margin-bottom: 0; }
}

.detail-section-title {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.detail-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  letter-spacing: 0.02em;
}

.detail-value {
  font-size: 13px;
  color: #111827;
  font-weight: 500;
  &.mono {
    font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
    font-size: 12px;
    color: #6b7280;
  }
}

.capability-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.capability-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #f9fafb;
  padding: 8px 12px;
  border-radius: 8px;
}

.capability-label {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 600;
}

.capability-value {
  font-size: 13px;
  color: #111827;
  font-weight: 600;
}

.detail-remark {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
  background: #f9fafb;
  padding: 10px 12px;
  border-radius: 8px;
}

.detail-remark-text {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
  background: #f9fafb;
  padding: 10px 12px;
  border-radius: 8px;
  margin: 0;
}

.detail-time-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-time-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.detail-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

// ── 弹窗表单分隔线 ──
.form-divider {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 4px 0 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.dialog-shell {
  padding: 4px 10px;
}

// ── 分层面板布局 ──
.panel-flex-2 {
  flex: 2;
  min-width: 0;
}

.panel-flex-1 {
  flex: 1;
  min-width: 0;
}

.ml-10 {
  margin-left: 10px;
}
</style>
