<template>
  <list-template ref="listTemplateRef" page-class="inspect-page" hero-eyebrow="Quality" hero-title="质检管理"
    hero-desc="对已完成包装的批次进行质量检验，扫码逐个产品质检，生成UDI码，合格后流转至入库。"
    :stats="stats" :filter-inputs="filterInputs" :filter-selects="filterSelects"
    :filter-date-ranges="filterDateRanges" :show-filter-reset="true" :show-filter-create="false"
    @filter-input-change="onFilterInputChange" @filter-change="onFilterChange"
    @filter-reset="handleFilterReset">

    <!-- Tab 栏：按状态过滤 -->
    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button v-for="tab in statusTabs" :key="tab.value" class="segment-tabs__btn"
          :class="{ 'is-active': activeStatus === tab.value }"
          @click="switchStatus(tab.value)">
          {{ tab.label }}
          <span class="tab-count">{{ tab.count }}</span>
        </button>
      </div>
    </template>

    <!-- 主内容：两个列表上下排列 -->
    <div class="page-body-panel dual-list-panel">

      <!-- 产品列表 -->
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">产品列表</div>
            <span class="list-subtitle">共 {{ filteredProductData.length }} 条</span>
          </div>
        </template>
        <el-table :data="pagedProductData" v-loading="loading" :header-cell-style="{ background: '#f9fafb' }" stripe>
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column label="产品编号" min-width="160" align="center">
            <template #default="{ row }"><span class="code-text">{{ row.productNo }}</span></template>
          </el-table-column>
          <el-table-column label="产品名称" min-width="120" align="center">
            <template #default="{ row }">{{ row.productName || '—' }}</template>
          </el-table-column>
          <el-table-column label="所属流转卡" min-width="160" align="center">
            <template #default="{ row }"><span class="code-text">{{ row.productionCode || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="订单号" min-width="140" align="center">
            <template #default="{ row }"><span class="order-code">{{ row.orderNo || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="产品类型" width="110" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.isMedical ? 'danger' : 'info'" effect="light">
                {{ row.isMedical ? '医疗器械' : '非医疗器械' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="质检状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.qcResult === 'qualified'" size="small" type="success" effect="light">合格</el-tag>
              <el-tag v-else-if="row.qcResult === 'unqualified'" size="small" type="danger" effect="light">已分离</el-tag>
              <el-tag v-else size="small" type="info" effect="plain">待检</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="流转到质检时间" width="160" align="center">
            <template #default="{ row }"><span class="time-text">{{ row.qcStartTime || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="操作" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-button v-if="!row.qcResult" link type="primary" size="small" @click="handleScanSingleProduct(row)">
                <el-icon><Aim /></el-icon>质检
              </el-button>
              <span v-else class="text-gray">—</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrap">
          <el-pagination v-model:current-page="productPagination.currentPage"
            v-model:page-size="productPagination.pageSize" :page-sizes="[10, 20, 50]"
            :total="filteredProductData.length" layout="total, sizes, prev, pager, next"
            @size-change="productPagination.currentPage = 1" />
        </div>
      </el-card>

      <!-- 数据包列表 -->
      <el-card class="list-card" shadow="never" style="margin-top: 16px;">
        <template #header>
          <div class="card-header">
            <div class="card-title">数据包列表</div>
            <span class="list-subtitle">共 {{ filteredTableData.length }} 条</span>
          </div>
        </template>
        <el-table :data="pagedTableData" v-loading="loading" ref="tableRef"
          :header-cell-style="{ background: '#f9fafb' }" stripe>
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column label="流转卡编号" min-width="180" align="center">
            <template #default="{ row }"><span class="code-text">{{ row.productionCode || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="订单号" min-width="150" align="center">
            <template #default="{ row }"><span class="order-code">{{ row.orderNo || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="数据包编号" min-width="160" align="center">
            <template #default="{ row }"><span class="pkg-code">{{ row.packageCode || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="产品总数" width="90" align="center">
            <template #default="{ row }"><span class="qty-badge">{{ row.totalCount || 0 }}</span></template>
          </el-table-column>
          <el-table-column label="待检" width="70" align="center">
            <template #default="{ row }">
              <el-tag v-if="(row.totalCount - row.qualifiedCount - row.unqualifiedCount) > 0" size="small" type="warning" effect="light">
                {{ row.totalCount - row.qualifiedCount - row.unqualifiedCount }}
              </el-tag>
              <span v-else class="text-gray">—</span>
            </template>
          </el-table-column>
          <el-table-column label="已合格" width="70" align="center">
            <template #default="{ row }">
              <span v-if="row.qualifiedCount > 0" class="text-success">{{ row.qualifiedCount }}</span>
              <span v-else class="text-gray">0</span>
            </template>
          </el-table-column>
          <el-table-column label="已分离" width="70" align="center">
            <template #default="{ row }">
              <span v-if="row.unqualifiedCount > 0" class="text-danger">{{ row.unqualifiedCount }}</span>
              <span v-else class="text-gray">0</span>
            </template>
          </el-table-column>
          <el-table-column label="流转到质检时间" width="160" align="center">
            <template #default="{ row }"><span class="time-text">{{ row.qcStartTime || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="操作" width="160" align="center" fixed="right">
            <template #default="{ row }">
              <div class="table-actions">
                <el-button v-if="row.qcStatus !== 2" link type="primary" size="small" @click="handleScan(row)">
                  <el-icon><Aim /></el-icon>扫码检验
                </el-button>
                <el-button link type="default" size="small" @click="handleViewDetail(row)">
                  <el-icon><View /></el-icon>查看
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrap">
          <el-pagination v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize" :page-sizes="[10, 20, 50]"
            :total="filteredTableData.length" layout="total, sizes, prev, pager, next"
            @size-change="pagination.currentPage = 1" />
        </div>
      </el-card>

    </div>
  </list-template>

  <!-- ── 扫码检验弹窗 ── -->
  <el-dialog v-model="qcDialogVisible" title="" width="780px" destroy-on-close class="qc-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #0d9488, #0f766e)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="6" height="6" rx="1" stroke="white" stroke-width="1.8"/>
            <rect x="12" y="2" width="6" height="6" rx="1" stroke="white" stroke-width="1.8"/>
            <rect x="2" y="12" width="6" height="6" rx="1" stroke="white" stroke-width="1.8"/>
            <rect x="12" y="12" width="6" height="6" rx="1" stroke="white" stroke-width="1.8"/>
            <line x1="5" y1="8" x2="15" y2="8" stroke="white" stroke-width="1.8"/>
            <line x1="8" y1="5" x2="8" y2="15" stroke="white" stroke-width="1.8"/>
            <line x1="12" y1="8" x2="12" y2="15" stroke="white" stroke-width="1.8"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">扫码检验</div>
          <div class="dialog-sub">{{ currentBatchRow?.productionCode }}</div>
        </div>
      </div>
    </template>

    <div class="qc-dialog-body">
      <!-- 批次信息头部 -->
      <div class="batch-info-bar">
        <div class="bib-item">
          <span class="bib-label">订单号</span>
          <span class="bib-value mono">{{ currentBatchRow?.orderNo || '—' }}</span>
        </div>
        <div class="bib-item">
          <span class="bib-label">数据包</span>
          <span class="bib-value mono">{{ currentBatchRow?.packageCode || '—' }}</span>
        </div>
        <div class="bib-item">
          <span class="bib-label">生产批号</span>
          <span class="bib-value mono">{{ currentBatchRow?.batchNo || '—' }}</span>
        </div>
        <div class="bib-item">
          <span class="bib-label">产品总数</span>
          <span class="bib-value">{{ currentBatchRow?.totalCount || 0 }}</span>
        </div>
        <div class="bib-item">
          <span class="bib-label">已检</span>
          <span class="bib-value text-success">{{ currentBatchRow?.qualifiedCount + currentBatchRow?.unqualifiedCount }}</span>
        </div>
        <div class="bib-item">
          <span class="bib-label">待检</span>
          <span class="bib-value text-warning">{{ (currentBatchRow?.totalCount || 0) - (currentBatchRow?.qualifiedCount || 0) - (currentBatchRow?.unqualifiedCount || 0) }}</span>
        </div>
      </div>

      <!-- 扫码输入区 -->
      <div class="scan-input-area">
        <el-input v-model="scanInputCode" placeholder="扫描或输入产品编号，按回车确认" size="large"
          class="scan-input" clearable @keyup.enter="handleScanConfirm" ref="scanInputRef">
          <template #prefix>
            <el-icon class="scan-icon"><Search /></el-icon>
          </template>
          <template #append>
            <el-button @click="handleScanConfirm" :disabled="!scanInputCode">
              <el-icon><Check /></el-icon>确认
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 产品质检列表 -->
      <div class="product-qc-list">
        <div class="pql-header">
          <span class="pql-col-code">产品编号</span>
          <span class="pql-col-name">产品名称</span>
          <span class="pql-col-status">质检状态</span>
          <span class="pql-col-time">质检时间</span>
          <span class="pql-col-action">操作</span>
        </div>
        <div class="pql-body">
          <div v-for="prod in currentBatchProducts" :key="prod.id" class="pql-row"
            :class="`status-${prod.qcResult || 'pending'}`">
            <span class="pql-col-code mono">{{ prod.productNo }}</span>
            <span class="pql-col-name">{{ prod.productName || '—' }}</span>
            <span class="pql-col-status">
              <el-tag v-if="prod.qcResult === 'qualified'" size="small" type="success" effect="light">合格</el-tag>
              <el-tag v-else-if="prod.qcResult === 'unqualified'" size="small" type="danger" effect="light">已分离</el-tag>
              <el-tag v-else size="small" type="info" effect="plain">待检</el-tag>
            </span>
            <span class="pql-col-time">{{ prod.qcTime || '—' }}</span>
            <span class="pql-col-action">
              <template v-if="prod.qcResult === 'qualified'">
                <el-button v-if="prod.udiCode" link size="small" type="primary" @click="handleViewUDI(prod)">
                  <el-icon><View /></el-icon>UDI
                </el-button>
              </template>
              <template v-else-if="prod.qcResult === 'unqualified'">
                <el-button link size="small" type="warning" @click="handleViewRework(prod)">
                  <el-icon><WarningFilled /></el-icon>返工单
                </el-button>
              </template>
              <span v-else class="text-gray">—</span>
            </span>
          </div>
        </div>
      </div>

      <!-- 质检汇总 -->
      <div class="qc-summary-bar">
        <div class="qs-stat qs-qualified">
          <el-icon><CircleCheckFilled /></el-icon>
          <span>合格</span>
          <strong>{{ currentBatchRow?.qualifiedCount || 0 }}</strong>
        </div>
        <div class="qs-divider">|</div>
        <div class="qs-stat qs-unqualified">
          <el-icon><CircleCloseFilled /></el-icon>
          <span>已分离</span>
          <strong>{{ currentBatchRow?.unqualifiedCount || 0 }}</strong>
        </div>
        <div class="qs-divider">|</div>
        <div class="qs-stat qs-pending">
          <el-icon><MoreFilled /></el-icon>
          <span>待检</span>
          <strong>{{ (currentBatchRow?.totalCount || 0) - (currentBatchRow?.qualifiedCount || 0) - (currentBatchRow?.unqualifiedCount || 0) }}</strong>
        </div>
        <div class="qs-remark">
          <el-input v-model="qcRemark" placeholder="质检备注（选填）" size="default" clearable />
        </div>
        <div class="qs-actions">
          <el-button type="success" size="large" :disabled="!canTransfer" @click="handleTransferToStorage">
            <el-icon><DArrowRight /></el-icon>流转到入库
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>

  <!-- ── 单产品质检弹窗 ── -->
  <el-dialog v-model="productQcDialogVisible" title="" width="480px" destroy-on-close class="product-qc-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" :style="{ background: scannedProduct?.qcResult ? 'linear-gradient(135deg, #059669, #047857)' : 'linear-gradient(135deg, #0d9488, #0f766e)' }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="3" width="14" height="14" rx="3" stroke="white" stroke-width="1.8"/>
            <polyline points="7,10 9,12 13,8" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">产品质检</div>
          <div class="dialog-sub">产品编号：{{ scannedProduct?.productNo }}</div>
        </div>
      </div>
    </template>

    <div class="product-qc-dialog-body">
      <!-- 产品信息 -->
      <div class="prod-info-grid">
        <div class="pig-item">
          <span class="pig-label">产品编号</span>
          <span class="pig-value mono">{{ scannedProduct?.productNo }}</span>
        </div>
        <div class="pig-item">
          <span class="pig-label">产品名称</span>
          <span class="pig-value">{{ scannedProduct?.productName || '—' }}</span>
        </div>
        <div class="pig-item">
          <span class="pig-label">打印文件</span>
          <span class="pig-value">{{ scannedProduct?.fileName || '—' }}</span>
        </div>
        <div class="pig-item">
          <span class="pig-label">生产批号</span>
          <span class="pig-value mono">{{ scannedProduct?.batchNo || '—' }}</span>
        </div>
      </div>

      <!-- 质检结果 -->
      <div class="qc-result-section">
        <div class="qcr-label">质检结果 <span class="required-star">*</span></div>
        <el-radio-group v-model="qcResult" class="qc-result-radios">
          <el-radio value="qualified">
            <span class="radio-label qualified-label">
              <el-icon color="#059669"><CircleCheckFilled /></el-icon>
              合格
            </span>
          </el-radio>
          <el-radio value="unqualified">
            <span class="radio-label unqualified-label">
              <el-icon color="#dc2626"><CircleCloseFilled /></el-icon>
              不合格
            </span>
          </el-radio>
        </el-radio-group>
      </div>

      <!-- 不合格原因 -->
      <div v-if="qcResult === 'unqualified'" class="unqualified-section">
        <div class="uq-label">不合格原因 <span class="required-star">*</span></div>
        <el-input v-model="unqualifiedReason" type="textarea" :rows="2"
          placeholder="请填写不合格原因，如：尺寸偏差、结构缺陷、固化不足等" clearable />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="productQcDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleQcResultConfirm" :disabled="!canSubmitQcResult">
          <el-icon><Check /></el-icon>确认
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- ── 返工方案选择弹窗 ── -->
  <el-dialog v-model="reworkDialogVisible" title="" width="520px" destroy-on-close class="rework-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #dc2626, #b91c1c)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L13 7H18L14 11L16 17L10 14L4 17L6 11L2 7H7L10 2Z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">产品质检不合格</div>
          <div class="dialog-sub">产品编号：{{ scannedProduct?.productNo }}，请选择返工方案</div>
        </div>
      </div>
    </template>

    <div class="rework-dialog-body">
      <el-alert v-if="unqualifiedReason" type="warning" :closable="false" show-icon>
        <template #title>
          不合格原因：{{ unqualifiedReason }}
        </template>
      </el-alert>

      <div class="rework-options">
        <div class="ro-label">请选择返工方案 <span class="required-star">*</span></div>

        <div class="rework-option" :class="{ 'is-selected': reworkType === 'to_print' }"
          @click="reworkType = 'to_print'">
          <div class="ro-radio">
            <el-radio :model-value="reworkType === 'to_print'" />
          </div>
          <div class="ro-content">
            <div class="ro-title">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L1 5V11L8 15L15 11V5L8 1Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
                <path d="M8 1V15M1 5L15 11M15 5L1 11" stroke="currentColor" stroke-width="1.4"/>
              </svg>
              返工到打印工序
            </div>
            <div class="ro-desc">问题严重，如尺寸偏差、结构缺陷。原产品编号作废，重新走完整生产流程。</div>
            <div class="ro-tag warning">重新生成产品编号</div>
          </div>
        </div>

        <div class="rework-option" :class="{ 'is-selected': reworkType === 'to_post_process' }"
          @click="reworkType = 'to_post_process'">
          <div class="ro-radio">
            <el-radio :model-value="reworkType === 'to_post_process'" />
          </div>
          <div class="ro-content">
            <div class="ro-title">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/>
                <path d="M8 5V8L10 10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
              </svg>
              返工到后处理工序
            </div>
            <div class="ro-desc">问题轻微，如固化不足、清洗不彻底。保留原产品编号，返回指定后处理工序。</div>
            <div class="ro-post-process-select" v-if="reworkType === 'to_post_process'">
              <el-select v-model="reworkProcess" placeholder="选择目标工序" size="default" style="width: 100%">
                <el-option v-for="p in postProcessOptions" :key="p.value" :label="p.label" :value="p.value" />
              </el-select>
            </div>
            <div class="ro-tag info">保留原产品编号</div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleReworkCancel">取消</el-button>
        <el-button type="warning" @click="handleReworkConfirm" :disabled="!canSubmitRework">
          <el-icon><Check /></el-icon>确认返工
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- ── UDI 详情弹窗 ── -->
  <el-dialog v-model="udiDialogVisible" title="" width="440px" destroy-on-close class="udi-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #7c3aed, #6d28d9)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="16" height="16" rx="2" stroke="white" stroke-width="1.8"/>
            <rect x="5" y="5" width="4" height="4" fill="white"/>
            <rect x="11" y="5" width="4" height="1.5" fill="white"/>
            <rect x="5" y="11" width="4" height="1.5" fill="white"/>
            <rect x="11" y="11" width="4" height="4" fill="white"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">UDI 码信息</div>
          <div class="dialog-sub">{{ udiProduct?.productNo }}</div>
        </div>
      </div>
    </template>

    <div class="udi-dialog-body">
      <div class="udi-code-display">
        <div class="udi-label">UDI 码</div>
        <div class="udi-value">{{ udiProduct?.udiCode || '—' }}</div>
      </div>
      <div class="udi-info-grid">
        <div class="uig-item">
          <span class="uig-label">产品编号</span>
          <span class="uig-value mono">{{ udiProduct?.productNo }}</span>
        </div>
        <div class="uig-item">
          <span class="uig-label">生成时间</span>
          <span class="uig-value">{{ udiProduct?.udiGenerateTime || '—' }}</span>
        </div>
        <div class="uig-item">
          <span class="uig-label">质检时间</span>
          <span class="uig-value">{{ udiProduct?.qcTime || '—' }}</span>
        </div>
        <div class="uig-item">
          <span class="uig-label">质检员</span>
          <span class="uig-value">{{ udiProduct?.qcUserName || '—' }}</span>
        </div>
      </div>
      <div class="udi-hint">
        <el-icon><InfoFilled /></el-icon>
        请将此 UDI 标签贴在产品包装上
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="udiDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePrintUDI">
          <el-icon><Printer /></el-icon>打印 UDI 标签
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- ── 查看详情弹窗 ── -->
  <el-dialog v-model="detailDialogVisible" title="" width="800px" destroy-on-close class="detail-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #1e3a5f, #0d4f6e)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L13 7H18L14 11L16 17L10 14L4 17L6 11L2 7H7L10 2Z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">质检批次详情</div>
          <div class="dialog-sub">{{ detailRow?.productionCode }}</div>
        </div>
      </div>
    </template>

    <div class="detail-dialog-body">
      <!-- 批次基础信息 -->
      <div class="detail-section">
        <div class="detail-section-title">批次信息</div>
        <div class="detail-info-grid">
          <div class="dig-item">
            <span class="dig-label">流转卡编号</span>
            <span class="dig-value mono">{{ detailRow?.productionCode }}</span>
          </div>
          <div class="dig-item">
            <span class="dig-label">订单号</span>
            <span class="dig-value">{{ detailRow?.orderNo }}</span>
          </div>
          <div class="dig-item">
            <span class="dig-label">数据包编号</span>
            <span class="dig-value mono">{{ detailRow?.packageCode }}</span>
          </div>
          <div class="dig-item">
            <span class="dig-label">生产批号</span>
            <span class="dig-value mono">{{ detailRow?.batchNo }}</span>
          </div>
          <div class="dig-item">
            <span class="dig-label">产品总数</span>
            <span class="dig-value">{{ detailRow?.totalCount }}</span>
          </div>
          <div class="dig-item">
            <span class="dig-label">质检状态</span>
            <el-tag size="small" :type="getQcStatusTagType(detailRow?.qcStatus)">
              {{ getQcStatusName(detailRow?.qcStatus) }}
            </el-tag>
          </div>
          <div class="dig-item">
            <span class="dig-label">进入质检时间</span>
            <span class="dig-value">{{ detailRow?.qcStartTime }}</span>
          </div>
          <div class="dig-item">
            <span class="dig-label">质检员</span>
            <span class="dig-value">{{ detailRow?.qcUserName || '—' }}</span>
          </div>
        </div>
      </div>

      <!-- 质检统计 -->
      <div class="detail-section">
        <div class="detail-section-title">质检统计</div>
        <div class="detail-stats-row">
          <div class="dsr-item dsr-qualified">
            <div class="dsr-icon"><el-icon color="#059669"><CircleCheckFilled /></el-icon></div>
            <div class="dsr-info">
              <div class="dsr-value">{{ detailRow?.qualifiedCount || 0 }}</div>
              <div class="dsr-label">合格</div>
            </div>
          </div>
          <div class="dsr-item dsr-unqualified">
            <div class="dsr-icon"><el-icon color="#dc2626"><CircleCloseFilled /></el-icon></div>
            <div class="dsr-info">
              <div class="dsr-value">{{ detailRow?.unqualifiedCount || 0 }}</div>
              <div class="dsr-label">已分离</div>
            </div>
          </div>
          <div class="dsr-item dsr-pending">
            <div class="dsr-icon"><el-icon color="#94a3b8"><MoreFilled /></el-icon></div>
            <div class="dsr-info">
              <div class="dsr-value">{{ (detailRow?.totalCount || 0) - (detailRow?.qualifiedCount || 0) - (detailRow?.unqualifiedCount || 0) }}</div>
              <div class="dsr-label">待检</div>
            </div>
          </div>
          <div class="dsr-item dsr-progress">
            <div class="dsr-icon"><el-icon color="#0d9488"><DataLine /></el-icon></div>
            <div class="dsr-info">
              <div class="dsr-value">{{ detailRow?.totalCount ? Math.round(((detailRow?.qualifiedCount || 0) + (detailRow?.unqualifiedCount || 0)) / detailRow?.totalCount * 100) : 0 }}%</div>
              <div class="dsr-label">完成率</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 质检备注 -->
      <div v-if="detailRow?.qcRemark" class="detail-section">
        <div class="detail-section-title">质检备注</div>
        <div class="detail-remark">{{ detailRow.qcRemark }}</div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button v-if="detailRow?.qcStatus === 1" type="primary" @click="handleScanFromDetail">
          <el-icon><Aim /></el-icon>扫码检验
        </el-button>
      </div>
    </template>
  </el-dialog>

</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from "vue";
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from "element-plus";
import {
  View, Search, CircleCheckFilled, CircleCloseFilled,
  MoreFilled, DArrowRight, InfoFilled, Printer, DataLine, Aim, WarningFilled
} from "@element-plus/icons-vue";
import listTemplate from "@/components/listTemplate.vue";

// ── 状态映射 ──────────────────────────────────────────────────
const QC_STATUS_MAP: Record<number, string> = {
  0: '待质检', 1: '质检中', 2: '已完成'
};
const QC_STATUS_TAG_MAP: Record<number, string> = {
  0: 'warning', 1: 'primary', 2: 'success'
};
const getQcStatusName = (status?: number) => status !== undefined ? (QC_STATUS_MAP[status] || '未知') : '—';
const getQcStatusTagType = (status?: number) => status !== undefined ? (QC_STATUS_TAG_MAP[status] || 'info') : 'info';

// ── 列表页状态 ─────────────────────────────────────────────────
const listTemplateRef = ref();
const tableRef = ref();
const loading = ref(false);
const pagination = reactive({ currentPage: 1, pageSize: 10 });
const productPagination = reactive({ currentPage: 1, pageSize: 10 });

// Tab：按产品质检状态过滤，'all' | 'pending' | 'qualified' | 'unqualified' | 'done'
const activeStatus = ref<string>('all');

// 筛选数据
const filterInputsData = reactive({ productionCode: '', orderNo: '' });
const filterDateRangesData = reactive({ qcStartTime: [] as string[] });

// 列表数据
const tableData = ref<any[]>([]);
const allProducts = ref<any[]>([]);

// 统计
const stats = computed(() => [
  { label: '待质检批次', value: tableData.value.filter(r => r.qcStatus === 0).length, icon: MoreFilled, color: '#94a3b8' },
  { label: '质检中批次', value: tableData.value.filter(r => r.qcStatus === 1).length, icon: DataLine, color: '#0d9488' },
  { label: '已完成批次', value: tableData.value.filter(r => r.qcStatus === 2).length, icon: CircleCheckFilled, color: '#059669' },
  { label: '已分离产品', value: allProducts.value.filter(p => p.qcResult === 'unqualified').length, icon: WarningFilled, color: '#dc2626' },
]);

// Tab 定义
const statusTabs = computed(() => [
  { label: '全部', value: 'all', count: allProducts.value.length },
  { label: '待质检', value: 'pending', count: allProducts.value.filter(p => !p.qcResult).length },
  { label: '已合格', value: 'qualified', count: allProducts.value.filter(p => p.qcResult === 'qualified').length },
  { label: '已分离', value: 'unqualified', count: allProducts.value.filter(p => p.qcResult === 'unqualified').length },
  { label: '已完成', value: 'done', count: tableData.value.filter(r => r.qcStatus === 2).length },
]);

// 筛选配置
const filterInputs = computed(() => [
  { modelKey: 'productionCode', placeholder: '流转卡编号' },
  { modelKey: 'orderNo', placeholder: '订单号' },
]);
const filterSelects = computed(() => []);
const filterDateRanges = computed(() => [
  { modelKey: 'qcStartTime', startPlaceholder: '进入质检开始日期', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
]);

const applyTextFilter = (p: any) => {
  if (filterInputsData.productionCode && !p.productionCode?.toLowerCase().includes(filterInputsData.productionCode.toLowerCase())) return false;
  if (filterInputsData.orderNo && !p.orderNo?.toLowerCase().includes(filterInputsData.orderNo.toLowerCase())) return false;
  if (filterDateRangesData.qcStartTime?.length === 2) {
    const [start, end] = filterDateRangesData.qcStartTime;
    if (p.qcStartTime && (p.qcStartTime < start || p.qcStartTime > end)) return false;
  }
  return true;
};

// 产品列表过滤（按 Tab 状态 + 文本筛选）
const filteredProductData = computed(() => {
  return allProducts.value.filter(p => {
    if (activeStatus.value === 'pending' && p.qcResult) return false;
    if (activeStatus.value === 'qualified' && p.qcResult !== 'qualified') return false;
    if (activeStatus.value === 'unqualified' && p.qcResult !== 'unqualified') return false;
    if (activeStatus.value === 'done') {
      const batch = tableData.value.find(r => r.id === p.qcRecordId);
      if (!batch || batch.qcStatus !== 2) return false;
    }
    return applyTextFilter(p);
  });
});

// 数据包列表过滤（按 Tab 状态 + 文本筛选）
const filteredTableData = computed(() => {
  return tableData.value.filter(row => {
    if (activeStatus.value === 'pending' && row.qcStatus !== 0) return false;
    if (activeStatus.value === 'qualified' && row.qcStatus !== 1) return false;
    if (activeStatus.value === 'unqualified' && row.unqualifiedCount === 0) return false;
    if (activeStatus.value === 'done' && row.qcStatus !== 2) return false;
    if (filterInputsData.productionCode && !row.productionCode?.toLowerCase().includes(filterInputsData.productionCode.toLowerCase())) return false;
    if (filterInputsData.orderNo && !row.orderNo?.toLowerCase().includes(filterInputsData.orderNo.toLowerCase())) return false;
    if (filterDateRangesData.qcStartTime?.length === 2) {
      const [start, end] = filterDateRangesData.qcStartTime;
      if (row.qcStartTime && (row.qcStartTime < start || row.qcStartTime > end)) return false;
    }
    return true;
  });
});

const pagedProductData = computed(() => {
  const start = (productPagination.currentPage - 1) * productPagination.pageSize;
  return filteredProductData.value.slice(start, start + productPagination.pageSize);
});

const pagedTableData = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize;
  return filteredTableData.value.slice(start, start + pagination.pageSize);
});

// ── 方法 ──────────────────────────────────────────────────────
const loadData = () => {
  loading.value = true;
  setTimeout(() => {
    tableData.value = MOCK_QC_LIST;
    allProducts.value = MOCK_QC_PRODUCTS.map(p => {
      const batch = MOCK_QC_LIST.find(r => r.id === p.qcRecordId);
      return { ...p, productionCode: batch?.productionCode, orderNo: batch?.orderNo, qcStartTime: batch?.qcStartTime };
    });
    loading.value = false;
  }, 300);
};

const switchStatus = (val: string) => {
  activeStatus.value = val;
  pagination.currentPage = 1;
  productPagination.currentPage = 1;
};

const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  (filterInputsData as any)[modelKey] = value;
  pagination.currentPage = 1;
  productPagination.currentPage = 1;
};

const onFilterChange = () => {
  pagination.currentPage = 1;
  productPagination.currentPage = 1;
};

const handleFilterReset = () => {
  filterInputsData.productionCode = '';
  filterInputsData.orderNo = '';
  filterDateRangesData.qcStartTime = [];
  activeStatus.value = 'all';
  pagination.currentPage = 1;
  productPagination.currentPage = 1;
};

// ── 扫码检验弹窗 ───────────────────────────────────────────────
const qcDialogVisible = ref(false);
const currentBatchRow = ref<any>(null);
const currentBatchProducts = ref<any[]>([]);
const scanInputRef = ref();
const scanInputCode = ref('');
const qcRemark = ref('');

const canTransfer = computed(() => {
  if (!currentBatchRow.value) return false;
  const total = currentBatchRow.value.totalCount || 0;
  const qualified = currentBatchRow.value.qualifiedCount || 0;
  const unqualified = currentBatchRow.value.unqualifiedCount || 0;
  return total > 0 && (qualified + unqualified) === total;
});

const handleScan = (row: any) => {
  if (row.qcStatus === 2) {
    ElMessage.warning('该批次已完成质检，不可再操作');
    return;
  }
  currentBatchRow.value = { ...row };
  currentBatchProducts.value = allProducts.value.filter(p => p.qcRecordId === row.id);
  qcRemark.value = row.qcRemark || '';
  qcDialogVisible.value = true;
  nextTick(() => scanInputRef.value?.focus());
};

const handleScanSingleProduct = (prod: any) => {
  const batch = tableData.value.find(r => r.id === prod.qcRecordId);
  if (!batch) return;
  handleScan(batch);
  nextTick(() => {
    scannedProduct.value = { ...prod };
    qcResult.value = '';
    unqualifiedReason.value = '';
    productQcDialogVisible.value = true;
  });
};

const handleViewDetail = (row: any) => {
  detailRow.value = { ...row };
  detailDialogVisible.value = true;
};

const handleScanConfirm = () => {
  if (!scanInputCode.value.trim()) return;
  const code = scanInputCode.value.trim().toUpperCase();
  const product = currentBatchProducts.value.find(p => p.productNo.toUpperCase() === code);

  if (!product) {
    ElMessage.error('未找到产品编号：' + code + '，请确认该产品属于当前批次');
    scanInputCode.value = '';
    return;
  }
  if (product.qcResult === 'qualified') {
    ElMessage.warning('该产品已质检合格，不允许重复操作');
    scanInputCode.value = '';
    return;
  }
  if (product.qcResult === 'unqualified') {
    ElMessage.warning('该产品已分离返工，不允许重复操作');
    scanInputCode.value = '';
    return;
  }

  // 打开质检弹窗
  scannedProduct.value = { ...product };
  qcResult.value = '';
  unqualifiedReason.value = '';
  productQcDialogVisible.value = true;
  scanInputCode.value = '';
};

const handleTransferToStorage = () => {
  if (!canTransfer.value) return;
  ElMessageBox.confirm(
    `确认将批次 ${currentBatchRow.value.productionCode} 流转到入库？\n合格数量：${currentBatchRow.value.qualifiedCount}，已分离：${currentBatchRow.value.unqualifiedCount}`,
    '流转到入库', { confirmButtonText: '确认流转', cancelButtonText: '取消', type: 'success' }
  ).then(() => {
    // 实际项目中调用 API
    currentBatchRow.value.qcStatus = 2;
    currentBatchRow.value.qcEndTime = new Date().toLocaleString('zh-CN');
    currentBatchRow.value.qcRemark = qcRemark.value;
    ElMessage.success('批次已流转到入库');
    qcDialogVisible.value = false;
    loadData();
  }).catch(() => {});
};

// ── 单产品质检弹窗 ─────────────────────────────────────────────
const productQcDialogVisible = ref(false);
const scannedProduct = ref<any>(null);
const qcResult = ref('');
const unqualifiedReason = ref('');

const canSubmitQcResult = computed(() => {
  if (!qcResult.value) return false;
  if (qcResult.value === 'unqualified' && !unqualifiedReason.value.trim()) return false;
  return true;
});

const handleQcResultConfirm = () => {
  if (!canSubmitQcResult.value) return;

  if (qcResult.value === 'qualified') {
    const product = currentBatchProducts.value.find(p => p.id === scannedProduct.value.id);
    if (product) {
      product.qcResult = 'qualified';
      product.qcTime = new Date().toLocaleString('zh-CN');
      if (product.isMedical) {
        product.udiCode = 'UDI' + Date.now();
        product.udiGenerateTime = new Date().toLocaleString('zh-CN');
      }
    }
    if (currentBatchRow.value) {
      currentBatchRow.value.qualifiedCount = (currentBatchRow.value.qualifiedCount || 0) + 1;
      const orig = tableData.value.find(r => r.id === currentBatchRow.value.id);
      if (orig) orig.qualifiedCount = currentBatchRow.value.qualifiedCount;
    }
    const msg = product?.isMedical ? '产品质检合格，UDI码已生成' : '产品质检合格';
    ElMessage.success(msg);
    productQcDialogVisible.value = false;
    return;
  }

  // 不合格：先关闭质检弹窗，再打开返工方案弹窗
  productQcDialogVisible.value = false;
  reworkType.value = '';
  reworkProcess.value = '';
  reworkDialogVisible.value = true;
};

const handleViewUDI = (prod: any) => {
  udiProduct.value = { ...prod };
  udiDialogVisible.value = true;
};

const handleViewRework = (prod: any) => {
  ElMessage.info('返工单查看：' + prod.productNo);
};

// ── 返工方案选择弹窗 ────────────────────────────────────────────
const reworkDialogVisible = ref(false);
const reworkType = ref('');
const reworkProcess = ref('');

const postProcessOptions = [
  { value: 'alcohol_wash', label: '酒精初洗' },
  { value: 'uv_curing', label: 'UV固化' },
  { value: 'ultrasonic_clean', label: '超声清洗' },
  { value: 'drying', label: '干燥' },
];

const canSubmitRework = computed(() => {
  if (!reworkType.value) return false;
  if (reworkType.value === 'to_post_process' && !reworkProcess.value) return false;
  return true;
});

const handleReworkConfirm = () => {
  if (!canSubmitRework.value) return;
  const product = currentBatchProducts.value.find(p => p.id === scannedProduct.value.id);
  if (product) {
    product.qcResult = 'unqualified';
    product.qcTime = new Date().toLocaleString('zh-CN');
    product.unqualifiedReason = unqualifiedReason.value;
    product.reworkType = reworkType.value;
    product.reworkProcess = reworkProcess.value;
  }
  if (currentBatchRow.value) {
    currentBatchRow.value.unqualifiedCount = (currentBatchRow.value.unqualifiedCount || 0) + 1;
    // 同步回 tableData 原始数据
    const orig = tableData.value.find(r => r.id === currentBatchRow.value.id);
    if (orig) orig.unqualifiedCount = currentBatchRow.value.unqualifiedCount;
  }
  ElMessage.success('产品已分离，正在创建返工流转卡...');
  reworkDialogVisible.value = false;
  unqualifiedReason.value = '';
  scannedProduct.value = null;
};

const handleReworkCancel = () => {
  reworkDialogVisible.value = false;
  unqualifiedReason.value = '';
  scannedProduct.value = null;
};
const udiDialogVisible = ref(false);
const udiProduct = ref<any>(null);

const handlePrintUDI = () => {
  ElMessage.info('打印 UDI 标签：' + udiProduct.value?.udiCode);
  // 实际项目中调用打印机
};

// ── 详情弹窗 ───────────────────────────────────────────────────
const detailDialogVisible = ref(false);
const detailRow = ref<any>(null);

const handleScanFromDetail = () => {
  if (!detailRow.value) return;
  detailDialogVisible.value = false;
  handleScan(detailRow.value);
};

// ── 生命周期 ────────────────────────────────────────────────────
const route = useRoute()
const router = useRouter()

watch(() => route.query.detailId, (detailId) => {
  if (detailId && tableData.value.length) {
    const row = tableData.value.find((r: any) => r.id === Number(detailId))
    if (row) {
      handleViewDetail(row)
      router.replace({ query: {} })
    }
  }
}, { immediate: true })

onMounted(() => loadData());

// ── Mock 数据 ──────────────────────────────────────────────────
interface QCRecord {
  id: number;
  productionCode: string;
  orderNo: string;
  packageCode: string;
  batchNo: string;
  totalCount: number;
  qualifiedCount: number;
  unqualifiedCount: number;
  qcStatus: number;
  qcUserName?: string;
  qcStartTime: string;
  qcEndTime?: string;
  qcRemark?: string;
}

const MOCK_QC_LIST: QCRecord[] = [
  {
    id: 1, productionCode: 'PC-20260513-001', orderNo: 'ORD-2026-0513-001', packageCode: 'PKG-20260513-001',
    batchNo: 'B20260513001', totalCount: 8, qualifiedCount: 3, unqualifiedCount: 1,
    qcStatus: 1, qcUserName: '李质检', qcStartTime: '2026-05-13 09:00:00',
  },
  {
    id: 2, productionCode: 'PC-20260513-002', orderNo: 'ORD-2026-0513-002', packageCode: 'PKG-20260513-002',
    batchNo: 'B20260513002', totalCount: 5, qualifiedCount: 0, unqualifiedCount: 0,
    qcStatus: 1, qcUserName: '李质检', qcStartTime: '2026-05-13 10:30:00',
  },
  {
    id: 3, productionCode: 'PC-20260512-001', orderNo: 'ORD-2026-0512-001', packageCode: 'PKG-20260512-001',
    batchNo: 'B20260512001', totalCount: 12, qualifiedCount: 10, unqualifiedCount: 2,
    qcStatus: 2, qcUserName: '王质检', qcStartTime: '2026-05-12 08:00:00', qcEndTime: '2026-05-12 16:30:00',
    qcRemark: '2件分离返工，其余正常入库',
  },
  {
    id: 4, productionCode: 'PC-20260511-001', orderNo: 'ORD-2026-0511-001', packageCode: 'PKG-20260511-001',
    batchNo: 'B20260511001', totalCount: 6, qualifiedCount: 6, unqualifiedCount: 0,
    qcStatus: 2, qcUserName: '李质检', qcStartTime: '2026-05-11 09:00:00', qcEndTime: '2026-05-11 14:00:00',
  },
  {
    id: 5, productionCode: 'PC-20260510-001', orderNo: 'ORD-2026-0510-001', packageCode: 'PKG-20260510-001',
    batchNo: 'B20260510001', totalCount: 10, qualifiedCount: 0, unqualifiedCount: 0,
    qcStatus: 0, qcStartTime: '',
  },
];

interface QCProduct {
  id: number;
  qcRecordId: number;
  productNo: string;
  productName: string;
  fileName: string;
  batchNo: string;
  isMedical: boolean;
  qcResult: '' | 'qualified' | 'unqualified';
  qcTime?: string;
  unqualifiedReason?: string;
  reworkType?: string;
  reworkProcess?: string;
  udiCode?: string;
  udiGenerateTime?: string;
  qcUserName?: string;
}

const MOCK_QC_PRODUCTS: QCProduct[] = [
  { id: 101, qcRecordId: 1, productNo: 'P2026051300101', productName: '左侧导板', fileName: '左侧导板.stl', batchNo: 'B20260513001', isMedical: true, qcResult: 'qualified', qcTime: '2026-05-13 09:15:00', udiCode: 'UDI202605130101', udiGenerateTime: '2026-05-13 09:15:05', qcUserName: '李质检' },
  { id: 102, qcRecordId: 1, productNo: 'P2026051300102', productName: '左侧导板', fileName: '左侧导板.stl', batchNo: 'B20260513001', isMedical: true, qcResult: 'qualified', qcTime: '2026-05-13 09:20:00', udiCode: 'UDI202605130102', udiGenerateTime: '2026-05-13 09:20:05', qcUserName: '李质检' },
  { id: 103, qcRecordId: 1, productNo: 'P2026051300103', productName: '右侧导板', fileName: '右侧导板.stl', batchNo: 'B20260513001', isMedical: true, qcResult: 'qualified', qcTime: '2026-05-13 09:25:00', udiCode: 'UDI202605130103', udiGenerateTime: '2026-05-13 09:25:05', qcUserName: '李质检' },
  { id: 104, qcRecordId: 1, productNo: 'P2026051300104', productName: '右侧导板', fileName: '右侧导板.stl', batchNo: 'B20260513001', isMedical: true, qcResult: 'unqualified', qcTime: '2026-05-13 09:30:00', unqualifiedReason: '尺寸偏差超公差', reworkType: 'to_print', qcUserName: '李质检' },
  { id: 105, qcRecordId: 1, productNo: 'P2026051300105', productName: '固定块A', fileName: '固定块A.stl', batchNo: 'B20260513001', isMedical: true, qcResult: '' },
  { id: 106, qcRecordId: 1, productNo: 'P2026051300106', productName: '固定块A', fileName: '固定块A.stl', batchNo: 'B20260513001', isMedical: true, qcResult: '' },
  { id: 107, qcRecordId: 1, productNo: 'P2026051300107', productName: '支撑架', fileName: '支撑架.stl', batchNo: 'B20260513001', isMedical: false, qcResult: '' },
  { id: 108, qcRecordId: 1, productNo: 'P2026051300108', productName: '支撑架', fileName: '支撑架.stl', batchNo: 'B20260513001', isMedical: false, qcResult: '' },

  { id: 201, qcRecordId: 2, productNo: 'P2026051300201', productName: '导向套筒', fileName: '导向套筒.stl', batchNo: 'B20260513002', isMedical: true, qcResult: '' },
  { id: 202, qcRecordId: 2, productNo: 'P2026051300202', productName: '导向套筒', fileName: '导向套筒.stl', batchNo: 'B20260513002', isMedical: true, qcResult: '' },
  { id: 203, qcRecordId: 2, productNo: 'P2026051300203', productName: '连接杆', fileName: '连接杆.stl', batchNo: 'B20260513002', isMedical: false, qcResult: '' },
  { id: 204, qcRecordId: 2, productNo: 'P2026051300204', productName: '连接杆', fileName: '连接杆.stl', batchNo: 'B20260513002', isMedical: false, qcResult: '' },
  { id: 205, qcRecordId: 2, productNo: 'P2026051300205', productName: '底座', fileName: '底座.stl', batchNo: 'B20260513002', isMedical: false, qcResult: '' },
];
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

.inspect-page {
  --primary: #0d9488;
  --primary-light: #ccfbf1;
  --primary-pale: #f0fdfa;
  --secondary: #1e3a5f;
  --accent: #f59e0b;
  --text: #0f172a;
  --text-muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;
  --bg: #f8fafc;
  --radius: 12px;
  --radius-sm: 8px;
}

.dialog-hero {
  display: flex; align-items: center; gap: 12px; margin-bottom: 0;
}
.dialog-icon {
  width: 44px; height: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.dialog-title { font-size: 16px; font-weight: 700; color: var(--text); }
.dialog-sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; font-family: "DM Mono", monospace; }

// ── QC 弹窗 body 容器 ────────────────────────────────────────────
.qc-dialog-body {
  padding: 8px;
}
.product-qc-dialog-body {
  display: flex; flex-direction: column; gap: 20px; padding: 4px 0;
}
.rework-dialog-body {
  display: flex; flex-direction: column; gap: 20px; padding: 4px 0;
}
.udi-dialog-body {
  display: flex; flex-direction: column; gap: 20px; padding: 4px 0;
}
.detail-dialog-body {
  display: flex; flex-direction: column; gap: 20px; padding: 4px 0;
}

// ── 批次信息栏 ───────────────────────────────────────────────────
.batch-info-bar {
  display: flex; gap: 0; background: var(--bg); border-radius: var(--radius-sm);
  padding: 12px 16px; margin-bottom: 16px; flex-wrap: wrap;
  border: 1px solid var(--border);
}
.bib-item {
  display: flex; flex-direction: column; gap: 2px; padding: 0 16px;
  border-right: 1px solid var(--border); flex: 1; min-width: 100px;
  &:first-child { padding-left: 0; }
  &:last-child { border-right: none; }
}
.bib-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.bib-value { font-size: 13px; font-weight: 600; color: var(--text); }

// ── 扫码输入区 ───────────────────────────────────────────────────
.scan-input-area {
  margin-bottom: 16px;
  .scan-input {
    :deep(.el-input__wrapper) { border-radius: var(--radius-sm); }
  }
  .scan-icon { color: var(--text-muted); }
}

// ── 产品质检列表 ─────────────────────────────────────────────────
.product-qc-list {
  border: 1px solid var(--border); border-radius: var(--radius-sm); overflow: hidden; margin-bottom: 16px;
}
.pql-header {
  display: grid; grid-template-columns: 180px 1fr 90px 140px 80px;
  background: #f9fafb; padding: 10px 16px; font-size: 12px; font-weight: 600;
  color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.3px;
  border-bottom: 1px solid var(--border);
}
.pql-body { max-height: 280px; overflow-y: auto; }
.pql-row {
  display: grid; grid-template-columns: 180px 1fr 90px 140px 80px;
  padding: 10px 16px; font-size: 13px; border-bottom: 1px solid var(--border);
  align-items: center; transition: background 0.15s;
  &:last-child { border-bottom: none; }
  &:hover { background: var(--bg); }
  &.status-qualified { background: #f0fdf4; }
  &.status-unqualified { background: #fff7ed; }
}
.pql-col-code { font-family: "DM Mono", monospace; font-size: 12px; }
.pql-col-status { display: flex; justify-content: center; }
.pql-col-time { font-size: 12px; color: var(--text-muted); }
.pql-col-action { display: flex; justify-content: center; gap: 4px; }

// ── 质检汇总栏 ───────────────────────────────────────────────────
.qc-summary-bar {
  display: flex; align-items: center; gap: 16px; padding: 14px 16px;
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm);
  flex-wrap: wrap;
}
.qs-stat {
  display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-muted);
  strong { font-size: 18px; font-weight: 700; }
  &.qs-qualified strong { color: #059669; }
  &.qs-unqualified strong { color: #dc2626; }
  &.qs-pending strong { color: #94a3b8; }
}
.qs-divider { color: var(--border); font-size: 18px; }
.qs-remark { flex: 1; min-width: 160px; }
.qs-actions { margin-left: auto; }

// ── 产品信息网格 ─────────────────────────────────────────────────
.prod-info-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
  background: var(--bg); border-radius: var(--radius-sm); padding: 14px 16px;
}
.pig-item { display: flex; flex-direction: column; gap: 2px; }
.pig-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.pig-value { font-size: 13px; font-weight: 600; color: var(--text); }

// ── 质检结果选择 ─────────────────────────────────────────────────
.qc-result-section { display: flex; flex-direction: column; gap: 10px; }
.qcr-label { font-size: 13px; font-weight: 600; color: var(--text); }
.required-star { color: #dc2626; margin-left: 2px; }
.qc-result-radios { display: flex; gap: 12px; }
.radio-label {
  display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600;
  padding: 6px 0;
}

// ── 不合格区域 ───────────────────────────────────────────────────
.unqualified-section { display: flex; flex-direction: column; gap: 8px; }
.uq-label { font-size: 13px; font-weight: 600; color: var(--text); }

// ── 返工方案选项 ─────────────────────────────────────────────────
.rework-options { display: flex; flex-direction: column; gap: 12px; }
.ro-label { font-size: 13px; font-weight: 600; color: var(--text); margin-bottom: 4px; }
.rework-option {
  display: flex; gap: 12px; padding: 16px; border: 2px solid var(--border); border-radius: var(--radius-sm);
  cursor: pointer; transition: all 0.2s;
  &:hover { border-color: #f59e0b; background: #fffbeb; }
  &.is-selected { border-color: #f59e0b; background: #fffbeb; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1); }
}
.ro-radio { display: flex; align-items: flex-start; padding-top: 2px; }
.ro-content { flex: 1; }
.ro-title {
  display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 6px;
}
.ro-desc { font-size: 12px; color: var(--text-muted); margin-bottom: 8px; }
.ro-tag {
  display: inline-block; font-size: 11px; padding: 2px 8px; border-radius: 20px; font-weight: 600;
  &.warning { background: #fef3c7; color: #92400e; }
  &.info { background: #dbeafe; color: #1e40af; }
}
.ro-post-process-select { margin: 8px 0; }

// ── UDI 信息 ─────────────────────────────────────────────────────
.udi-code-display {
  background: linear-gradient(135deg, #7c3aed, #6d28d9); border-radius: var(--radius-sm); padding: 20px;
  text-align: center; margin-bottom: 4px;
}
.udi-label { font-size: 12px; color: rgba(255,255,255,0.7); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
.udi-value { font-size: 20px; font-family: "DM Mono", monospace; color: #fff; font-weight: 700; letter-spacing: 1px; }
.udi-info-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
  background: var(--bg); border-radius: var(--radius-sm); padding: 14px 16px;
}
.uig-item { display: flex; flex-direction: column; gap: 2px; }
.uig-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.uig-value { font-size: 13px; font-weight: 600; color: var(--text); }
.udi-hint {
  display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted);
  padding: 8px 12px; background: #fff7ed; border-radius: var(--radius-sm);
}

// ── 详情弹窗 ────────────────────────────────────────────────────
.detail-section { display: flex; flex-direction: column; gap: 12px; }
.detail-section-title { font-size: 13px; font-weight: 700; color: var(--text); border-left: 3px solid var(--primary); padding-left: 8px; }
.detail-info-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
  background: var(--bg); border-radius: var(--radius-sm); padding: 14px 16px;
}
.dig-item { display: flex; flex-direction: column; gap: 2px; }
.dig-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.dig-value { font-size: 13px; font-weight: 600; color: var(--text); }
.detail-stats-row {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
}
.dsr-item {
  display: flex; align-items: center; gap: 12px; padding: 14px 16px;
  border-radius: var(--radius-sm); border: 1px solid var(--border);
}
.dsr-qualified { background: #f0fdf4; }
.dsr-unqualified { background: #fff7ed; }
.dsr-pending { background: #f8fafc; }
.dsr-progress { background: var(--primary-pale); }
.dsr-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(255,255,255,0.7); display: flex; align-items: center; justify-content: center; }
.dsr-value { font-size: 22px; font-weight: 700; color: var(--text); }
.dsr-label { font-size: 12px; color: var(--text-muted); }
.detail-remark {
  background: var(--bg); border-radius: var(--radius-sm); padding: 12px 16px;
  font-size: 13px; color: var(--text-muted); border-left: 3px solid var(--primary);
}

// ── 通用样式 ────────────────────────────────────────────────────
.mono { font-family: "DM Mono", monospace; }
.code-text { font-family: "DM Mono", monospace; font-size: 12px; }
.order-code { color: var(--secondary); font-weight: 600; }
.pkg-code { color: #7c3aed; font-weight: 600; }
.qty-badge { background: #f1f5f9; padding: 2px 8px; border-radius: 20px; font-size: 12px; font-weight: 600; }
.text-gray { color: #94a3b8; }
.text-success { color: #059669; font-weight: 600; }
.text-danger { color: #dc2626; font-weight: 600; }
.text-warning { color: #f59e0b; font-weight: 600; }
.table-actions { display: flex; align-items: center; gap: 2px; justify-content: center; flex-wrap: wrap; }
.table-actions .el-button { padding: 4px 6px; font-size: 12px; }
.time-text { font-size: 12px; color: var(--text-muted); }
</style>
