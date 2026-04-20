<template>
  <dialog-modal v-model="visible" :title="workorder ? '工单详情' : '加载中…'" :subtitle="workorder?.orderCode || ''"
    width="860px" @modal-close="visible = false">
    <div class="dwd-root" v-if="workorder">
      <!-- 01 基本信息 -->
      <div class="dwd-section">
        <div class="dwd-section-header">
          <span class="dwd-section-num">01</span>
          <span class="dwd-section-title">基本信息</span>
          <el-tag size="small" :type="statusTagType(workorder.status)" effect="light">
            {{ workorder.statusName }}
          </el-tag>
          <el-tag size="small" type="info" effect="plain">{{ workorder.phaseName }}</el-tag>
          <span class="dwd-section-line"></span>
        </div>
        <div class="dwd-fields-grid">
          <div class="dwd-field">
            <span class="dwd-field-label">订单类型</span>
            <span class="dwd-field-value">
              <el-tag size="small" :type="workorder.orderType === 1 ? 'primary' : 'warning'" effect="plain">
                {{ workorder.orderTypeName }}
              </el-tag>
            </span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">业务类型</span>
            <span class="dwd-field-value">{{ workorder.businessTypeName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">提单机构</span>
            <span class="dwd-field-value">{{ workorder.orgName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">操作员</span>
            <span class="dwd-field-value">{{ workorder.operatorName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">设计师</span>
            <span class="dwd-field-value">{{ workorder.designerName || '—' }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">联系电话</span>
            <span class="dwd-field-value">{{ workorder.operatorPhone || '—' }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">期望交付</span>
            <span class="dwd-field-value">{{ workorder.expectedDeliveryDate || '—' }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">开始设计</span>
            <span class="dwd-field-value">{{ workorder.designStartTime || '—' }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">创建时间</span>
            <span class="dwd-field-value">{{ workorder.createTime || '—' }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">实体交付</span>
            <span class="dwd-field-value">
              <el-tag v-if="workorder.needsPhysicalDelivery === 1" size="small" type="success" effect="plain">是</el-tag>
              <span v-else class="text-muted">否</span>
            </span>
          </div>
        </div>
        <!-- 驳回原因 -->
        <div v-if="workorder.rejectReason" class="dwd-reject-alert">
          <el-icon class="dwd-reject-icon"><WarningFilled /></el-icon>
          <div>
            <div class="dwd-reject-title">驳回原因</div>
            <div class="dwd-reject-msg">{{ workorder.rejectReason }}</div>
          </div>
        </div>
      </div>

      <!-- 02 患者信息 -->
      <div class="dwd-section">
        <div class="dwd-section-header">
          <span class="dwd-section-num">02</span>
          <span class="dwd-section-title">患者信息</span>
          <span class="dwd-section-line"></span>
        </div>
        <div class="dwd-fields-grid">
          <div class="dwd-field">
            <span class="dwd-field-label">患者姓名</span>
            <span class="dwd-field-value">{{ workorder.patientName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">性别/年龄</span>
            <span class="dwd-field-value">{{ workorder.patientGenderName }} · {{ workorder.patientAge }}岁</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">医生</span>
            <span class="dwd-field-value">{{ workorder.doctorName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">科室</span>
            <span class="dwd-field-value">{{ workorder.hospitalDeptName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">医院</span>
            <span class="dwd-field-value">{{ workorder.hospitalName }}</span>
          </div>
          <div class="dwd-field">
            <span class="dwd-field-label">地区</span>
            <span class="dwd-field-value">{{ workorder.fullAreaName || workorder.areaName || '—' }}</span>
          </div>
        </div>
        <!-- 加急/邮寄标签 -->
        <div class="dwd-flag-row" v-if="workorder.isUrgent === 1 || workorder.isPostal === 1">
          <el-tag v-if="workorder.isUrgent === 1" size="small" type="danger" effect="light" class="dwd-flag-tag">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
              style="margin-right:4px;vertical-align:middle">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>加急
          </el-tag>
          <el-tag v-if="workorder.isPostal === 1" size="small" type="success" effect="light" class="dwd-flag-tag">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
              style="margin-right:4px;vertical-align:middle">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>邮寄
          </el-tag>
          <span v-if="workorder.isPostal === 1 && workorder.postalAddress" class="dwd-flag-address">
            {{ workorder.postalAddress }}
          </span>
        </div>
      </div>

      <!-- 03 重建项目 -->
      <div class="dwd-section" v-if="workorder.rebuildProjectList && workorder.rebuildProjectList.length > 0">
        <div class="dwd-section-header">
          <span class="dwd-section-num">03</span>
          <span class="dwd-section-title">重建项目</span>
          <span class="dwd-section-badge">{{ workorder.rebuildProjectList.length }}</span>
          <span class="dwd-section-line"></span>
        </div>
        <div class="dwd-items-grid">
          <div v-for="(item, idx) in workorder.rebuildProjectList" :key="idx" class="dwd-item-card">
            <div class="dwd-item-top">
              <div class="dwd-item-meta">
                <span class="dwd-item-part">{{ item.bodyPartName }}</span>
                <span class="dwd-item-sep">/</span>
                <span class="dwd-item-name">{{ item.projectName }}</span>
              </div>
            </div>
            <div class="dwd-item-category" v-if="item.categoryName">{{ item.categoryName }}</div>
            <div class="dwd-item-req" v-if="item.formingRequirement">
              <span class="dwd-item-req-label">成型要求：</span>{{ item.formingRequirement }}
            </div>
            <div class="dwd-item-req" v-if="item.otherRequirement">
              <span class="dwd-item-req-label">其他要求：</span>{{ item.otherRequirement }}
            </div>
          </div>
        </div>
      </div>

      <!-- 04 提交校验 -->
      <div class="dwd-section" v-if="workorder.submitCheck">
        <div class="dwd-section-header">
          <span class="dwd-section-num">04</span>
          <span class="dwd-section-title">提交就绪状态</span>
          <span class="dwd-section-line"></span>
        </div>
        <div class="dwd-check-list">
          <div v-for="check in submitCheckItems" :key="check.key" class="dwd-check-item"
            :class="{ 'is-pass': check.pass, 'is-fail': !check.pass }">
            <el-icon class="dwd-check-icon">
              <CircleCheckFilled v-if="check.pass" />
              <CircleCloseFilled v-else />
            </el-icon>
            <span class="dwd-check-label">{{ check.label }}</span>
          </div>
        </div>
        <div v-if="workorder.submitCheck.blockReason" class="dwd-block-reason">
          <el-icon color="#e6a23c"><InfoFilled /></el-icon>
          <span>{{ workorder.submitCheck.blockReason }}</span>
        </div>
      </div>
    </div>

    <div v-else-if="loading" class="dwd-loading">
      <el-icon class="is-loading" :size="24" color="#818cf8"><Loading /></el-icon>
    </div>

    <template #footer-btn>
      <el-button @click="visible = false">关闭</el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import dialogModal from '@/components/dialogModal.vue'
import { ElTag, ElButton, ElIcon, ElMessage } from 'element-plus'
import {
  WarningFilled, CircleCheckFilled, CircleCloseFilled, InfoFilled, Loading,
} from '@element-plus/icons-vue'
import { designWorkorderDetail, type DesignWorkorderDetailVO } from '@/api/design'

defineOptions({ name: 'DesignWorkorderDetailDialog' })

const props = defineProps<{
  modelValue: boolean
  workorderId: number | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'close'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const workorder = ref<DesignWorkorderDetailVO | null>(null)

watch(() => props.modelValue, async (val) => {
  if (val && props.workorderId) {
    loading.value = true
    workorder.value = null
    try {
      const res = await designWorkorderDetail(props.workorderId)
      workorder.value = res as any
    } catch {
      ElMessage.error('加载工单详情失败')
    } finally {
      loading.value = false
    }
  } else {
    workorder.value = null
  }
})

const statusTagType = (status: number): '' | 'info' | 'warning' | 'danger' | 'success' => {
  switch (status) {
    case 2010: return 'info'
    case 2020: return 'warning'
    case 2040: return ''
    case 2060: return 'danger'
    default: return 'info'
  }
}

const submitCheckItems = computed(() => {
  if (!workorder.value?.submitCheck) return []
  const sc = workorder.value.submitCheck
  return [
    { key: 'hasPackage', label: '已上传数据包', pass: sc.hasPackage },
    { key: 'hasPrintInfo', label: '已完善打印信息', pass: sc.hasPrintInfo },
    { key: 'hasInstruction', label: '已生成指令单', pass: sc.hasInstruction },
    { key: 'hasDrawing', label: '已生成图纸', pass: sc.hasDrawing },
    { key: 'hasModel', label: '已上传可视化模型', pass: sc.hasModel },
    { key: 'hasReport', label: '已上传设计报告', pass: sc.hasReport },
  ]
})
</script>

<style scoped>
.dwd-root {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  color: #1e293b;
}

.dwd-section {
  padding: 10px 5px;
  animation: sectionSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.dwd-section:nth-child(1) { animation-delay: 0.05s; }
.dwd-section:nth-child(2) { animation-delay: 0.12s; }
.dwd-section:nth-child(3) { animation-delay: 0.19s; }
.dwd-section:nth-child(4) { animation-delay: 0.26s; }

.dwd-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.dwd-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.dwd-section-num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  color: #818cf8;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.dwd-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.dwd-section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
}

.dwd-section-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #818cf8;
  color: #fff;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}

.dwd-fields-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  padding: 0;
}

.dwd-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dwd-field-label {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dwd-field-value {
  font-size: 13px;
  color: #1e293b;
  font-weight: 500;
  word-break: break-all;
  transition: color 0.15s;
}

.dwd-flag-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 4px 4px;
  flex-wrap: wrap;
}

.dwd-flag-tag {
  display: inline-flex;
  align-items: center;
}

.dwd-flag-address {
  font-size: 12px;
  color: #6b7280;
  padding: 2px 8px;
  background: #f1f5f9;
  border-radius: 20px;
}

.dwd-reject-alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 12px;
  padding: 10px 14px;
  background: #fff1f2;
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
}

.dwd-reject-icon {
  color: #ef4444;
  font-size: 16px;
  flex-shrink: 0;
  margin-top: 1px;
}

.dwd-reject-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #991b1b;
  margin-bottom: 3px;
}

.dwd-reject-msg {
  font-size: 12.5px;
  color: #7f1d1d;
  line-height: 1.5;
}

.dwd-items-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 4px;
}

.dwd-item-card {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 14px;
  transition: all 0.2s ease;
}

.dwd-item-card:hover {
  border-color: #0f766e;
  box-shadow: 0 2px 8px rgba(15, 118, 110, 0.1);
  transform: translateY(-1px);
}

.dwd-item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.dwd-item-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  flex-wrap: wrap;
}

.dwd-item-part {
  font-size: 11px;
  color: #64748b;
  background: #e0f2fe;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.dwd-item-sep {
  color: #cbd5e1;
  font-size: 11px;
}

.dwd-item-name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.dwd-item-category {
  font-size: 11.5px;
  color: #64748b;
  margin-bottom: 2px;
}

.dwd-item-req {
  font-size: 11.5px;
  color: #94a3b8;
  padding-top: 6px;
  border-top: 1px dashed #e2e8f0;
  margin-top: 4px;
  line-height: 1.5;
}

.dwd-item-req-label {
  font-weight: 600;
  color: #64748b;
}

.dwd-check-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 0 4px;
}

.dwd-check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  transition: all 0.15s;
}

.dwd-check-item.is-pass {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.dwd-check-item.is-fail {
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.dwd-check-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.is-pass .dwd-check-icon {
  color: #16a34a;
}

.is-fail .dwd-check-icon {
  color: #dc2626;
}

.dwd-check-label {
  font-size: 12.5px;
  font-weight: 500;
}

.is-pass .dwd-check-label {
  color: #166534;
}

.is-fail .dwd-check-label {
  color: #991b1b;
}

.dwd-block-reason {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 14px;
  background: #fef3c7;
  border-radius: 8px;
  font-size: 13px;
  color: #92400e;
}

.dwd-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}

.text-muted {
  color: #94a3b8;
}

@keyframes sectionSlideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
