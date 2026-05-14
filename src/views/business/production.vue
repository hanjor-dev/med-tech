<template>
  <list-template ref="listTemplateRef" page-class="production" hero-eyebrow="Production" hero-title="生产设备管理"
    hero-desc="管理生产设备、配置工序模式、设置设备功能参数，支持固化3D打印机、酒精容器、UV固化机等设备的管理。"
    :stats="stats" :filter-inputs="filterInputs" :filter-selects="filterSelects"
    :filter-date-ranges="filterDateRanges" :show-filter-reset="false" :show-filter-create="true"
    create-btn-text="新增设备" @filter-input-change="onFilterInputChange" @filter-change="onFilterChange"
    @filter-reset="handleFilterReset" @handle-create="handleCreate">

    <!-- 状态流水线（filter-bottom slot） -->
    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button v-for="step in deviceTypeSteps" :key="step.value" class="segment-tabs__btn"
          :class="{ 'is-active': activeDeviceType === step.value }" @click="switchDeviceType(step.value)">
          {{ step.label }}
          <span class="tab-count">{{ step.count }}</span>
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
    <div class="page-body-panel">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">设备列表</div>
          </div>
        </template>
        <div class="roles-list-wrap">
          <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange" ref="tableRef"
            :header-cell-style="{ background: '#f9fafb' }" stripe>
            <el-table-column type="selection" width="42" align="center" />
            <el-table-column type="index" label="序号" width="55" align="center" />

            <!-- 设备编号 -->
            <el-table-column prop="deviceCode" label="设备编号" :width="140" show-overflow-tooltip />

            <!-- 设备名称 -->
            <el-table-column prop="deviceName" label="设备名称" :min-width="150" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="device-name-link" @click="handleView(row)">{{ row.deviceName }}</span>
              </template>
            </el-table-column>

            <!-- 设备类型 -->
            <el-table-column prop="deviceTypeName" label="设备类型" :width="120" align="center">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="getDeviceTypeTagType(row.deviceType)">
                  {{ row.deviceTypeName }}
                </el-tag>
              </template>
            </el-table-column>

            <!-- 关联工序 -->
            <el-table-column prop="processStepName" label="关联工序" :width="140" align="center">
              <template #default="{ row }">
                <span v-if="row.processStepName">{{ row.processStepName }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 设备型号 -->
            <el-table-column prop="deviceModel" label="设备型号" :width="120" show-overflow-tooltip>
              <template #default="{ row }">
                <span v-if="row.deviceModel">{{ row.deviceModel }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 制造商 -->
            <el-table-column prop="manufacturer" label="制造商" :width="120" show-overflow-tooltip>
              <template #default="{ row }">
                <span v-if="row.manufacturer">{{ row.manufacturer }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 设备状态 -->
            <el-table-column prop="statusName" label="状态" :width="100" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="getDeviceStatusTagType(row.status)" effect="light">
                  <span class="status-dot" :class="`status-dot--device-${row.status}`"></span>
                  {{ row.statusName }}
                </el-tag>
              </template>
            </el-table-column>

            <!-- 位置 -->
            <el-table-column prop="location" label="位置" :min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                <span v-if="row.location">{{ row.location }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 最后心跳 -->
            <el-table-column prop="lastHeartbeat" label="最后心跳" :width="160" align="center">
              <template #default="{ row }">
                <span v-if="row.lastHeartbeat">{{ formatDateTime(row.lastHeartbeat) }}</span>
                <span v-else class="text-gray">-</span>
              </template>
            </el-table-column>

            <!-- 操作 -->
            <el-table-column label="操作" :width="180" align="center" fixed="right">
              <template #default="{ row }">
                <div class="table-actions">
                  <el-button link type="primary" size="small" @click="handleView(row)">
                    查看
                  </el-button>
                  <el-button link type="primary" size="small" @click="handleEdit(row)">
                    编辑
                  </el-button>
                  <el-button link type="danger" size="small" @click="handleDelete(row)">
                    删除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrap">
          <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]" :total="pagination.total" layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <DialogModal v-model="dialogVisible" :title="dialogTitle" width="700px"
      @modal-confirm="handleSubmit" @modal-close="dialogVisible = false" :loading="submitLoading">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备编号" prop="deviceCode">
              <el-input v-model="formData.deviceCode" placeholder="请输入设备编号" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称" prop="deviceName">
              <el-input v-model="formData.deviceName" placeholder="请输入设备名称" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备类型" prop="deviceType">
              <el-select v-model="formData.deviceType" placeholder="请选择设备类型" @change="handleDeviceTypeChange">
                <el-option v-for="item in deviceTypeOptions" :key="item.value" :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联工序" prop="processStep">
              <el-select v-model="formData.processStep" placeholder="请选择关联工序">
                <el-option v-for="item in processStepOptions" :key="item.value" :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备型号">
              <el-input v-model="formData.deviceModel" placeholder="请输入设备型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制造商">
              <el-input v-model="formData.manufacturer" placeholder="请输入制造商" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择设备状态">
                <el-option v-for="item in deviceStatusOptions" :key="item.value" :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备位置">
              <el-input v-model="formData.location" placeholder="请输入设备位置" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="IP地址">
              <el-input v-model="formData.ipAddress" placeholder="请输入IP地址" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 功能配置（根据设备类型显示不同配置） -->
        <el-divider content-position="left">功能配置</el-divider>

        <!-- 固化3D打印机配置 -->
        <template v-if="formData.deviceType === 'PRINTER'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="层厚">
                <el-select v-model="formData.capability.layerThickness" placeholder="请选择层厚">
                  <el-option label="50μm" value="50" />
                  <el-option label="100μm" value="100" />
                  <el-option label="200μm" value="200" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="激光器功率">
                <el-input v-model="formData.capability.laserPower" placeholder="请输入激光器功率(W)" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 酒精容器配置 -->
        <template v-else-if="formData.deviceType === 'WASHER'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="浸泡模式">
                <el-select v-model="formData.capability.soakMode" placeholder="请选择浸泡模式">
                  <el-option v-for="item in soakModeOptions" :key="item.value" :label="item.label"
                    :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="清洗时间">
                <el-input v-model="formData.capability.washTime" placeholder="请输入清洗时间(分钟)" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- UV固化机配置 -->
        <template v-else-if="formData.deviceType === 'CURING'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="固化模式">
                <el-select v-model="formData.capability.curingMode" placeholder="请选择固化模式">
                  <el-option v-for="item in curingModeOptions" :key="item.value" :label="item.label"
                    :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="固化时间">
                <el-input v-model="formData.capability.curingTime" placeholder="请输入固化时间(秒)" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 超声波清洗机配置 -->
        <template v-else-if="formData.deviceType === 'ULTRASONIC'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="清洗模式">
                <el-select v-model="formData.capability.cleanMode" placeholder="请选择清洗模式">
                  <el-option v-for="item in cleanModeOptions" :key="item.value" :label="item.label"
                    :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="清洗时间">
                <el-input v-model="formData.capability.washTime" placeholder="请输入清洗时间(分钟)" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 封口机配置 -->
        <template v-else-if="formData.deviceType === 'PACK'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="热材温度">
                <el-input v-model="formData.capability.sealTemp" placeholder="请输入热材温度(℃)" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="封口时间">
                <el-input v-model="formData.capability.sealTime" placeholder="请输入封口时间(秒)" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 干燥工序配置 -->
        <template v-else-if="formData.deviceType === 'DRY'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="干燥温度">
                <el-input v-model="formData.capability.dryTemp" placeholder="请输入干燥温度(℃)" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="干燥时间">
                <el-input v-model="formData.capability.dryTime" placeholder="请输入干燥时间(分钟)" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
    </DialogModal>

    <!-- 详情弹窗 -->
    <DialogModal v-model="detailVisible" title="设备详情" width="700px" :is-show-confirm-btn="false" :is-show-cancel-btn="false">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="设备编号">{{ detailData.deviceCode }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailData.deviceName }}</el-descriptions-item>
        <el-descriptions-item label="设备类型">
          <el-tag size="small" :type="getDeviceTypeTagType(detailData.deviceType)">
            {{ detailData.deviceTypeName }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="关联工序">{{ detailData.processStepName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备型号">{{ detailData.deviceModel || '-' }}</el-descriptions-item>
        <el-descriptions-item label="制造商">{{ detailData.manufacturer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备状态">
          <el-tag size="small" :type="getDeviceStatusTagType(detailData.status)">
            {{ detailData.statusName }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="设备位置">{{ detailData.location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ detailData.ipAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="最后心跳">
          {{ detailData.lastHeartbeat ? formatDateTime(detailData.lastHeartbeat) : '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 功能配置 -->
      <el-divider content-position="left">功能配置</el-divider>
      <div v-if="Object.keys(detailData.capability || {}).length > 0">
        <el-descriptions :column="2" border>
          <template v-for="(value, key) in detailData.capability" :key="key">
            <el-descriptions-item :label="getCapabilityLabel(String(key))">
              {{ value }}{{ getCapabilityUnit(String(key)) }}
            </el-descriptions-item>
          </template>
        </el-descriptions>
      </div>
      <div v-else class="text-gray text-center">暂无功能配置</div>

      <el-divider content-position="left">备注</el-divider>
      <div>{{ detailData.remark || '暂无备注' }}</div>
    </DialogModal>
  </list-template>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Download } from "@element-plus/icons-vue";
import type { FormInstance, FormRules } from "element-plus";
import { formatDateTime } from "@/utils/format";
import DialogModal from "@/components/dialogModal.vue";
import {
  getDeviceTypeTagType,
  getDeviceStatusTagType,
  getDeviceTypeName,
  getProcessStepName,
  MOCK_DEVICE_LIST,
  type DeviceItem,
} from "./production-device";

const listTemplateRef = ref();
const tableRef = ref();
const loading = ref(false);
const submitLoading = ref(false);
const tableData = ref<DeviceItem[]>([]);
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
});

// 统计数据
const stats = computed(() => [
  { label: "设备总数", value: MOCK_DEVICE_LIST.length, icon: "icon-device", color: "#409EFF" },
  { label: "空闲设备", value: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.status === "1").length, icon: "icon-idle", color: "#67C23A" },
  { label: "使用中", value: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.status === "2").length, icon: "icon-using", color: "#E6A23C" },
  { label: "维护中", value: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.status === "3").length, icon: "icon-maintenance", color: "#909399" },
]);

// 设备类型筛选
const deviceTypeSteps = computed(() => [
  { label: "全部", value: "", count: MOCK_DEVICE_LIST.length },
  { label: "固化3D打印机", value: "PRINTER", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "PRINTER").length },
  { label: "酒精容器", value: "WASHER", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "WASHER").length },
  { label: "UV固化机", value: "CURING", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "CURING").length },
  { label: "超生清洗机", value: "ULTRASONIC", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "ULTRASONIC").length },
  { label: "空气压缩机", value: "DRY", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "DRY").length },
  { label: "封口机", value: "PACK", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "PACK").length },
  { label: "其他设备", value: "OTHER", count: MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === "OTHER").length },
]);
const activeDeviceType = ref("");

// 筛选条件
const filterInputs = ref([
  { label: "设备编号/名称", field: "keyword", placeholder: "请输入设备编号或名称", value: "" },
]);

const filterSelects = ref([
  {
    label: "设备状态",
    field: "status",
    options: [
      { label: "全部", value: "" },
      { label: "离线", value: "0" },
      { label: "空闲", value: "1" },
      { label: "使用中", value: "2" },
      { label: "维护中", value: "3" },
      { label: "故障", value: "4" },
    ],
    value: "",
  },
]);

const filterDateRanges = ref([]);

// 设备类型选项
const deviceTypeOptions = [
  { label: "固化3D打印机", value: "PRINTER" },
  { label: "酒精容器", value: "WASHER" },
  { label: "UV固化机", value: "CURING" },
  { label: "超生清洗机", value: "ULTRASONIC" },
  { label: "空气压缩机(干燥)", value: "DRY" },
  { label: "封口机(包装)", value: "PACK" },
  { label: "其他设备", value: "OTHER" },
];

// 工序选项
const processStepOptions = [
  { label: "设计工序", value: "DESIGN" },
  { label: "3D打印机成型工序", value: "PRINT" },
  { label: "酒精清洗含打磨工序", value: "WASH" },
  { label: "UV固化工序", value: "CURING" },
  { label: "超生清洗工序", value: "ULTRASONIC" },
  { label: "干燥工序", value: "DRY" },
  { label: "包装工序", value: "PACK" },
];

// 设备状态选项
const deviceStatusOptions = [
  { label: "离线", value: "0" },
  { label: "空闲", value: "1" },
  { label: "使用中", value: "2" },
  { label: "维护中", value: "3" },
  { label: "故障", value: "4" },
];

// 浸泡模式选项
const soakModeOptions = [
  { label: "标准浸泡", value: "standard" },
  { label: "强力浸泡", value: "strong" },
  { label: "轻柔浸泡", value: "gentle" },
];

// 固化模式选项
const curingModeOptions = [
  { label: "标准固化", value: "standard" },
  { label: "深度固化", value: "deep" },
  { label: "快速固化", value: "fast" },
];

// 清洗模式选项
const cleanModeOptions = [
  { label: "标准清洗", value: "standard" },
  { label: "强力清洗", value: "strong" },
  { label: "精细清洗", value: "fine" },
];

// 弹窗相关
const dialogVisible = ref(false);
const dialogTitle = ref("新增设备");
const isEdit = ref(false);
const detailVisible = ref(false);
const detailData = ref<any>({});

// 表单数据
const formData = reactive<any>({
  deviceCode: "",
  deviceName: "",
  deviceType: "",
  processStep: "",
  deviceModel: "",
  manufacturer: "",
  status: "1",
  location: "",
  ipAddress: "",
  capability: {},
  remark: "",
});

const formRef = ref<FormInstance>();

const formRules: FormRules = {
  deviceCode: [{ required: true, message: "请输入设备编号", trigger: "blur" }],
  deviceName: [{ required: true, message: "请输入设备名称", trigger: "blur" }],
  deviceType: [{ required: true, message: "请选择设备类型", trigger: "change" }],
  status: [{ required: true, message: "请选择设备状态", trigger: "change" }],
};

// 方法
const switchDeviceType = (type: string) => {
  activeDeviceType.value = type;
  loadData();
};

const onFilterInputChange = (field: string, value: string) => {
  console.log("filter input change", field, value);
  loadData();
};

const onFilterChange = () => {
  loadData();
};

const handleFilterReset = () => {
  filterSelects.value.forEach((item) => {
    item.value = "";
  });
  filterInputs.value.forEach((item) => {
    item.value = "";
  });
  activeDeviceType.value = "";
  loadData();
};

const handleSelectionChange = (selection: any[]) => {
  console.log("selection change", selection);
};

const handleSizeChange = (val: number) => {
  pagination.pageSize = val;
  loadData();
};

const handleCurrentChange = (val: number) => {
  pagination.currentPage = val;
  loadData();
};

const handleCreate = () => {
  dialogTitle.value = "新增设备";
  isEdit.value = false;
  resetForm();
  dialogVisible.value = true;
};

const handleView = (row: any) => {
  detailData.value = { ...row };
  detailVisible.value = true;
};

const handleEdit = (row: any) => {
  dialogTitle.value = "编辑设备";
  isEdit.value = true;
  Object.assign(formData, row);
  dialogVisible.value = true;
};

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除设备「${row.deviceName}」吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    ElMessage.success("删除成功");
    loadData();
  } catch {
    // 取消
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true;
      try {
        // TODO: 调用API保存
        console.log("submit formData", formData);
        ElMessage.success(isEdit.value ? "编辑成功" : "新增成功");
        dialogVisible.value = false;
        loadData();
      } finally {
        submitLoading.value = false;
      }
    }
  });
};

const handleExport = () => {
  ElMessage.info("导出功能开发中");
};

const resetForm = () => {
  Object.assign(formData, {
    deviceCode: "",
    deviceName: "",
    deviceType: "",
    processStep: "",
    deviceModel: "",
    manufacturer: "",
    status: "1",
    location: "",
    ipAddress: "",
    capability: {},
    remark: "",
  });
};

const handleDeviceTypeChange = (val: string) => {
  // 根据设备类型自动关联工序
  const typeToStepMap: Record<string, string> = {
    PRINTER: "PRINT",
    WASHER: "WASH",
    CURING: "CURING",
    ULTRASONIC: "ULTRASONIC",
    DRY: "DRY",
    PACK: "PACK",
  };
  if (typeToStepMap[val]) {
    formData.processStep = typeToStepMap[val];
  }
};

// 获取功能配置标签
const getCapabilityLabel = (key: string): string => {
  const labelMap: Record<string, string> = {
    layerThickness: "层厚",
    laserPower: "激光器功率",
    soakMode: "浸泡模式",
    washTime: "清洗时间",
    curingMode: "固化模式",
    curingTime: "固化时间",
    cleanMode: "清洗模式",
    sealTemp: "热材温度",
    sealTime: "封口时间",
    dryTemp: "干燥温度",
    dryTime: "干燥时间",
  };
  return labelMap[key] || key;
};

const getCapabilityUnit = (key: string): string => {
  const unitMap: Record<string, string> = {
    layerThickness: "μm",
    laserPower: "W",
    washTime: "分钟",
    curingTime: "秒",
    sealTemp: "℃",
    sealTime: "秒",
    dryTemp: "℃",
    dryTime: "分钟",
  };
  return unitMap[key] || "";
};

// 加载数据
const loadData = async () => {
  loading.value = true;
  try {
    // TODO: 调用API获取设备列表
    // 模拟数据 - 使用production-device.ts中的完整模拟数据
    tableData.value = MOCK_DEVICE_LIST;
    pagination.total = MOCK_DEVICE_LIST.length;
  } finally {
    loading.value = false;
  }
};

// 初始化
onMounted(() => {
  loadData();
});
</script>

<style scoped lang="scss">
.production {
  .segment-tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;

    .segment-tabs__btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1px solid var(--el-border-color);
      border-radius: 4px;
      background: var(--el-bg-color);
      cursor: pointer;
      font-size: 13px;
      transition: all 0.2s;

      &:hover {
        border-color: var(--el-color-primary);
        color: var(--el-color-primary);
      }

      &.is-active {
        border-color: var(--el-color-primary);
        background: var(--el-color-primary-light-9);
        color: var(--el-color-primary);
      }

      .tab-count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 18px;
        padding: 0 6px;
        border-radius: 9px;
        background: var(--el-fill-color);
        font-size: 12px;
      }
    }
  }

  .device-name-link {
    color: var(--el-color-primary);
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  .table-actions {
    display: flex;
    gap: 8px;
    justify-content: center;
  }

  .text-gray {
    color: var(--el-text-color-placeholder);
  }

  .text-center {
    text-align: center;
  }

  .status-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    margin-right: 4px;

    &--device-0 {
      background: var(--el-text-color-placeholder);
    }

    &--device-1 {
      background: var(--el-color-success);
    }

    &--device-2 {
      background: var(--el-color-warning);
    }

    &--device-3 {
      background: var(--el-color-info);
    }

    &--device-4 {
      background: var(--el-color-danger);
    }
  }
}
</style>
