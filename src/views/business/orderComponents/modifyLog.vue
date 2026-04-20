<template>
  <div class="panel-flex-1">
    <el-card class="list-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="card-title">修改历史</div>
        </div>
      </template>
      <el-table :data="modifyLogList" v-loading="loading" stripe
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 600 }">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="orderCode" label="订单编号" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="order-code-text">{{ row.orderCode }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="fieldLabel" label="修改字段" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info" effect="plain">{{ row.fieldLabel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="oldValue" label="修改前" show-overflow-tooltip />
        <el-table-column prop="newValue" label="修改后" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="text-new-value">{{ row.newValue }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="modifierName" label="修改人" align="center" />
        <el-table-column prop="createTime" label="修改时间" />
      </el-table>
      <page-box :current-page="pager.currentPage" :page-size="pager.pageSize" :total-count="pager.totalCount"
        @current-change="handlePageChange" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import pageBox from '@/components/pageBox.vue'
import {
  orderModifyLogs,
  type ModifyLogRecordVO,
  type ModifyLogQuery,
} from '@/api/order'
import type { ModifyLogEmits } from './types'

defineOptions({ name: 'OrderModifyLog' })

const emit = defineEmits<ModifyLogEmits>()

const loading = ref(false)
const modifyLogList = ref<ModifyLogRecordVO[]>([])

const pager = reactive({
  currentPage: 1,
  pageSize: 10,
  totalCount: 0,
})

// ── 数据加载 ──────────────────────────────────────────────────────────

const fetchList = async () => {
  loading.value = true
  try {
    const params: ModifyLogQuery = {
      pageNum: pager.currentPage,
      pageSize: pager.pageSize,
    }
    const res = await orderModifyLogs(params, 0)
    modifyLogList.value = res.records
    pager.totalCount = res.total
  } catch {
    ElMessage.error('加载修改留痕列表失败')
  } finally {
    loading.value = false
  }
}

// ── 分页 ──────────────────────────────────────────────────────────────

const handlePageChange = (page: number) => {
  pager.currentPage = page
  fetchList()
}

// ── 暴露 ─────────────────────────────────────────────────────────────

defineExpose({ fetchList })

onMounted(() => {
  fetchList()
})
</script>

<style lang="scss" scoped>
.panel-flex-1 {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.list-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  :deep(.el-card__body) {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 0;
  }

  :deep(.el-table) {
    flex: 1;
    overflow: auto;
  }
}

.text-new-value {
  color: #16a34a;
  font-weight: 500;
}
</style>
