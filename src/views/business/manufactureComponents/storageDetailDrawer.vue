<template>
  <dialog-modal
    v-model="visible"
    title="仓储详情"
    :subtitle="detail?.recordNo || ''"
    width="960px"
    :show-footer="false"
    @modal-close="visible = false">

    <div v-if="detail" style="display:flex;gap:20px;align-items:flex-start;padding:0 8px 8px">
      <!-- 左侧信息 -->
      <div style="width:220px;flex-shrink:0">
        <div class="dwd-pt-card">
          <div class="dwd-pt-avatar"><span>{{ detail.patientName?.charAt(0) || '?' }}</span></div>
          <div class="dwd-pt-meta">
            <div class="dwd-pt-name">{{ detail.patientName }}</div>
            <div class="dwd-pt-tags">
              <span class="dwd-pt-tag">{{ detail.hospitalName?.slice(0, 6) || '—' }}</span>
            </div>
          </div>
        </div>

        <div class="dwd-order-grid" style="margin-top:12px">
          <div class="dwd-order-grid__label">流转卡编号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.recordNo || '—' }}</div>
          <div class="dwd-order-grid__label">订单编号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.orderNo || '—' }}</div>
          <div class="dwd-order-grid__label">数据包编号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.designPackageCode || '—' }}</div>
          <div class="dwd-order-grid__label">生产批号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.productionBatchNo || '—' }}</div>
          <div class="dwd-order-grid__label">原材料批号</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.materialBatchNo || '—' }}</div>
          <div class="dwd-order-grid__label">医院</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.hospitalName || '—' }}</div>
          <div class="dwd-order-grid__label">科室</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.hospitalDeptName || '—' }}</div>
          <div class="dwd-order-grid__label">医生</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.doctorName || '—' }}</div>
          <div class="dwd-order-grid__label">期望交付</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.expectedDeliveryDate?.replace('T', ' ') || '—' }}</div>
          <div class="dwd-order-grid__label">加工中心</div>
          <div class="dwd-order-grid__value dwd-order-grid__value--mono">{{ detail.processingCenterName || '—' }}</div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:14px">
          <div class="wh-stat-chip">
            <span class="wh-stat-chip__num">{{ detail.totalCount }}</span>
            <span class="wh-stat-chip__label">总数</span>
          </div>
          <div class="wh-stat-chip wh-stat-chip--pending">
            <span class="wh-stat-chip__num">{{ detail.pendingWarehouseInCount }}</span>
            <span class="wh-stat-chip__label">待入库</span>
          </div>
          <div class="wh-stat-chip wh-stat-chip--in">
            <span class="wh-stat-chip__num">{{ detail.warehousedCount }}</span>
            <span class="wh-stat-chip__label">已入库</span>
          </div>
          <div class="wh-stat-chip wh-stat-chip--out">
            <span class="wh-stat-chip__num">{{ detail.warehouseOutCount }}</span>
            <span class="wh-stat-chip__label">已出库</span>
          </div>
        </div>
      </div>

      <!-- 右侧产品列表 -->
      <div style="flex:1;min-width:0;padding-top: 10px">
        <div style="font-size:13px;font-weight:600;color:#374151;margin-bottom:10px">
          产品列表
          <span style="font-size:12px;font-weight:400;color:#64748b;margin-left:6px">{{ detail.products?.length }} 件</span>
        </div>
        <div class="dprod-list">
          <div v-for="p in detail.products" :key="p.id" class="dprod-card">
            <div class="dprod-card__top">
              <div class="dprod-card__main">
                <span class="dprod-card__no">{{ p.productNo }}</span>
                <span class="dprod-card__name">{{ p.productName }}</span>
              </div>
              <el-tag v-if="p.status === 'warehoused'" size="small" type="success" effect="plain">已入库</el-tag>
              <el-tag v-else-if="p.status === 'warehouse_out'" size="small" type="info" effect="plain">已出库</el-tag>
              <el-tag v-else size="small" effect="plain">待入库</el-tag>
            </div>
            <div class="dprod-card__attrs">
              <span v-if="p.specName"><label>规格</label>{{ p.specName }}</span>
              <span v-if="p.materialName"><label>材质</label>{{ p.materialName }}</span>
              <span v-if="p.colorName"><label>颜色</label>{{ p.colorName }}</span>
              <span v-if="p.certNo"><label>注册证号</label>{{ p.certNo }}</span>
              <span v-if="p.udiCode"><label>UDI码</label>{{ p.udiCode }}</span>
              <span v-if="p.fileName"><label>文件名</label>{{ p.fileName }}</span>
            </div>
            <div class="dprod-card__times">
              <span v-if="p.warehouseInTime">入库：{{ p.warehouseInTime }}</span>
              <span v-if="p.warehouseOutTime">出库：{{ p.warehouseOutTime }}</span>
            </div>
          </div>
          <div v-if="!detail.products?.length" class="dprod-list__empty">暂无产品</div>
        </div>
      </div>
    </div>

    <div v-else style="text-align:center;padding:60px 0">
      <el-icon class="is-loading" size="24"><Loading /></el-icon>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import { getWarehouseDetail, type WarehouseDetailVO } from '@/api/warehouse'

const props = defineProps<{ modelValue: boolean; recordId: number | null }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'refresh'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const detail = ref<WarehouseDetailVO | null>(null)

watch(() => props.modelValue, async (val) => {
  if (!val || !props.recordId) return
  detail.value = null
  const res = await getWarehouseDetail(props.recordId) as any
  detail.value = res
})
</script>

<style scoped lang="scss">
@use '@/assets/style/dialogLeftRight.scss' as *;

.dwd-pt-card {
  margin: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 14px;
  margin-bottom: 14px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(14, 165, 233, 0.15) 0%, transparent 70%);
    pointer-events: none;
  }
}

.dwd-pt-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.5px;
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.3);
}

.dwd-pt-meta { flex: 1; min-width: 0; }

.dwd-pt-name {
  font-size: 14px;
  font-weight: 800;
  color: #1e293b;
  letter-spacing: 0.3px;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dwd-pt-tags { display: flex; align-items: center; gap: 3px; }

.dwd-pt-tag {
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
}

.dwd-order-grid {
  padding: 0 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0;
  margin-bottom: 14px;
}

.dwd-order-grid__label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  padding: 6px 0;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  &:nth-last-child(-n+2) { border-bottom: none; }
}

.dwd-order-grid__value {
  padding: 6px 8px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  &:nth-last-child(-n+2) { border-bottom: none; }
}

.dwd-order-grid__value--mono {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wh-stat-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 10px;
  border-radius: 8px;
  background: #f1f5f9;
  min-width: 52px;
}
.wh-stat-chip--pending { background: #fef3c7; }
.wh-stat-chip--in { background: #dcfce7; }
.wh-stat-chip--out { background: #e0f2fe; }
.wh-stat-chip__num { font-size: 18px; font-weight: 700; line-height: 1.2; color: #1e293b; }
.wh-stat-chip__label { font-size: 11px; color: #64748b; margin-top: 2px; }

.dprod-list { display: flex; flex-direction: column; gap: 8px; max-height: 500px; overflow-y: auto; padding-top: 8px; }
.dprod-list__empty { text-align: center; padding: 32px; color: #94a3b8; font-size: 13px; }

.dprod-card {
  border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px;
  background: #fff; transition: box-shadow 0.15s;
}
.dprod-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

.dprod-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.dprod-card__main { display: flex; flex-direction: column; gap: 2px; }
.dprod-card__no { font-size: 13px; font-weight: 600; color: #1e293b; }
.dprod-card__name { font-size: 12px; color: #64748b; }

.dprod-card__attrs {
  display: flex; flex-wrap: wrap; gap: 4px 14px;
  font-size: 12px; color: #475569; margin-bottom: 6px;
}
.dprod-card__attrs label { color: #94a3b8; margin-right: 3px; }

.dprod-card__times { display: flex; gap: 12px; font-size: 11px; color: #94a3b8; }
</style>
