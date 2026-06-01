<template>
  <dialog-modal
    v-model="visible"
    title="设备配置"
    :subtitle="config?.recordNo || ''"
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
            <span class="dcfg-meta__label">流转卡编号</span>
            <span class="dcfg-meta__value mono">{{ config.recordNo || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">数据包编号</span>
            <span class="dcfg-meta__value mono">{{ config.designPackageCode || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">生产批号</span>
            <span class="dcfg-meta__value mono">{{ config.productionBatchNo || '—' }}</span>
          </div>
          <div class="dcfg-meta__item">
            <span class="dcfg-meta__label">当前打印机</span>
            <span class="dcfg-meta__value mono">{{ config.printDeviceName || '未分配' }}</span>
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
            :disabled="p.status !== 0">
            <div class="dcfg-printer-opt">
              <span class="dcfg-printer-opt__name">{{ p.deviceName }}</span>
              <span class="dcfg-printer-opt__no">{{ p.deviceNo }}</span>
              <el-tag size="small" :type="p.status === 0 ? 'success' : 'danger'" effect="plain">
                {{ p.statusName || (p.status === 0 ? '空闲' : '占用') }}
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
import { getDeviceConfig, getPrinterList, generateBatchNo, assignDevice, submitBatchNo } from '@/api/production'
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

const form = reactive({
  productionNo: '',
  materialBatchNo: '',
})

const loadData = async () => {
  if (!props.id) return
  loading.value = true
  try {
    const [cfgRes, printerRes] = await Promise.all([
      getDeviceConfig(props.id),
      getPrinterList(),
    ])
    config.value = (cfgRes as any).data ?? cfgRes
    const groups = (printerRes as any).data ?? printerRes
    printerList.value = Array.isArray(groups)
      ? groups.flatMap((g: any) => g.printers ?? [])
      : []
    if (config.value?.printDeviceId) selectedPrinterId.value = config.value.printDeviceId
    if (config.value?.productionBatchNo) form.productionNo = config.value.productionBatchNo
  } finally {
    loading.value = false
  }
}

const handleAutoGen = async () => {
  if (!props.id) return
  autoGenLoading.value = true
  try {
    const res = await generateBatchNo(props.id)
    form.productionNo = (res as any).data ?? res
  } finally {
    autoGenLoading.value = false
  }
}

const handleSubmit = async () => {
  if (!props.id || !selectedPrinterId.value || !form.productionNo) return
  submitLoading.value = true
  try {
    await assignDevice(props.id, { deviceId: selectedPrinterId.value })
    await submitBatchNo(props.id, {
      productionBatchNo: form.productionNo,
      materialBatchNo: form.materialBatchNo || undefined,
    })
    ElMessage.success('设备配置成功')
    emit('success')
    visible.value = false
  } finally {
    submitLoading.value = false
  }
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

  &.s-0 { background: #ef4444; }
  &.s-1 { background: #10b981; }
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
