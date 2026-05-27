<template>
  <dialog-modal
    v-model="visible"
    title="设备配置"
    :subtitle="config?.productionNo || config?.packageCode || ''"
    width="640px"
    :loading="loading"
    :show-footer="false"
    @modal-close="visible = false"
    @modal-confirm="handleConfirm">
    <div v-loading="loading" class="dcfg-body">
      <!-- 工单基本信息 -->
      <div class="dcfg-meta" v-if="config">
        <div class="dcfg-meta__grid">
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">订单编号</span>
            <span class="dcfg-meta__value mono">{{ config.orderCode || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">数据包编号</span>
            <span class="dcfg-meta__value mono">{{ config.packageCode || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">生产批号</span>
            <span class="dcfg-meta__value mono">{{ config.productionNo || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">是否加急</span>
            <el-tag v-if="config.isUrgent" size="small" type="danger" effect="plain">加急</el-tag>
            <span v-else class="dcfg-meta__value">普通</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">产品标识</span>
            <span class="dcfg-meta__value">{{ config.productMark || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">产品数量</span>
            <span class="dcfg-meta__value">{{ config.packQuantity }} 件</span>
          </div>
        </div>
      </div>

      <!-- 步骤指示器 -->
      <div class="dcfg-steps">
        <div
          v-for="(step, idx) in steps"
          :key="step.value"
          class="dcfg-step"
          :class="{
            'is-done': currentStep > step.value,
            'is-active': currentStep === step.value,
          }">
          <div class="dcfg-step__dot">
            <svg v-if="currentStep > step.value" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <span class="dcfg-step__label">{{ step.label }}</span>
        </div>
        <div class="dcfg-step__line" :style="{ width: lineWidth }"></div>
      </div>

      <!-- 步骤1：选择打印机 -->
      <div v-show="currentStep === 1" class="dcfg-step-content">
        <div class="dcfg-section-title">选择打印机</div>
        <el-select
          v-model="selectedPrinterId"
          placeholder="请选择一台打印机"
          filterable
          size="large"
          class="dcfg-printer-select">
          <template #prefix>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 4px">
              <rect x="6" y="2" width="12" height="6" rx="2" />
              <path d="M6 20H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="6" rx="1" />
            </svg>
          </template>
          <el-option
            v-for="p in printerList"
            :key="p.id"
            :label="p.deviceName"
            :value="p.id"
            :disabled="p.status !== 1">
            <div class="dcfg-printer-opt">
              <span class="dcfg-printer-opt__name">{{ p.deviceName }}</span>
              <span class="dcfg-printer-opt__no">{{ p.deviceNo }}</span>
              <el-tag size="small" :type="p.status === 1 ? 'success' : 'info'" effect="plain">
                {{ p.statusName }}
              </el-tag>
            </div>
          </el-option>
          <template #empty>
            <span style="padding: 8px 0; color: #94a3b8; font-size: 12px">暂无可用打印机</span>
          </template>
        </el-select>
        <div class="dcfg-step-footer">
          <el-button @click="visible = false">取消</el-button>
          <el-button type="primary" :disabled="!selectedPrinterId" @click="currentStep = 2">
            下一步：填写批号 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 步骤2：填写批号并提交 -->
      <div v-show="currentStep === 2" class="dcfg-step-content">
        <div class="dcfg-section-title">填写生产信息</div>
        <el-form label-position="top" class="dcfg-form">
          <el-form-item label="生产批号" required>
            <div class="dcfg-batch-row">
              <el-input
                v-model="form.productionNo"
                placeholder="请输入或自动生成生产批号"
                clearable
                size="large"
                class="dcfg-batch-input" />
              <el-button size="large" @click="handleAutoGen" :loading="autoGenLoading">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-3.1" />
                </svg>
                自动生成
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="原材料批号（选填）">
            <el-input
              v-model="form.materialBatchNo"
              placeholder="请输入原材料批号"
              clearable />
          </el-form-item>
        </el-form>
        <div class="dcfg-step-footer">
          <el-button @click="currentStep = 1"><el-icon><ArrowLeft /></el-icon>返回</el-button>
          <el-button type="primary" :disabled="!form.productionNo" :loading="submitLoading" @click="handleSubmit">
            确认提交
          </el-button>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowRight, ArrowLeft } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import type { DeviceConfigVO, PrinterVO } from '@/api/production'

const props = defineProps<{ modelValue: boolean; id: number | null }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const submitLoading = ref(false)
const autoGenLoading = ref(false)

const currentStep = ref(1)
const steps = [
  { value: 1, label: '选择打印机' },
  { value: 2, label: '填写批号' },
]

const lineWidth = computed(() => {
  return currentStep.value === 1 ? '0%' : '50%'
})

const config = ref<DeviceConfigVO | null>(null)
const printerList = ref<PrinterVO[]>([])
const selectedPrinterId = ref<number | null>(null)

const selectedPrinter = computed(() =>
  printerList.value.find(p => p.id === selectedPrinterId.value) ?? null
)

const form = reactive({
  productionNo: '',
  materialBatchNo: '',
})

const delay = (ms = 400) => new Promise<void>(r => setTimeout(r, ms))

const MOCK_CONFIG: Record<number, DeviceConfigVO> = {
  1: { id: 1, productionNo: '20260513000001-1', orderCode: '20260513000001', packageCode: '20260513000001-PKG-1', packageSeq: 1, patientName: '张伟', doctorName: '王医生', hospitalName: '上海市第一人民医院', productMark: '定制式3D打印种植导板', packQuantity: 2, isUrgent: 1, status: 3010, statusName: '设计完成', deviceId: null, deviceNo: null, deviceName: null, productionNo2: null, materialBatchNo: null, productList: [{ productName: '定制式3D打印种植导板', specName: 'L号', materialName: '光敏树脂', quantity: 2 }] },
  2: { id: 2, productionNo: '20260513000002-1', orderCode: '20260513000002', packageCode: '20260513000002-PKG-1', packageSeq: 1, patientName: '赵丽', doctorName: '李医生', hospitalName: '广州医科大学附属第一医院', productMark: '正畸托槽定位器', packQuantity: 1, isUrgent: 0, status: 3020, statusName: '待打印', deviceId: null, deviceNo: null, deviceName: null, productionNo2: '20260513000002-1', materialBatchNo: null, productList: [{ productName: '正畸托槽定位器', specName: 'M号', materialName: '光敏树脂', quantity: 1 }] },
  3: { id: 3, productionNo: '20260513000003-1', orderCode: '20260513000003', packageCode: '20260513000003-PKG-1', packageSeq: 1, patientName: '孙杰', doctorName: '张医生', hospitalName: '中山大学附属第一医院', productMark: '骨折复位固定板', packQuantity: 1, isUrgent: 1, status: 3030, statusName: '打印中', deviceId: 1, deviceNo: 'PRINTER-001', deviceName: '3D打印机A', productionNo2: '20260513000003-1', materialBatchNo: 'MAT-202605-003', productList: [{ productName: '骨折复位固定板', specName: 'S号', materialName: 'PLA', quantity: 1 }] },
  4: { id: 4, productionNo: '20260512000001-1', orderCode: '20260512000001', packageCode: '20260512000001-PKG-1', packageSeq: 1, patientName: '刘洋', doctorName: '赵医生', hospitalName: '武汉大学口腔医院', productMark: '全口义齿蜡型', packQuantity: 1, isUrgent: 0, status: 3040, statusName: '打印完成', deviceId: 2, deviceNo: 'PRINTER-002', deviceName: '3D打印机B', productionNo2: '20260512000001-1', materialBatchNo: null, productList: [{ productName: '全口义齿蜡型', specName: '标准', materialName: '光敏树脂', quantity: 1 }] },
  5: { id: 5, productionNo: '20260511000001-1', orderCode: '20260511000001', packageCode: '20260511000001-PKG-1', packageSeq: 1, patientName: '王芳', doctorName: '陈医生', hospitalName: '复旦大学附属中山医院', productMark: '骨科复位板', packQuantity: 2, isUrgent: 0, status: 3050, statusName: '后处理', deviceId: 1, deviceNo: 'PRINTER-001', deviceName: '3D打印机A', productionNo2: '20260511000001-1', materialBatchNo: 'MAT-202605-005', productList: [{ productName: '骨科复位板（大腿）', specName: 'L号', materialName: 'PLA', quantity: 2 }] },
  6: { id: 6, productionNo: '20260510000001-1', orderCode: '20260510000001', packageCode: '20260510000001-PKG-1', packageSeq: 1, patientName: '李明', doctorName: '周医生', hospitalName: '北京协和医院', productMark: '牙冠修复体', packQuantity: 1, isUrgent: 0, status: 3060, statusName: '打包', deviceId: 3, deviceNo: 'PRINTER-003', deviceName: '3D打印机C', productionNo2: '20260510000001-1', materialBatchNo: null, productList: [{ productName: '牙冠修复体', specName: '标准', materialName: '光敏树脂', quantity: 1 }] },
  7: { id: 7, productionNo: '20260509000001-1', orderCode: '20260509000001', packageCode: '20260509000001-PKG-1', packageSeq: 1, patientName: '陈刚', doctorName: '吴医生', hospitalName: '南京鼓楼医院', productMark: '膝关节置换导板', packQuantity: 1, isUrgent: 1, status: 3070, statusName: '入库', deviceId: 2, deviceNo: 'PRINTER-002', deviceName: '3D打印机B', productionNo2: '20260509000001-1', materialBatchNo: 'MAT-202605-007', productList: [{ productName: '膝关节置换导板', specName: 'M号', materialName: '光敏树脂', quantity: 1 }] },
}

const MOCK_PRINTERS: PrinterVO[] = [
  { id: 1, deviceNo: 'PRINTER-001', deviceName: '3D打印机A', status: 1, statusName: '可使用' },
  { id: 2, deviceNo: 'PRINTER-002', deviceName: '3D打印机B', status: 2, statusName: '使用中' },
  { id: 3, deviceNo: 'PRINTER-003', deviceName: '3D打印机C', status: 0, statusName: '离线' },
  { id: 4, deviceNo: 'PRINTER-004', deviceName: '3D打印机D', status: 1, statusName: '可使用' },
]

const loadData = async () => {
  if (!props.id) return
  loading.value = true
  await delay()
  config.value = MOCK_CONFIG[props.id] ?? MOCK_CONFIG[1]
  printerList.value = MOCK_PRINTERS
  if (config.value?.deviceId) {
    selectedPrinterId.value = config.value.deviceId
  }
  if (config.value?.productionNo2) {
    form.productionNo = config.value.productionNo2
  }
  if (config.value?.materialBatchNo) {
    form.materialBatchNo = config.value.materialBatchNo
  }
  loading.value = false
}

const handleAutoGen = async () => {
  autoGenLoading.value = true
  await delay(600)
  const prefix = config.value?.productionNo?.split('-').slice(0, -1).join('-') || `MOCK-${Date.now()}`
  const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12)
  form.productionNo = `${prefix}-${ts}`
  autoGenLoading.value = false
}

const handleSubmit = async () => {
  if (!selectedPrinterId.value || !form.productionNo) return
  submitLoading.value = true
  await delay(800)
  ElMessage.success('设备配置成功')
  emit('success')
  visible.value = false
  submitLoading.value = false
}

const handleConfirm = () => {
  handleSubmit()
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    currentStep.value = 1
    selectedPrinterId.value = null
    form.productionNo = ''
    form.materialBatchNo = ''
    loadData()
  }
})

watch(visible, (val) => { if (!val) emit('update:modelValue', false) })
</script>

<style scoped lang="scss">
@use '@/assets/style/dialogLeftRight.scss' as *;

.dcfg-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
}

// ── Meta Info ──────────────────────────────────────────────────────────────
.dcfg-meta {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 16px;
}

.dcfg-meta__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px 12px;
}

.dcfg-meta__item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 24px;
}

.dcfg-meta__label {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  flex-shrink: 0;
  min-width: 72px;
}

.dcfg-meta__value {
  color: #1e293b;
  font-weight: 600;
  flex: 1;
  word-break: break-all;

  &.mono {
    font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
    font-size: 11px;
  }
}

// ── Step Indicator ─────────────────────────────────────────────────────────
.dcfg-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 4px 0;
}

.dcfg-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  position: relative;
  z-index: 1;

  &__dot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid #e2e8f0;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    color: #94a3b8;
    transition: all 0.25s;
  }

  &__label {
    font-size: 11px;
    font-weight: 600;
    color: #94a3b8;
    white-space: nowrap;
  }

  &__line {
    position: absolute;
    top: 20px;
    left: 25%;
    height: 2px;
    width: 50%;
    background: #0ea5e9;
    border-radius: 1px;
    transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    z-index: 0;
  }

  &.is-done {
    .dcfg-step__dot {
      background: #10b981;
      border-color: #10b981;
      color: #fff;
    }
    .dcfg-step__label { color: #10b981; }
  }

  &.is-active {
    .dcfg-step__dot {
      background: #0ea5e9;
      border-color: #0ea5e9;
      color: #fff;
      box-shadow: 0 0 0 5px rgba(14, 165, 233, 0.15);
    }
    .dcfg-step__label { color: #0ea5e9; font-weight: 700; }
  }
}

// ── Section Title ─────────────────────────────────────────────────────────
.dcfg-section-title {
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 10px;
}

// ── Step Content ───────────────────────────────────────────────────────────
.dcfg-step-content {
  animation: fadeSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

// ── Printer List ───────────────────────────────────────────────────────────
.dcfg-printer-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
}

.dcfg-printer-opt {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;

  &__name {
    font-weight: 600;
    color: #1e293b;
    flex: 1;
  }

  &__no {
    font-size: 11px;
    color: #94a3b8;
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    flex-shrink: 0;
  }
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;

  &.s-0 { background: #94a3b8; }
  &.s-1 { background: #10b981; }
  &.s-2 { background: #f59e0b; }
}

// ── Form ───────────────────────────────────────────────────────────────────
.dcfg-form {
  .el-form-item { margin-bottom: 4px; }
}

.dcfg-batch-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.dcfg-batch-input {
  flex: 1;
}

// ── Step Footer ─────────────────────────────────────────────────────────────
.dcfg-step-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

// ── Empty ─────────────────────────────────────────────────────────────────
.dcfg-empty {
  text-align: center;
  padding: 24px;
  color: #94a3b8;
  font-size: 13px;
}
</style>
