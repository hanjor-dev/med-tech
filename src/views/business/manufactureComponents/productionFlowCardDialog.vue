<template>
  <el-dialog
    v-model="visible"
    title=""
    width="960px"
    destroy-on-close
    class="flow-card-dialog"
    @close="handleFlowCardClose">
    <template #header>
      <div class="dialog-hero">
        <div>
          <div class="dialog-title">流程卡</div>
          <div class="dialog-sub">{{ flowCardData.productionNo || flowCardData.packageCode }}</div>
        </div>
      </div>
    </template>

    <div class="flow-card-body">
      <!-- 基础信息区 -->
      <div class="fc-base-info">
        <div class="fbi-item">
          <span class="fbi-label">数据包编号</span>
          <span class="fbi-value mono">{{ flowCardData.packageCode || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">生产批号</span>
          <span class="fbi-value mono">{{ flowCardData.productionNo || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">包装数量</span>
          <span class="fbi-value">{{ flowCardData.packQuantity }} 件</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">产品标识</span>
          <span class="fbi-value">{{ flowCardData.productMark || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">3D打印开始</span>
          <span class="fbi-value mono">{{ flowCardData.printStartTime || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">3D打印结束</span>
          <span class="fbi-value mono">{{ flowCardData.printFinishTime || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">原材料批号</span>
          <span class="fbi-value mono">{{ flowCardData.materialBatchNo || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">负责人</span>
          <span class="fbi-value">{{ flowCardData.operatorName || '—' }}</span>
        </div>
      </div>

      <!-- 工序流程导航（5步标准流程） -->
      <div class="fc-process-nav">
        <div
          v-for="(step, idx) in PROCESS_STEPS"
          :key="step.processType"
          class="fp-nav-item"
          :class="{
            'is-active': activeStep === step.processType,
            'is-done': isStepDone(step.processType),
            'is-exception': isStepException(step.processType),
            'is-pending': !isStepDone(step.processType) && !isStepException(step.processType) && activeStep !== step.processType
          }"
          @click="activeStep = step.processType">
          <div class="fp-dot">
            <el-icon v-if="isStepException(step.processType)"><CloseBold /></el-icon>
            <el-icon v-else-if="isStepDone(step.processType)"><Check /></el-icon>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <span class="fp-label">{{ step.processName }}</span>
          <span v-if="getStepRemark(step.processType)" class="fp-remark" :class="isStepException(step.processType) ? 'fp-remark--exception' : ''">
            {{ getStepRemark(step.processType) }}
          </span>
        </div>
      </div>

      <!-- 当前工序操作区 -->
      <div class="fc-process-panel" v-if="currentStepConfig">
        <div class="fcp-header">
          <div class="fcp-title">
            <span>{{ getStepDisplayName(activeStep) }}</span>
            <el-tag size="small" :type="getStepStatusTagType(activeStep)" effect="light">
              {{ getStepStatusText(activeStep) }}
            </el-tag>
            <el-tag v-if="getStepRemark(activeStep)" size="small" type="danger" effect="dark">
              {{ getStepRemark(activeStep) }}
            </el-tag>
          </div>
        </div>

        <!-- 待执行(0): 选择设备 + 开始 -->
        <template v-if="currentStepConfig.status === 0">
          <!-- 主设备 -->
          <div class="fcp-row">
            <div class="fcp-field">
              <label>选择{{ getPrimaryDeviceLabel(activeStep) }}</label>
              <el-select
                v-model="currentStepConfig.primaryDeviceId"
                placeholder="选择设备"
                filterable
                clearable
                size="default"
                style="width: 100%"
                @change="onPrimaryDeviceChange">
                <el-option
                  v-for="d in availablePrimaryDevices"
                  :key="d.id"
                  :label="d.deviceName"
                  :value="d.id"
                  :disabled="d.status !== 1">
                  <div class="device-opt">
                    <span class="opt-name">{{ d.deviceName }}</span>
                    <span class="opt-status" :class="`s-${d.status}`">{{ d.statusName }}</span>
                  </div>
                </el-option>
              </el-select>
            </div>
            <!-- ULTRASONIC 有辅助设备 -->
            <div v-if="activeStep === 'ULTRASONIC'" class="fcp-field">
              <label>选择{{ getSecondaryDeviceLabel(activeStep) }}</label>
              <el-select
                v-model="currentStepConfig.secondaryDeviceId"
                placeholder="选择辅助设备"
                filterable
                clearable
                size="default"
                style="width: 100%">
                <el-option
                  v-for="d in availableSecondaryDevices"
                  :key="d.id"
                  :label="d.deviceName"
                  :value="d.id"
                  :disabled="d.status !== 1">
                  <div class="device-opt">
                    <span class="opt-name">{{ d.deviceName }}</span>
                    <span class="opt-status" :class="`s-${d.status}`">{{ d.statusName }}</span>
                  </div>
                </el-option>
              </el-select>
            </div>
          </div>

          <!-- WASH 工序参数 -->
          <div v-if="activeStep === 'WASH' && currentStepConfig.primaryDeviceId" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>浸泡模式</label>
              <el-select v-model="currentStepConfig.processParams.soakMode" placeholder="选择模式" size="default" style="width:100%">
                <el-option label="标准浸泡" value="standard" />
                <el-option label="强力浸泡" value="strong" />
                <el-option label="轻柔浸泡" value="gentle" />
              </el-select>
            </div>
            <div class="fcp-field">
              <label>干燥温度（℃）选填</label>
              <el-input v-model.number="currentStepConfig.processParams.dryTemp" placeholder="如 60" clearable size="default" />
            </div>
            <div class="fcp-field">
              <label>干燥时长（分钟）选填</label>
              <el-input v-model.number="currentStepConfig.processParams.dryTime" placeholder="如 30" clearable size="default" />
            </div>
          </div>

          <!-- CURING 工序参数 -->
          <div v-if="activeStep === 'CURING' && currentStepConfig.primaryDeviceId" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>固化模式</label>
              <el-select v-model="currentStepConfig.processParams.curingMode" placeholder="选择模式" size="default" style="width:100%">
                <el-option label="标准固化" value="standard" />
                <el-option label="深度固化" value="deep" />
                <el-option label="快速固化" value="fast" />
              </el-select>
            </div>
          </div>

          <!-- ULTRASONIC 工序参数 -->
          <div v-if="activeStep === 'ULTRASONIC' && currentStepConfig.primaryDeviceId" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>清洗模式</label>
              <el-select v-model="currentStepConfig.processParams.cleanMode" placeholder="选择模式" size="default" style="width:100%">
                <el-option label="标准清洗" value="standard" />
                <el-option label="强力清洗" value="strong" />
                <el-option label="精细清洗" value="fine" />
              </el-select>
            </div>
            <div class="fcp-field">
              <label>加热</label>
              <el-select v-model="currentStepConfig.processParams.heating" placeholder="是否加热" size="default" style="width:100%">
                <el-option label="开启" :value="true" />
                <el-option label="关闭" :value="false" />
              </el-select>
            </div>
          </div>

          <!-- PACK 工序参数 -->
          <div v-if="activeStep === 'PACK' && currentStepConfig.primaryDeviceId" class="fcp-row">
            <div class="fcp-field" style="max-width: 260px;">
              <label>热材温度（℃）</label>
              <el-input v-model.number="currentStepConfig.processParams.sealTemp" placeholder="如 180" clearable size="default" />
            </div>
          </div>

          <div class="fcp-row">
            <el-button type="primary" size="large" @click="handleProcessStart"
              :disabled="!currentStepConfig.primaryDeviceId">
              <el-icon><VideoPlay /></el-icon>开始
            </el-button>
          </div>
        </template>

        <!-- 执行中(1): 设备信息 + 完成 -->
        <template v-else-if="currentStepConfig.status === 1">
          <div class="fcp-device-card">
            <div class="fdc-header">
              <div class="fdc-title">
                <el-icon><Monitor /></el-icon>
                <span>{{ getDeviceNameById(currentStepConfig.primaryDeviceId) }}</span>
              </div>
              <el-tag size="small" type="warning" effect="light">执行中</el-tag>
            </div>
            <div class="fdc-body">
              <div class="fdc-info-grid">
                <div class="fdc-info-item">
                  <span class="fdc-info-label">设备型号</span>
                  <span class="fdc-info-value">{{ getDeviceById(currentStepConfig.primaryDeviceId)?.deviceModel || '—' }}</span>
                </div>
                <div class="fdc-info-item">
                  <span class="fdc-info-label">生产厂商</span>
                  <span class="fdc-info-value">{{ getDeviceById(currentStepConfig.primaryDeviceId)?.manufacturer || '—' }}</span>
                </div>
                <div class="fdc-info-item">
                  <span class="fdc-info-label">设备位置</span>
                  <span class="fdc-info-value">{{ getDeviceById(currentStepConfig.primaryDeviceId)?.location || '—' }}</span>
                </div>
                <div class="fdc-info-item">
                  <span class="fdc-info-label">开始时间</span>
                  <span class="fdc-info-value fdc-time">{{ currentStepConfig.startTime || '—' }}</span>
                </div>
              </div>
              <div v-if="currentStepConfig.secondaryDeviceId" class="fdc-info-item">
                <span class="fdc-info-label">{{ getSecondaryDeviceLabel(activeStep) }}</span>
                <span class="fdc-info-value">{{ getDeviceNameById(currentStepConfig.secondaryDeviceId) }}</span>
              </div>
              <div class="fdc-params">
                <template v-if="activeStep === 'WASH'">
                  <span class="fdc-param-tag">浸泡模式：{{ getSoakModeName(currentStepConfig.processParams.soakMode) }}</span>
                  <span v-if="currentStepConfig.processParams.dryTemp" class="fdc-param-tag">
                    干燥：{{ currentStepConfig.processParams.dryTemp }}℃ / {{ currentStepConfig.processParams.dryTime }}分钟
                  </span>
                </template>
                <template v-else-if="activeStep === 'CURING'">
                  <span class="fdc-param-tag">固化模式：{{ getCuringModeName(currentStepConfig.processParams.curingMode) }}</span>
                </template>
                <template v-else-if="activeStep === 'ULTRASONIC'">
                  <span class="fdc-param-tag">清洗模式：{{ getCleanModeName(currentStepConfig.processParams.cleanMode) }}</span>
                  <span class="fdc-param-tag">
                    加热：{{ currentStepConfig.processParams.heating === true ? '开启' : '关闭' }}
                  </span>
                </template>
                <template v-else-if="activeStep === 'PACK'">
                  <span class="fdc-param-tag" v-if="currentStepConfig.processParams.sealTemp">
                    热材温度：{{ currentStepConfig.processParams.sealTemp }}℃
                  </span>
                </template>
              </div>
            </div>
          </div>
          <div class="fcp-row">
            <el-button type="success" size="large" @click="handleProcessFinish">
              <el-icon><Check /></el-icon>完成
            </el-button>
          </div>
        </template>

        <!-- 待质检(4): 逐产品质检 -->
        <template v-else-if="currentStepConfig.status === 4">
          <div class="fcp-qc-section">
            <div class="fcp-qc-tip">
              <el-icon color="#f59e0b"><WarningFilled /></el-icon>
              <span>请对每个产品进行质检，全部合格后方可流转到下一工序</span>
            </div>

            <!-- REDO_CURRENT 告警 -->
            <div v-if="qcRedoProducts.length > 0" class="fcp-qc-alert fcp-qc-alert--redo">
              <div class="alert-header">
                <el-icon color="#dc2626"><WarningFilled /></el-icon>
                <strong>以下产品需重做当前工序（{{ getStepDisplayName(activeStep) }}）</strong>
              </div>
              <div v-for="prod in qcRedoProducts" :key="prod.id" class="alert-item">
                <span class="alert-product">{{ prod.productName }}（{{ prod.specName }}）</span>
                <span class="alert-reason">
                  <el-tag size="small" type="danger" effect="dark">不合格</el-tag>
                  <span class="alert-reason-text">原因：{{ prod.failReason }}</span>
                </span>
              </div>
            </div>

            <!-- REWORK_TO_PRINT 告警 -->
            <div v-if="qcReworkProducts.length > 0" class="fcp-qc-alert fcp-qc-alert--rework">
              <div class="alert-header">
                <el-icon color="#7c3aed"><WarningFilled /></el-icon>
                <strong>以下产品需返工到3D打印工序</strong>
              </div>
              <div v-for="prod in qcReworkProducts" :key="prod.id" class="alert-item">
                <span class="alert-product">{{ prod.productName }}（{{ prod.specName }}）</span>
                <span class="alert-reason">
                  <el-tag size="small" type="danger" effect="dark">不合格</el-tag>
                  <span class="alert-reason-text">原因：{{ prod.failReason }}</span>
                </span>
              </div>
            </div>

            <div class="qc-product-list">
              <div class="qc-prod-header">
                <span>生产编号</span>
                <span>产品名称</span>
                <span>规格</span>
                <span>数量</span>
                <span>质检结果</span>
                <span>不合格原因</span>
              </div>
              <div
                v-for="prod in qcProducts"
                :key="prod.id"
                class="qc-prod-row">
                <span class="qc-code mono">{{ prod.productCode || '—' }}</span>
                <span>{{ prod.productName }}</span>
                <span>{{ prod.specName }}</span>
                <span>{{ prod.quantity }} 件</span>
                <span>
                  <el-select v-model="prod.qcResult" size="small" style="width: 90px">
                    <el-option label="合格" :value="1" />
                    <el-option label="不合格" :value="0" />
                  </el-select>
                </span>
                <span>
                  <el-input
                    v-if="prod.qcResult === 0"
                    v-model="prod.failReason"
                    size="small"
                    placeholder="填写原因"
                    style="width: 130px" />
                  <span v-else class="text-gray">—</span>
                </span>
              </div>
            </div>
            <div class="qc-summary">
              <span>合格: <strong style="color: #059669">{{ qcQualifiedCount }}</strong></span>
              <span>不合格: <strong style="color: #dc2626">{{ qcUnqualifiedCount }}</strong></span>
              <span>待质检: <strong style="color: #64748b">{{ qcPendingCount }}</strong></span>
            </div>
          </div>
          <div class="fcp-row">
            <el-button
              type="success"
              size="large"
              :loading="qcSubmitting"
              @click="handleQCSubmit">
              <el-icon><Check /></el-icon>确认流转
            </el-button>
          </div>
        </template>

        <!-- 已完成(2): 只读 -->
        <template v-else-if="currentStepConfig.status === 2">
          <div class="fcp-done-info">
            <div class="fcp-info-item">
              <el-icon color="#059669"><Clock /></el-icon>
              开始时间：{{ currentStepConfig.startTime || '—' }}
            </div>
            <div class="fcp-info-item">
              <el-icon color="#059669"><Check /></el-icon>
              完成时间：{{ currentStepConfig.finishTime || '—' }}
            </div>
            <div class="fcp-info-item">
              <el-icon><Monitor /></el-icon>
              主设备：{{ getDeviceNameById(currentStepConfig.primaryDeviceId) }}
            </div>
            <div v-if="currentStepConfig.secondaryDeviceId" class="fcp-info-item">
              <el-icon><Monitor /></el-icon>
              辅助设备：{{ getDeviceNameById(currentStepConfig.secondaryDeviceId) }}
            </div>
            <template v-if="activeStep === 'WASH'">
              <div class="fcp-info-item">
                <el-icon><Setting /></el-icon>
                浸泡模式：{{ getSoakModeName(currentStepConfig.processParams?.soakMode) }}
                <template v-if="currentStepConfig.processParams?.dryTemp">
                  / 干燥：{{ currentStepConfig.processParams.dryTemp }}℃ / {{ currentStepConfig.processParams.dryTime }}分钟
                </template>
              </div>
            </template>
            <template v-else-if="activeStep === 'CURING'">
              <div class="fcp-info-item">
                <el-icon><Setting /></el-icon>
                固化模式：{{ getCuringModeName(currentStepConfig.processParams?.curingMode) }}
              </div>
            </template>
            <template v-else-if="activeStep === 'ULTRASONIC'">
              <div class="fcp-info-item">
                <el-icon><Setting /></el-icon>
                清洗模式：{{ getCleanModeName(currentStepConfig.processParams?.cleanMode) }}
                <template v-if="currentStepConfig.processParams?.heating !== undefined">
                  / 加热：{{ currentStepConfig.processParams.heating === true ? '开启' : '关闭' }}
                </template>
              </div>
            </template>
            <template v-else-if="activeStep === 'PACK'">
              <div class="fcp-info-item" v-if="currentStepConfig.processParams?.sealTemp">
                <el-icon><Setting /></el-icon>
                热材温度：{{ currentStepConfig.processParams.sealTemp }}℃
              </div>
            </template>
          </div>
        </template>
      </div>

      <!-- 产品明细 -->
      <div class="fc-product-section">
        <div class="fps-header">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="5" width="12" height="9" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <path d="M5 5V4a3 3 0 0 1 6 0v1" stroke="currentColor" stroke-width="1.5"/>
          </svg>
          <span>产品明细</span>
          <span class="fps-count">共 {{ flowCardData.productList?.length || 0 }} 个</span>
        </div>
        <el-table :data="flowCardData.productList" border size="small" class="fc-product-table">
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column label="生产编号" prop="productCode" min-width="160">
            <template #default="{ row }">
              <span class="code-text">{{ row.productCode || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="产品名称" prop="productName" min-width="150" />
          <el-table-column label="规格" prop="specName" width="100" />
          <el-table-column label="材质" prop="materialName" width="100" />
          <el-table-column label="注册证号" prop="certNo" min-width="150">
            <template #default="{ row }">
              <span class="code-text small">{{ row.certNo || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数量" prop="quantity" width="70" align="center" />
          <el-table-column label="质检状态" width="200" align="center">
            <template #default="{ row }">
              <template v-if="row.failReason">
                <div class="qc-status-cell">
                  <el-tag size="small" type="danger" effect="dark">不合格</el-tag>
                  <div class="qc-status-reason">原因：{{ row.failReason }}</div>
                  <el-tag v-if="row.handleType === 'REDO_CURRENT'" size="small" type="warning" effect="plain">重做当前工序</el-tag>
                  <el-tag v-else-if="row.handleType === 'REWORK_TO_PRINT'" size="small" type="danger" effect="plain">返工到打印</el-tag>
                </div>
              </template>
              <template v-else-if="row.qcResult === 1">
                <el-tag size="small" type="success" effect="light">合格</el-tag>
              </template>
              <template v-else>
                <span class="text-gray">—</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column label="UDI" prop="udiCode" min-width="200">
            <template #default="{ row }">
              <span class="code-text small purple">{{ row.udiCode || '—' }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, VideoPlay, Monitor, Clock, Setting, WarningFilled, CloseBold } from '@element-plus/icons-vue'
import { getProductionRecordDetail, getProcessList, submitProcessQc } from '@/api/production'

// ─────────────────────────────────────────────────────────────────
// 标准工序步骤定义（文档 5.3 第 4.9 节）
// ─────────────────────────────────────────────────────────────────
const PROCESS_STEPS = [
  { processType: 'PRINT',       processName: '3D打印',              processSeq: 1 },
  { processType: 'WASH',        processName: '酒精清洗/打磨（含干燥）', processSeq: 2 },
  { processType: 'CURING',      processName: 'UV固化',              processSeq: 3 },
  { processType: 'ULTRASONIC',  processName: '超声清洗/干燥',         processSeq: 4 },
  { processType: 'PACK',        processName: '包装',                processSeq: 5 },
]

// 工序状态：0=待执行, 1=执行中, 2=已完成, 3=已跳过, 4=待质检
type ProcessStatus = 0 | 1 | 2 | 3 | 4

// ─────────────────────────────────────────────────────────────────
// 接口 VO（文档 4.10 + 5.3 第 4.10 节）
// ─────────────────────────────────────────────────────────────────
interface ProductVO {
  id: number
  productId: number
  productName: string
  specName: string
  certNo?: string
  materialName?: string
  quantity: number
  productCode?: string
  udiCode?: string
  qcResult: number        // 0=不合格, 1=合格
  failReason?: string
  handleType?: string      // REDO_CURRENT / REWORK_TO_PRINT
}

interface FlowCardVO {
  orderId: number
  packageCode: string
  productionNo: string
  packQuantity: number
  productMark: string
  printStartTime: string
  printFinishTime: string
  materialBatchNo: string
  operatorName: string
  orderStatus: number
  productList: ProductVO[]
}

interface ProcessVO {
  processType: string
  processName: string
  processSeq: number
  status: ProcessStatus
  processId?: number
  configId?: number
  primaryDeviceId?: number
  primaryDeviceName?: string
  secondaryDeviceId?: number
  secondaryDeviceName?: string
  processParams?: Record<string, any>
  startTime?: string
  finishTime?: string
  operatorName?: string
  latestQcResult?: number
  qcRecords: QcRecordVO[]
}

interface QcRecordVO {
  id: number
  processConfigId: number
  productId: number
  productName: string
  qcResult: number
  failReason?: string
  handleType?: string
  operatorId: number
  operatorName: string
  qcTime: string
  remark?: string
}

// ─────────────────────────────────────────────────────────────────
// 设备相关
// ─────────────────────────────────────────────────────────────────
interface DeviceItem {
  id: number
  deviceCode: string
  deviceName: string
  deviceType: string   // PRINTER / WASHER / CURING_MACHINE / ULTRASONIC_MACHINE / AIR_COMPRESSOR / PACK_MACHINE
  deviceModel?: string
  manufacturer?: string
  location?: string
  status: number        // 0=离线, 1=可使用, 2=使用中
  statusName: string
}

const MOCK_DEVICES: DeviceItem[] = [
  { id: 1,  deviceCode: 'PRINTER-001',   deviceName: '3D打印机A',     deviceType: 'PRINTER',            status: 1, statusName: '可使用', deviceModel: 'Form3',         manufacturer: 'Formlabs',  location: '生产车间A' },
  { id: 2,  deviceCode: 'PRINTER-002',   deviceName: '3D打印机B',     deviceType: 'PRINTER',            status: 2, statusName: '使用中', deviceModel: 'M200',          manufacturer: 'Zortrax',   location: '生产车间A' },
  { id: 3,  deviceCode: 'PRINTER-003',   deviceName: '3D打印机C',     deviceType: 'PRINTER',            status: 1, statusName: '可使用', deviceModel: 'M200+',         manufacturer: 'Zortrax',   location: '生产车间B' },
  { id: 4,  deviceCode: 'WASHER-001',    deviceName: '酒精容器-01',   deviceType: 'WASHER',             status: 1, statusName: '可使用', location: '清洗区A' },
  { id: 5,  deviceCode: 'WASHER-002',    deviceName: '酒精容器-02',   deviceType: 'WASHER',             status: 1, statusName: '可使用', location: '清洗区B' },
  { id: 6,  deviceCode: 'CURING-001',    deviceName: 'UV固化机-01',   deviceType: 'CURING_MACHINE',     status: 1, statusName: '可使用', location: '固化区A' },
  { id: 7,  deviceCode: 'CURING-002',    deviceName: 'UV固化机-02',   deviceType: 'CURING_MACHINE',     status: 1, statusName: '可使用', location: '固化区B' },
  { id: 8,  deviceCode: 'ULTRA-001',     deviceName: '超声清洗机-01',  deviceType: 'ULTRASONIC_MACHINE', status: 1, statusName: '可使用', location: '清洗区A' },
  { id: 9,  deviceCode: 'COMPRESS-001',  deviceName: '空气压缩机-01',  deviceType: 'AIR_COMPRESSOR',    status: 1, statusName: '可使用', location: '设备区' },
  { id: 10, deviceCode: 'PACK-001',      deviceName: '包装机-01',     deviceType: 'PACK_MACHINE',       status: 1, statusName: '可使用', location: '包装区' },
]

// 设备类型 → 工序映射（文档 5.3 第 4.11 节）
const DEVICE_TYPE_MAP: Record<string, string> = {
  PRINT:       'PRINTER',
  WASH:        'WASHER',
  CURING:      'CURING_MACHINE',
  ULTRASONIC:  'ULTRASONIC_MACHINE',
  PACK:        'PACK_MACHINE',
}

// ULTRASONIC 辅助设备类型
const ULTRASONIC_SECONDARY_TYPE = 'AIR_COMPRESSOR'

const getPrimaryDeviceLabel = (step: string) => {
  const map: Record<string, string> = {
    PRINT: '3D打印机', WASH: '酒精容器', CURING: 'UV固化机',
    ULTRASONIC: '超声清洗机', PACK: '包装设备',
  }
  return map[step] || '设备'
}

const getSecondaryDeviceLabel = (step: string) => {
  return step === 'ULTRASONIC' ? '空气压缩机（辅助）' : '辅助设备'
}

const getDevicesByType = (deviceType: string) =>
  MOCK_DEVICES.filter(d => d.deviceType === deviceType && d.status !== 0)

const getDeviceById = (id?: number): DeviceItem | undefined =>
  MOCK_DEVICES.find(d => d.id === id)

const getDeviceNameById = (id?: number) => {
  if (!id) return '—'
  return getDeviceById(id)?.deviceName || '—'
}

const getSoakModeName = (mode?: string) => {
  const map: Record<string, string> = { standard: '标准浸泡', strong: '强力浸泡', gentle: '轻柔浸泡' }
  return map[mode || ''] || mode || '—'
}
const getCuringModeName = (mode?: string) => {
  const map: Record<string, string> = { standard: '标准固化', deep: '深度固化', fast: '快速固化' }
  return map[mode || ''] || mode || '—'
}
const getCleanModeName = (mode?: string) => {
  const map: Record<string, string> = { standard: '标准清洗', strong: '强力清洗', fine: '精细清洗' }
  return map[mode || ''] || mode || '—'
}

// ─────────────────────────────────────────────────────────────────
// Props / Emit
// ─────────────────────────────────────────────────────────────────
const props = defineProps<{ modelValue: boolean; id: number | null }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

// ─────────────────────────────────────────────────────────────────
// 状态
// ─────────────────────────────────────────────────────────────────
const activeStep = ref('PRINT')

// 流程卡基本信息
const flowCardData = reactive<FlowCardVO>({
  orderId: 0,
  packageCode: '',
  productionNo: '',
  packQuantity: 0,
  productMark: '',
  printStartTime: '',
  printFinishTime: '',
  materialBatchNo: '',
  operatorName: '',
  orderStatus: 3010,
  productList: [],
})

// 工序配置映射（按 processType 索引）
// status: 0=待执行, 1=执行中, 2=已完成, 3=已跳过, 4=待质检
const processMap = reactive<Record<string, ProcessVO>>({})

const currentStepConfig = computed(() => processMap[activeStep.value])

const isStepDone = (step: string) => processMap[step]?.status === 2

const isStepException = (step: string) => {
  const cfg = processMap[step]
  if (!cfg) return false
  // 异常：有未处理的不合格记录（qcResult=0 且 handleType 有值）
  if (cfg.qcRecords?.some(r => r.qcResult === 0)) return true
  return false
}

const getStepRemark = (step: string) => {
  const cfg = processMap[step]
  if (!cfg) return ''
  if (cfg.status === 3) return '已跳过'
  if (cfg.qcRecords?.some(r => r.qcResult === 0)) {
    const reasons = cfg.qcRecords.filter(r => r.qcResult === 0).map(r => r.failReason).filter(Boolean)
    if (reasons.length > 0) return reasons[0] // 显示第一条原因
    return '不合格'
  }
  return ''
}

const getStepDisplayName = (step: string) => {
  const s = PROCESS_STEPS.find(p => p.processType === step)
  return s?.processName || step
}

const getStepStatusTagType = (step: string) => {
  const s = processMap[step]?.status
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 4: 'warning', 2: 'success', 3: 'info' }
  return map[s as number] || 'info'
}

const getStepStatusText = (step: string) => {
  const s = processMap[step]?.status
  const map: Record<number, string> = { 0: '待执行', 1: '执行中', 4: '待质检', 2: '已完成', 3: '已跳过' }
  return map[s as number] || '未知'
}

// 可用主设备
const availablePrimaryDevices = computed(() => {
  const type = DEVICE_TYPE_MAP[activeStep.value]
  return type ? getDevicesByType(type) : []
})

// 可用辅助设备（仅 ULTRASONIC）
const availableSecondaryDevices = computed(() => {
  if (activeStep.value !== 'ULTRASONIC') return []
  return getDevicesByType(ULTRASONIC_SECONDARY_TYPE)
})

// 质检产品列表（取 flowCardData 中需要质检的产品）
const qcProducts = computed(() => {
  return flowCardData.productList
})

const qcQualifiedCount = computed(() => qcProducts.value.filter(p => p.qcResult === 1).length)
const qcUnqualifiedCount = computed(() => qcProducts.value.filter(p => p.qcResult === 0).length)
const qcPendingCount = computed(() => qcProducts.value.filter(p => !p.qcResult || p.qcResult === null).length)
const qcRedoProducts    = computed(() => qcProducts.value.filter(p => p.qcResult === 0 && p.handleType === 'REDO_CURRENT'))
const qcReworkProducts   = computed(() => qcProducts.value.filter(p => p.qcResult === 0 && p.handleType === 'REWORK_TO_PRINT'))

const allQcHandled = computed(() =>
  qcProducts.value.every(p => p.qcResult === 1 || (p.qcResult === 0 && p.failReason && p.handleType))
)

// ─────────────────────────────────────────────────────────────────
// 设备变更时保留已有参数
// ─────────────────────────────────────────────────────────────────
const onPrimaryDeviceChange = () => {
  // 重置 processParams 避免旧数据残留
  if (activeStep.value === 'WASH') {
    currentStepConfig.value!.processParams = { soakMode: '', dryTemp: undefined, dryTime: undefined }
  } else if (activeStep.value === 'CURING') {
    currentStepConfig.value!.processParams = { curingMode: '' }
  } else if (activeStep.value === 'ULTRASONIC') {
    currentStepConfig.value!.processParams = { cleanMode: '', heating: undefined }
  } else if (activeStep.value === 'PACK') {
    currentStepConfig.value!.processParams = {}
  }
}

// ─────────────────────────────────────────────────────────────────
// Mock 模拟数据
// ─────────────────────────────────────────────────────────────────

// 模拟工序列表（按 id → ProcessVO[]）
const MOCK_PROCESSES: Record<number, ProcessVO[]> = {
  // 3010 设计完成：全部待执行
  1: PROCESS_STEPS.map(s => ({
    processType: s.processType, processName: s.processName, processSeq: s.processSeq,
    status: 0 as ProcessStatus, qcRecords: [],
  })),
  // 3020 待打印：全部待执行
  2: PROCESS_STEPS.map(s => ({
    processType: s.processType, processName: s.processName, processSeq: s.processSeq,
    status: 0 as ProcessStatus, qcRecords: [],
  })),
  // 3030 打印中：PRINT 执行中
  3: PROCESS_STEPS.map(s => {
    if (s.processType === 'PRINT') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 1 as ProcessStatus, primaryDeviceId: 1, primaryDeviceName: '3D打印机A',
        startTime: '2026-05-26 09:00:00', qcRecords: [] }
    }
    return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
      status: 0 as ProcessStatus, qcRecords: [] }
  }),
  // 3040 打印完成：PRINT 已完成，WASH 执行中
  4: PROCESS_STEPS.map(s => {
    if (s.processType === 'PRINT') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus, primaryDeviceId: 2, primaryDeviceName: '3D打印机B',
        startTime: '2026-05-25 08:00:00', finishTime: '2026-05-25 13:00:00', qcRecords: [] }
    }
    if (s.processType === 'WASH') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 1 as ProcessStatus, primaryDeviceId: 4, primaryDeviceName: '酒精容器-01',
        startTime: '2026-05-25 13:10:00',
        processParams: { soakMode: 'standard', dryTemp: 60, dryTime: 30 },
        qcRecords: [] }
    }
    return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
      status: 0 as ProcessStatus, qcRecords: [] }
  }),
  // 3050 后处理：PRINT 完成，WASH 完成，CURING 待质检（部分产品不合格）
  5: PROCESS_STEPS.map(s => {
    if (s.processType === 'PRINT') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus, primaryDeviceId: 1, primaryDeviceName: '3D打印机A',
        startTime: '2026-05-24 08:00:00', finishTime: '2026-05-24 13:00:00', qcRecords: [] }
    }
    if (s.processType === 'WASH') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus, primaryDeviceId: 4, primaryDeviceName: '酒精容器-01',
        startTime: '2026-05-24 13:10:00', finishTime: '2026-05-24 13:40:00',
        processParams: { soakMode: 'strong' },
        qcRecords: [] }
    }
    if (s.processType === 'CURING') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 4 as ProcessStatus, primaryDeviceId: 6, primaryDeviceName: 'UV固化机-01',
        startTime: '2026-05-24 13:50:00', finishTime: '2026-05-24 14:20:00',
        processParams: { curingMode: 'standard' },
        qcRecords: [
          {
            id: 201, processConfigId: 101, productId: 10,
            productName: '骨科复位板（大腿）', qcResult: 0,
            failReason: '固化不均匀，表面有裂纹',
            handleType: 'REDO_CURRENT',
            operatorId: 1, operatorName: '张师傅',
            qcTime: '2026-05-24 14:25:00',
          }
        ] }
    }
    return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
      status: 0 as ProcessStatus, qcRecords: [] }
  }),
  // 3060 打包：前4道全部完成，PACK 执行中
  6: PROCESS_STEPS.map(s => {
    if (s.processType === 'PRINT') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus, primaryDeviceId: 3, primaryDeviceName: '3D打印机C',
        startTime: '2026-05-23 08:00:00', finishTime: '2026-05-23 13:00:00', qcRecords: [] }
    }
    if (s.processType === 'WASH') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus, primaryDeviceId: 5, primaryDeviceName: '酒精容器-02',
        startTime: '2026-05-23 13:10:00', finishTime: '2026-05-23 13:40:00',
        processParams: { soakMode: 'gentle', dryTemp: 50, dryTime: 20 },
        qcRecords: [] }
    }
    if (s.processType === 'CURING') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus, primaryDeviceId: 7, primaryDeviceName: 'UV固化机-02',
        startTime: '2026-05-23 13:50:00', finishTime: '2026-05-23 14:20:00',
        processParams: { curingMode: 'deep' }, qcRecords: [] }
    }
    if (s.processType === 'ULTRASONIC') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 2 as ProcessStatus,
        primaryDeviceId: 8, primaryDeviceName: '超声清洗机-01',
        secondaryDeviceId: 9, secondaryDeviceName: '空气压缩机-01',
        startTime: '2026-05-23 14:30:00', finishTime: '2026-05-23 15:00:00',
        processParams: { cleanMode: 'fine', heating: true },
        qcRecords: [] }
    }
    if (s.processType === 'PACK') {
      return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
        status: 1 as ProcessStatus, primaryDeviceId: 10, primaryDeviceName: '包装机-01',
        startTime: '2026-05-23 15:10:00',
        processParams: { sealTemp: 180 },
        qcRecords: [] }
    }
    return { processType: s.processType, processName: s.processName, processSeq: s.processSeq,
      status: 0 as ProcessStatus, qcRecords: [] }
  }),
  // 3070 入库：全部完成
  7: PROCESS_STEPS.map(s => {
    const completed = (pid: number, pname: string, st: string, ft: string, params?: Record<string, any>) => ({
      processType: s.processType, processName: s.processName, processSeq: s.processSeq,
      status: 2 as ProcessStatus, primaryDeviceId: pid, primaryDeviceName: pname,
      startTime: st, finishTime: ft, processParams: params, qcRecords: [],
    })
    if (s.processType === 'PRINT')    return completed(2, '3D打印机B',    '2026-05-22 08:00:00', '2026-05-22 13:00:00')
    if (s.processType === 'WASH')      return completed(4, '酒精容器-01',  '2026-05-22 13:10:00', '2026-05-22 13:40:00', { soakMode: 'standard', dryTemp: 60, dryTime: 30 })
    if (s.processType === 'CURING')    return completed(6, 'UV固化机-01',  '2026-05-22 13:50:00', '2026-05-22 14:20:00', { curingMode: 'standard' })
    if (s.processType === 'ULTRASONIC') return completed(8, '超声清洗机-01', '2026-05-22 14:30:00', '2026-05-22 15:00:00', { cleanMode: 'standard', heating: false })
    if (s.processType === 'PACK')      return completed(10, '包装机-01',   '2026-05-22 15:10:00', '2026-05-22 15:30:00', { sealTemp: 180 })
    return { processType: s.processType, processName: s.processName, processSeq: s.processSeq, status: 0 as ProcessStatus, qcRecords: [] }
  }),
}

// 模拟流程卡数据（文档 4.10 VO）
const MOCK_FLOW_CARD: Record<number, FlowCardVO> = {
  1: { orderId: 1001, packageCode: '20260513000001-PKG-1', productionNo: '20260513000001-1', packQuantity: 2, productMark: '定制式3D打印种植导板', printStartTime: '', printFinishTime: '', materialBatchNo: '', operatorName: '', orderStatus: 3010, productList: [] },
  2: { orderId: 1002, packageCode: '20260513000002-PKG-1', productionNo: '20260513000002-1', packQuantity: 1, productMark: '正畸托槽定位器', printStartTime: '', printFinishTime: '', materialBatchNo: 'MAT-202605-002', operatorName: '李师傅', orderStatus: 3020, productList: [] },
  3: { orderId: 1003, packageCode: '20260513000003-PKG-1', productionNo: '20260513000003-1', packQuantity: 1, productMark: '骨折复位固定板', printStartTime: '2026-05-26 09:00:00', printFinishTime: '', materialBatchNo: 'MAT-202605-003', operatorName: '王师傅', orderStatus: 3030, productList: [] },
  4: { orderId: 1004, packageCode: '20260512000001-PKG-1', productionNo: '20260512000001-1', packQuantity: 1, productMark: '全口义齿蜡型', printStartTime: '2026-05-25 08:00:00', printFinishTime: '2026-05-25 13:00:00', materialBatchNo: 'MAT-202605-004', operatorName: '张师傅', orderStatus: 3040, productList: [] },
  5: { orderId: 1005, packageCode: '20260511000001-PKG-1', productionNo: '20260511000001-1', packQuantity: 2, productMark: '骨科复位板（大腿）', printStartTime: '2026-05-24 08:00:00', printFinishTime: '2026-05-24 13:00:00', materialBatchNo: 'MAT-202605-005', operatorName: '李师傅', orderStatus: 3050, productList: [] },
  6: { orderId: 1006, packageCode: '20260510000001-PKG-1', productionNo: '20260510000001-1', packQuantity: 1, productMark: '牙冠修复体', printStartTime: '2026-05-23 08:00:00', printFinishTime: '2026-05-23 13:00:00', materialBatchNo: 'MAT-202605-006', operatorName: '王师傅', orderStatus: 3060, productList: [] },
  7: { orderId: 1007, packageCode: '20260509000001-PKG-1', productionNo: '20260509000001-1', packQuantity: 1, productMark: '膝关节置换导板', printStartTime: '2026-05-22 08:00:00', printFinishTime: '2026-05-22 13:00:00', materialBatchNo: 'MAT-202605-007', operatorName: '张师傅', orderStatus: 3070, productList: [] },
}

// 产品明细（文档 4.10 productList VO）
const MOCK_PRODUCTS: Record<number, ProductVO[]> = {
  1: [
    { id: 1, productId: 10, productName: '定制式3D打印种植导板', specName: 'L号', certNo: '国械注准20240001', materialName: '光敏树脂', quantity: 2, productCode: '', udiCode: '', qcResult: 0 },
  ],
  2: [
    { id: 2, productId: 11, productName: '正畸托槽定位器', specName: 'M号', certNo: '国械注准20240002', materialName: '光敏树脂', quantity: 1, productCode: '', udiCode: '', qcResult: 0 },
  ],
  3: [
    { id: 3, productId: 12, productName: '骨折复位固定板', specName: 'S号', certNo: '国械注准20240003', materialName: 'PLA', quantity: 1, productCode: '', udiCode: '', qcResult: 0 },
  ],
  4: [
    { id: 4, productId: 13, productName: '全口义齿蜡型', specName: '标准', certNo: '国械注准20240004', materialName: '光敏树脂', quantity: 1, productCode: '20260512000001-1-001', udiCode: '', qcResult: 0 },
  ],
  5: [
    { id: 5, productId: 14, productName: '骨科复位板（大腿）', specName: 'L号', certNo: '国械注准20240005', materialName: 'PLA', quantity: 2, productCode: '20260511000001-1-001', udiCode: '', qcResult: 1 },
    { id: 6, productId: 14, productName: '骨科复位板（大腿）', specName: 'L号', certNo: '国械注准20240005', materialName: 'PLA', quantity: 0, productCode: '20260511000001-1-002', udiCode: '', qcResult: 0 },
  ],
  6: [
    { id: 7, productId: 15, productName: '牙冠修复体', specName: '标准', certNo: '国械注准20240006', materialName: '光敏树脂', quantity: 1, productCode: '20260510000001-1-001', udiCode: '', qcResult: 0 },
  ],
  7: [
    { id: 8, productId: 16, productName: '膝关节置换导板', specName: 'M号', certNo: '国械注准20240007', materialName: '光敏树脂', quantity: 1, productCode: '20260509000001-1-001', udiCode: 'M46301234567890001YU20260509001', qcResult: 1 },
  ],
}

// 接口工序类型 → 组件工序类型映射
const API_TO_STEP: Record<string, string> = {
  print: 'PRINT', wash: 'WASH', cure: 'CURING', clean_dry: 'ULTRASONIC', pack: 'PACK',
}
// 接口工序状态 → 组件状态映射
const API_STATUS_TO_NUM: Record<string, ProcessStatus> = {
  pending: 0, in_progress: 1, completed: 2,
}

// ─────────────────────────────────────────────────────────────────
// 加载数据
// ─────────────────────────────────────────────────────────────────
const loadData = async () => {
  if (!props.id) return
  const id = props.id

  const [detailRes, processRes] = await Promise.all([
    getProductionRecordDetail(id),
    getProcessList(id),
  ])

  const detail = (detailRes as any).data ?? detailRes
  const processes: any[] = (processRes as any).data ?? processRes

  // 基本信息
  Object.assign(flowCardData, {
    orderId: detail.orderId,
    packageCode: detail.designPackageCode,
    productionNo: detail.productionBatchNo,
    packQuantity: detail.totalProductCount,
    productMark: detail.patientName || '',
    printStartTime: detail.printStartTime || '',
    printFinishTime: detail.printFinishTime || '',
    materialBatchNo: detail.materialBatchNo || '',
    operatorName: detail.producerName || '',
    orderStatus: detail.status,
    productList: (detail.products || []).map((p: any) => ({
      id: p.id,
      productId: p.id,
      productName: p.productName,
      specName: p.specName,
      certNo: p.certNo,
      materialName: p.materialName,
      quantity: 1,
      productCode: p.productNo,
      udiCode: p.udiCode,
      qcResult: p.qcResult === 'pass' ? 1 : 0,
      failReason: '',
      handleType: '',
    })),
  })

  // 初始化所有工序为待执行
  PROCESS_STEPS.forEach(s => {
    processMap[s.processType] = {
      processType: s.processType, processName: s.processName, processSeq: s.processSeq,
      status: 0, qcRecords: [], processParams: {},
    }
  })

  // 用接口数据覆盖
  processes.forEach((p: any) => {
    const stepType = API_TO_STEP[p.processType]
    if (!stepType) return
    const stepDef = PROCESS_STEPS.find(s => s.processType === stepType)
    processMap[stepType] = {
      processId: p.id,
      processType: stepType,
      processName: stepDef?.processName || p.processName,
      processSeq: stepDef?.processSeq || p.processOrder,
      status: API_STATUS_TO_NUM[p.status] ?? 0,
      primaryDeviceId: p.deviceId,
      primaryDeviceName: p.deviceName,
      startTime: p.startTime,
      finishTime: p.endTime,
      operatorName: p.operatorName,
      processParams: p.processParams ? JSON.parse(p.processParams) : {},
      qcRecords: [],
    }
  })

  // 打印完成状态：PRINT 工序进入待质检
  if (detail.status === 3030 && processMap['PRINT']) {
    processMap['PRINT'].status = 4
  }

  // 默认激活第一个未完成的工序
  const firstNonDone = PROCESS_STEPS.find(s => !isStepDone(s.processType))
  activeStep.value = firstNonDone?.processType || 'PRINT'
}

// ─────────────────────────────────────────────────────────────────
// 操作：开始工序
// ─────────────────────────────────────────────────────────────────
const handleProcessStart = () => {
  const cfg = processMap[activeStep.value]
  if (!cfg) return

  cfg.status = 1
  cfg.startTime = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  cfg.primaryDeviceName = getDeviceNameById(cfg.primaryDeviceId)

  if (activeStep.value === 'ULTRASONIC') {
    cfg.secondaryDeviceName = getDeviceNameById(cfg.secondaryDeviceId)
  }

  if (activeStep.value === 'PRINT') {
    flowCardData.printStartTime = cfg.startTime
  }

  ElMessage.success(`${getStepDisplayName(activeStep.value)} 已开始`)
}

// ─────────────────────────────────────────────────────────────────
// 操作：完成工序
// ─────────────────────────────────────────────────────────────────
const handleProcessFinish = () => {
  const cfg = processMap[activeStep.value]
  if (!cfg) return

  cfg.status = 4  // 待质检
  cfg.finishTime = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })

  if (activeStep.value === 'PRINT') {
    flowCardData.printFinishTime = cfg.finishTime
  }

  ElMessage.success(`${getStepDisplayName(activeStep.value)} 已完成，等待质检`)
}

// ─────────────────────────────────────────────────────────────────
// 操作：提交质检（23.14）
// ─────────────────────────────────────────────────────────────────
const qcSubmitting = ref(false)

const handleQCSubmit = async () => {
  const allHandled = qcProducts.value.every(p =>
    p.qcResult === 1 || (p.qcResult === 0 && p.failReason)
  )
  if (!allHandled) {
    ElMessage.warning('请为所有不合格产品填写原因')
    return
  }

  const cfg = processMap[activeStep.value]
  if (!cfg?.processId) return

  const productResults = qcProducts.value.map(p => ({
    productId: p.id,
    result: p.qcResult === 1 ? 'pass' as const : 'redo' as const,
    remark: p.failReason || undefined,
  }))

  qcSubmitting.value = true
  try {
    await submitProcessQc(cfg.processId, { productResults })
    const allPassed = productResults.every(r => r.result === 'pass')
    if (allPassed) {
      const currentIdx = PROCESS_STEPS.findIndex(s => s.processType === activeStep.value)
      cfg.status = 2
      if (currentIdx < PROCESS_STEPS.length - 1) {
        const next = PROCESS_STEPS[currentIdx + 1]
        activeStep.value = next.processType
        ElMessage.success(`质检通过，已流转到${next.processName}`)
      } else {
        ElMessage.success('所有工序已完成')
        emit('success')
      }
    } else {
      ElMessage.warning('存在不合格产品，请重新处理')
      await loadData()
    }
  } catch {
    ElMessage.error('提交失败')
  } finally {
    qcSubmitting.value = false
  }
}

// ─────────────────────────────────────────────────────────────────
// 关闭
// ─────────────────────────────────────────────────────────────────
const handleFlowCardClose = () => {
  Object.keys(processMap).forEach(k => delete processMap[k])
  activeStep.value = 'PRINT'
}

watch(() => props.modelValue, (val) => {
  if (val) loadData().catch(() => ElMessage.error('加载流程卡失败'))
})
watch(visible, (val) => { if (!val) emit('update:modelValue', false) })
</script>

<style scoped lang="scss">
// ── Flow Card Dialog ────────────────────────────────────────────────────────
.flow-card-dialog {
  :deep(.el-dialog__body) { padding: 0; }
}

.flow-card-body {
  padding: 16px 20px 20px;

  gap: 14px;
  overflow: auto;
  max-height: 550px;
}

// ── Base Info ─────────────────────────────────────────────────────────────
.fc-base-info {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  border: 1px solid #e8edf2;
  border-radius: 10px;
  overflow: hidden;
  background: #fafbfc;
}

.fbi-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 14px;
  border-right: 1px solid #f0f3f6;
  &:nth-child(4n) { border-right: none; }
  &:last-child { border-right: none; }
}

.fbi-label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.fbi-value {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  &.mono { font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: 11px; }
}

// ── Process Nav ─────────────────────────────────────────────────────────────
.fc-process-nav {
  display: flex;
  align-items: center;
  position: relative;
  background: #fff;
  border: 1px solid #e8edf2;
  border-radius: 10px;
  padding: 12px 16px;
}

.fp-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  flex: 1;
  min-width: 80px;
  cursor: pointer;
  position: relative;
  z-index: 1;
  transition: all 0.2s;

  &::before {
    content: '';
    position: absolute;
    top: 18px;
    left: calc(50% + 16px);
    right: calc(-50% + 16px);
    height: 2px;
    background: #e8edf2;
    z-index: 0;
  }

  &:last-child::before { display: none; }
  &:hover { opacity: 0.8; }

  &.is-done {
    .fp-dot { background: #059669; border-color: #059669; color: #fff; }
    .fp-label { color: #059669; font-weight: 600; }
    &::before { background: #059669; }
  }

  &.is-exception {
    .fp-dot { background: #e11d48; border-color: #e11d48; color: #fff; box-shadow: 0 0 0 5px rgba(225, 29, 72, 0.15); }
    .fp-label { color: #e11d48; font-weight: 700; }
    &::before { background: #e11d48; }
  }

  &.is-active {
    .fp-dot { background: #0ea5e9; border-color: #0ea5e9; color: #fff; box-shadow: 0 0 0 5px rgba(14, 165, 233, 0.15); }
    .fp-label { color: #0ea5e9; font-weight: 700; }
    &::before { background: #e8edf2; }
  }

  &.is-pending {
    .fp-dot { background: #fff; border-color: #e2e8f0; color: #94a3b8; }
    .fp-label { color: #94a3b8; }
  }
}

.fp-dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #e2e8f0;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #94a3b8;
  transition: all 0.2s;
  position: relative;
  z-index: 2;
}

.fp-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  text-align: center;
  white-space: nowrap;
  line-height: 1.3;
}

.fp-remark {
  font-size: 10px;
  color: #ef4444;
  font-weight: 700;
  background: #fef2f2;
  padding: 1px 5px;
  border-radius: 4px;
  white-space: nowrap;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;

  &--exception {
    background: #ffe4e6;
    color: #e11d48;
  }
}

// ── Process Panel ───────────────────────────────────────────────────────────
.fc-process-panel {
  background: #fff;
  border: 1px solid #e8edf2;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.fcp-header { padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }

.fcp-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #1e293b;
}

.fcp-row {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  &-split { flex-wrap: wrap; }
}

.fcp-field {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  label {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
  }
}

// ── Device Card ───────────────────────────────────────────────────────────
.fcp-device-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.fdc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
}

.fdc-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.fdc-body {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fdc-info-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.fdc-info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.fdc-info-label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.fdc-info-value {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  &.fdc-time {
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 11px;
  }
}

.fdc-params {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.fdc-param-tag {
  font-size: 11px;
  color: #64748b;
  background: #f1f5f9;
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid #e2e8f0;
}

// ── QC Section ─────────────────────────────────────────────────────────────
.fcp-qc-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fcp-qc-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #92400e;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 8px;
  padding: 8px 12px;
}

.fcp-qc-alert {
  border-radius: 8px;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  &--redo {
    background: #fef2f2;
    border: 1px solid #fecaca;
  }

  &--rework {
    background: #f5f3ff;
    border: 1px solid #ddd6fe;
  }
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.alert-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  border-top: 1px dashed rgba(0, 0, 0, 0.08);

  &:first-of-type { border-top: none; }
}

.alert-product {
  font-size: 12px;
  font-weight: 600;
  color: #334155;
}

.alert-reason {
  display: flex;
  align-items: center;
  gap: 6px;
}

.alert-reason-text {
  font-size: 11px;
  color: #dc2626;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.qc-status-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.qc-status-reason {
  font-size: 10px;
  color: #dc2626;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}

.qc-product-list {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.qc-prod-header {
  display: grid;
  grid-template-columns: 160px 140px 80px 70px 100px 140px;
  gap: 8px;
  padding: 8px 12px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  align-items: center;
}

.qc-prod-row {
  display: grid;
  grid-template-columns: 160px 140px 80px 70px 100px 140px;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 12px;
  color: #1e293b;
  align-items: center;
  &:last-child { border-bottom: none; }
}

.qc-code {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 11px;
  color: #64748b;
}

.qc-summary {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #64748b;
  padding: 6px 0;
}

// ── Done Info ──────────────────────────────────────────────────────────────
.fcp-done-info {
  background: #f0fdf4;
  border: 1px solid #d1fae5;
  border-radius: 8px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.fcp-info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #065f46;
}

// ── Product Section ─────────────────────────────────────────────────────────
.fc-product-section {
  background: #fff;
  border: 1px solid #e8edf2;
  border-radius: 10px;
  overflow: hidden;
}

.fps-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #f8fafc;
  border-bottom: 1px solid #e8edf2;
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.fps-count {
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 4px;
}

.fc-product-table {
  :deep(.el-table__header-wrapper th) { background: #f8fafc !important; }
}

// ── Utils ─────────────────────────────────────────────────────────────────
.code-text {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 11px;
  color: #1e3a5f;
  &.small { font-size: 10px; }
  &.purple { color: #6366f1; }
}
.mono {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 11px;
}
.text-gray { color: #94a3b8; }

.device-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}
.opt-name { font-weight: 600; color: #1e293b; font-size: 13px; }
.opt-status {
  font-size: 11px;
  font-weight: 600;
  &.s-0 { color: #94a3b8; }
  &.s-1 { color: #059669; }
  &.s-2 { color: #d97706; }
}
</style>
