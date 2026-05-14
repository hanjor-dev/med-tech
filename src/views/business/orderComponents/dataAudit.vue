<template>
  <div class="page-body-panel panel-flex-1">
    <el-card class="list-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="card-title">修改审核</div>
        </div>
      </template>
      <el-table :data="dataAuditList" v-loading="loading" stripe :header-cell-style="{ background: '#f9fafb' }"
        height="100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="orderCode" label="订单编号" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="order-code-text">{{ row.orderCode }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="hospitalName" label="医院" show-overflow-tooltip />
        <el-table-column prop="patientName" label="患者姓名" align="center" />
        <el-table-column prop="applyTypeNames" label="申请类型" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="primary" effect="plain">
              {{ row.applyTypeNames }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyReason" label="申请原因" show-overflow-tooltip />
        <el-table-column prop="applicantName" label="申请人" align="center" />
        <el-table-column prop="createTime" label="申请时间">
          <template #default="{ row }">
            <span>{{ dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="statusText" label="状态" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="warning" effect="light">{{ row.statusText }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openDetail(row)" v-permission="'audit:View'">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
      <page-box :current-page="pager.currentPage" :page-size="pager.pageSize" :total-count="pager.totalCount"
        @current-change="handlePageChange" />
    </el-card>
  </div>
  <modify-apply-audit-dialog v-model="showAuditDialog" show-audit-actions :apply="detailApply" @audit-success="handleAuditSuccess" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import pageBox from '@/components/pageBox.vue'
import modifyApplyAuditDialog from './modifyApplyAuditDialog.vue'
import {
  modifyApplyPending,
  modifyApplyDetail,
  type ModifyApplyVO,
  type ModifyApplyQuery,
} from '@/api/order'
import dayjs from 'dayjs'

defineOptions({ name: 'OrderDataAudit' })

const loading = ref(false)
const dataAuditList = ref<ModifyApplyVO[]>([])

const pager = reactive({
  currentPage: 1,
  pageSize: 10,
  totalCount: 0,
})

// ── 申请详情 ──────────────────────────────────────────────────────────

const showAuditDialog = ref(false)
const detailApply = ref<any>(null)

const openDetail = async (row: ModifyApplyVO) => {
  try {
    const res = await modifyApplyDetail(row.id)
    detailApply.value = res
    showAuditDialog.value = true
  } catch {
    // ElMessage.error('加载申请详情失败')
  }
}

const handleAuditSuccess = () => {
  showAuditDialog.value = false
  fetchList()
}

// ── 数据加载 ──────────────────────────────────────────────────────────

const fetchList = async () => {
  loading.value = true
  try {
    const params: ModifyApplyQuery = {
      pageNum: pager.currentPage,
      pageSize: pager.pageSize,
    }
    const res = await modifyApplyPending(params)
    dataAuditList.value = res.records
    pager.totalCount = res.total
  } catch {
    ElMessage.error('加载待审核申请列表失败')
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
