<template>
  <div class="panel-flex-1">
    <el-card class="list-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="card-title">我的修改申请</div>
        </div>
      </template>
      <el-table
        :data="modifyList"
        v-loading="loading"
        stripe
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 600 }"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="orderCode" label="关联订单" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="order-code-text">{{ row.orderCode }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="hospitalName" label="医院" show-overflow-tooltip />
        <el-table-column prop="patientName" label="患者姓名" align="center" />
        <el-table-column prop="applyTypeNames" label="修改类型" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="warning" effect="plain">{{ row.applyTypeNames }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="statusText" label="状态" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="modifyStatusTagType(row.status)" effect="light">
              {{ row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间">
          <template #default="{ row }">
            <span>{{ dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="auditTime" label="审核时间">
          <template #default="{ row }">
            <span>{{ dayjs(row.auditTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="handleView(row)">查看</el-button>
            <el-button link type="warning" size="small" @click.stop="handleBack(row)" v-if="row.status==='PENDING'">撤回</el-button>
          </template>
        </el-table-column>
      </el-table>
      <page-box
        :current-page="pager.currentPage"
        :page-size="pager.pageSize"
        :total-count="pager.totalCount"
        @current-change="handlePageChange"
      />
    </el-card>
  </div>

  <!-- 修改申请详情弹窗 - 不显示审核按钮 -->
  <ModifyApplyAuditDialog v-model="showAuditDialog" :apply="currentApplyDetail" :show-audit-actions="false" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import pageBox from '@/components/pageBox.vue'
import {
  modifyApplyMy,
  modifyApplyDetail,
  backModifyApplyAudit,
  type ModifyApplyVO,
  type ModifyApplyQuery,
} from '@/api/order'
import ModifyApplyAuditDialog from './modifyApplyAuditDialog.vue'
import dayjs from 'dayjs'

defineOptions({ name: 'OrderModifyApply' })

const loading = ref(false)
const modifyList = ref<ModifyApplyVO[]>([])

// 修改申请详情弹窗
const showAuditDialog = ref(false)
const currentApplyDetail = ref<any>(null)

const pager = reactive({
  currentPage: 1,
  pageSize: 10,
  totalCount: 0,
})

// ── 数据加载 ──────────────────────────────────────────────────────────

const fetchList = async () => {
  loading.value = true
  try {
    const params: ModifyApplyQuery = {
      pageNum: pager.currentPage,
      pageSize: pager.pageSize,
    }
    const res = await modifyApplyMy(params)
    modifyList.value = res.records
    pager.totalCount = res.total
  } catch {
    ElMessage.error('加载修改申请列表失败')
  } finally {
    loading.value = false
  }
}

// ── 分页 ──────────────────────────────────────────────────────────────

const handlePageChange = (page: number) => {
  pager.currentPage = page
  fetchList()
}

// ── 查看 ──────────────────────────────────────────────────────────────

const handleView = async (row: ModifyApplyVO) => {
  try {
    const detail = await modifyApplyDetail(row.id)
    currentApplyDetail.value = detail
    showAuditDialog.value = true
  } catch {
    ElMessage.error('加载申请详情失败')
  }
}

// ── 撤回 ──────────────────────────────────────────────────────────────

const handleBack = async (row: ModifyApplyVO) => {
  try {
    await ElMessageBox.confirm(
      `确定撤回「${row.orderCode}」的修改申请？`,
      '撤回确认',
      { confirmButtonText: '确认撤回', cancelButtonText: '取消', type: 'warning' }
    )
    await backModifyApplyAudit(row.id)
    ElMessage.success('已撤回')
    fetchList()
  } catch (err: any) {
    if (err !== 'cancel' && err !== 'close') {
      ElMessage.error(err.message || '撤回失败')
    }
  }
}

// ── 辅助 ──────────────────────────────────────────────────────────────

const modifyStatusTagType = (status: string) => {
  if (status === 'PENDING') return 'warning'
  if (status === 'APPROVED') return 'success'
  if (status === 'REJECTED') return 'danger'
  if (status === 'COMPLETED') return 'info'
  return ''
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
</style>
