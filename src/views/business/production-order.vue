<template>
  <div class="production-page">

    <!-- ── Hero Header ── -->
    <header class="page-hero">
      <div class="hero-inner">
        <div class="hero-left">
          <div class="hero-badge">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Production
          </div>
          <h1 class="hero-title">生产工单管理</h1>
          <p class="hero-desc">管理生产工单全流程，分配设备、配置工序、跟踪进度，直至质检完成。</p>
        </div>
        <div class="hero-stats">
          <div v-for="stat in stats" :key="stat.label" class="stat-card" :style="{ '--accent': stat.color }">
            <div class="stat-icon">
              <svg v-if="stat.icon === 'icon-order'" width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 7h6M7 10h4M7 13h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
              <svg v-else-if="stat.icon === 'icon-pending'" width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M10 6v4l2.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
              <svg v-else-if="stat.icon === 'icon-producing'" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 2L12.5 7.5H18L13.5 11L15.5 17L10 13.5L4.5 17L6.5 11L2 7.5H7.5L10 2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
              <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            <div class="stat-body">
              <span class="stat-value">{{ stat.value }}</span>
              <span class="stat-label">{{ stat.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- ── Filter Bar ── -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-input v-model="filterKeyword" placeholder="搜索订单编号、产品名称…" prefix-icon="Search" clearable class="search-input" />
      </div>
      <div class="segment-tabs" role="tablist">
        <button v-for="step in productionStatusSteps" :key="step.value" class="seg-btn"
          :class="{ 'is-active': activeProductionStatus === step.value }"
          @click="switchProductionStatus(step.value)">
          {{ step.label }}
          <span class="seg-count">{{ step.count }}</span>
        </button>
      </div>
    </div>

    <!-- ── Main Content ── -->
    <div class="page-content">

      <!-- Order List Table -->
      <div class="order-list-wrap">
        <div class="list-header">
          <span class="list-title">工单列表</span>
          <span class="list-subtitle">共 {{ pagination.total }} 条记录</span>
        </div>
        <el-table :data="tableData" v-loading="loading" ref="tableRef"
          :header-cell-style="{ background: '#f4f8fd', color: '#1e3a5f', fontWeight: '600', fontSize: '12px' }"
          :row-class-name="tableRowClassName" stripe class="order-table">
          <el-table-column type="index" label="#" width="50" align="center" />

          <!-- 加急标记 -->
          <el-table-column label="加急" width="60" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.isUrgent" size="small" type="danger" effect="dark" class="urgent-tag">急</el-tag>
              <span v-else class="text-placeholder">—</span>
            </template>
          </el-table-column>

          <!-- 数据包编号（核心标识，与指令单对应） -->
          <el-table-column prop="packageCode" label="数据包编号" min-width="180" align="center">
            <template #default="{ row }">
              <span class="package-code">{{ row.packageCode }}</span>
            </template>
          </el-table-column>

          <!-- 生产编号 -->
          <el-table-column prop="productionCode" label="生产编号" min-width="160" align="center">
            <template #default="{ row }">
              <span v-if="row.productionCode" class="production-code">{{ row.productionCode }}</span>
              <span v-else class="text-placeholder">—</span>
            </template>
          </el-table-column>

          <!-- 生产批号 -->
          <el-table-column prop="batchNo" label="生产批号" min-width="130" align="center">
            <template #default="{ row }">
              <span v-if="row.batchNo" class="batch-no">{{ row.batchNo }}</span>
              <span v-else class="text-placeholder">—</span>
            </template>
          </el-table-column>

          <!-- 生产状态 + 当前工序 -->
          <el-table-column label="生产状态" width="180" align="center">
            <template #default="{ row }">
              <div class="status-process-cell">
                <el-tag size="small" :type="getProductionStatusTagType(row.productionStatus)" effect="light" round class="status-tag">
                  {{ row.productionStatusName }}
                </el-tag>
                <span v-if="row.currentProcessName" class="current-process">{{ row.currentProcessName }}</span>
              </div>
            </template>
          </el-table-column>

          <!-- 订单编号 -->
          <el-table-column prop="orderCode" label="订单编号" min-width="160">
            <template #default="{ row }">
              <span class="order-code">{{ row.orderCode }}</span>
            </template>
          </el-table-column>

          <el-table-column prop="businessTypeName" label="业务类型" width="90" align="center" />
          <el-table-column prop="patientName" label="患者姓名" width="80" align="center" />
          <el-table-column prop="hospitalName" label="医院" min-width="140" show-overflow-tooltip />
          <el-table-column prop="hospitalDeptName" label="科室" width="80" align="center" />
          <el-table-column prop="doctorName" label="医生" width="80" align="center" />

          <!-- 产品信息 -->
          <el-table-column label="产品" min-width="200">
            <template #default="{ row }">
              <div class="product-cell">
                <span class="product-names">{{ row.productName }}</span>
                <span class="product-qty">×{{ row.totalQuantity }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="materialName" label="材质" width="90" align="center" />

          <!-- 分配的打印机 -->
          <el-table-column prop="assignedPrinterName" label="打印机" width="120" align="center">
            <template #default="{ row }">
              <span v-if="row.assignedPrinterName" class="printer-name">{{ row.assignedPrinterName }}</span>
              <span v-else class="text-placeholder">—</span>
            </template>
          </el-table-column>

          <!-- 质检数量 -->
          <el-table-column label="合格/不合格" width="110" align="center">
            <template #default="{ row }">
              <div v-if="row.productionStatus === 'QC_COMPLETED' || row.productionStatus === 'COMPLETED'" class="qc-counts">
                <span class="qc-qualified">{{ row.qualifiedCount || 0 }}</span>
                <span class="qc-sep">/</span>
                <span class="qc-unqualified">{{ row.unqualifiedCount || 0 }}</span>
              </div>
              <span v-else class="text-placeholder">—</span>
            </template>
          </el-table-column>

          <el-table-column prop="expectedDeliveryDate" label="期望交付" width="110" align="center" />
          <el-table-column prop="createTime" label="创建时间" width="160" align="center" />

          <el-table-column label="操作" width="280" align="center" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button link type="info" size="small" @click="handleViewDetail(row)">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="2" stroke="currentColor" stroke-width="1.5"/><path d="M1 7s1.8-4 6-4 6 4 6 4-1.8 4-6 4-6-4-6-4Z" stroke="currentColor" stroke-width="1.5"/></svg>
                  预览
                </el-button>
                <el-button link type="primary" size="small" :disabled="row.productionStatus !== 'PENDING'" @click="handleAssignDevice(row)">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="4" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M4 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" stroke="currentColor" stroke-width="1.5"/><circle cx="5" cy="8" r="1" fill="currentColor"/><circle cx="9" cy="8" r="1" fill="currentColor"/></svg>
                  设备分配
                </el-button>
                <el-button link type="warning" size="small" :disabled="row.productionStatus !== 'DEVICE_ASSIGNED'" @click="handleProcessConfig(row)">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.5L2 4v6l5 2.5 5-2.5V4L7 1.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7" cy="7" r="1.5" stroke="currentColor" stroke-width="1.5"/></svg>
                  流程卡
                </el-button>
                <el-button link type="success" size="small" :disabled="row.productionStatus !== 'PROCESS_CONFIG'" @click="handleStartProduction(row)">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><polygon points="3,1 13,7 3,13" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
                  开始生产
                </el-button>
                <el-button link type="danger" size="small" :disabled="row.productionStatus !== 'IN_PRODUCTION'" @click="handleSubmitQC(row)">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l3.5 3.5L12 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  提交质检
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-bar">
          <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize"
            :total="pagination.total" :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>

    <!-- ── 设备分配弹窗 ── -->
    <el-dialog v-model="assignDialogVisible" title="" width="640px" destroy-on-close class="assign-dialog">
      <template #header>
        <div class="dialog-hero">
          <div class="dialog-icon">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="2" y="6" width="18" height="12" rx="3" stroke="white" stroke-width="1.8"/><path d="M6 6V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1" stroke="white" stroke-width="1.8"/><circle cx="8" cy="12" r="1.5" fill="white"/><circle cx="14" cy="12" r="1.5" fill="white"/></svg>
          </div>
          <div class="dialog-hero-text">
            <span class="dialog-title">设备分配</span>
            <span class="dialog-sub">为工单分配各工序所需的生产设备</span>
          </div>
        </div>
      </template>

      <div class="assign-meta">
        <div class="meta-row">
          <span class="meta-label">数据包编号</span>
          <span class="meta-value mono">{{ assignForm.packageCode }}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">产品</span>
          <span class="meta-value">{{ assignForm.productName }}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">材质</span>
          <span class="meta-value">{{ assignForm.materialName }}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">数量</span>
          <span class="meta-value">{{ assignForm.totalQuantity }} 件</span>
        </div>
      </div>

      <div class="process-steps-list">
        <div class="step-header">
          <span class="col-step">工序</span>
          <span class="col-device">分配设备</span>
          <span class="col-toggle">启用</span>
        </div>
        <div v-for="(process, index) in availableProcesses" :key="process.value"
          class="step-row" :class="{ 'is-enabled': process.selected }"
          :style="{ animationDelay: `${index * 60}ms` }">
          <div class="col-step">
            <div class="step-num">{{ index + 1 }}</div>
            <div class="step-info">
              <span class="step-name">{{ process.label }}</span>
              <span class="step-type">{{ PROCESS_STEP_MAP[process.value] }}</span>
            </div>
          </div>
          <div class="col-device">
            <el-select v-model="process.deviceCode" placeholder="选择设备" :disabled="!process.selected"
              filterable clearable size="default" class="device-select">
              <template #prefix>
                <el-icon><Setting /></el-icon>
              </template>
              <el-option v-for="device in getDevicesByType(process.deviceType)" :key="device.id"
                :label="device.deviceName" :value="device.deviceCode" :disabled="device.status !== '1'">
                <div class="device-option">
                  <span class="opt-name">{{ device.deviceName }}</span>
                  <span class="opt-meta">
                    <span class="opt-status" :class="`s-${device.status}`">{{ getDeviceStatusName(device.status) }}</span>
                    <span class="opt-model">{{ device.deviceModel }}</span>
                  </span>
                </div>
              </el-option>
            </el-select>
          </div>
          <div class="col-toggle">
            <el-switch v-model="process.selected" :disabled="process.value === 'DESIGN'" @change="handleProcessToggle(process)" />
          </div>
        </div>
      </div>

      <div class="assign-footer-bar">
        <div class="footer-stat">
          <span class="stat-item"><span class="dot blue"></span>已选工序：<strong>{{ selectedProcessCount }}</strong></span>
          <span class="stat-item"><span class="dot green"></span>已分配设备：<strong>{{ assignedDeviceCount }}</strong></span>
          <span class="stat-item"><span class="dot orange"></span>待分配：<strong>{{ selectedProcessCount - assignedDeviceCount }}</strong></span>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="assignDialogVisible = false">取消</el-button>
          <el-button type="primary" :disabled="selectedProcessCount === 0 || assignedDeviceCount < selectedProcessCount" @click="handleConfirmAssign">
            确认分配
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- ── 工单详情弹窗 ── -->
    <el-dialog v-model="detailDialogVisible" title="" width="780px" destroy-on-close class="detail-dialog">
      <template #header>
        <div class="dialog-hero">
          <div class="dialog-icon" style="background: linear-gradient(135deg, #1e6fd9, #0d9488)">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="3" y="3" width="16" height="16" rx="4" stroke="white" stroke-width="1.8"/><path d="M7 8h8M7 11h6M7 14h4" stroke="white" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div class="dialog-hero-text">
            <span class="dialog-title">工单详情</span>
            <span class="dialog-sub">{{ currentOrder?.orderCode }}</span>
          </div>
        </div>
      </template>
      <div class="detail-grid">
        <div class="detail-section">
          <div class="detail-section-title">基本信息</div>
          <div class="detail-rows">
            <div class="detail-row"><span class="dr-label">数据包编号</span><span class="dr-value mono">{{ currentOrder?.packageCode }}</span></div>
            <div class="detail-row"><span class="dr-label">订单编号</span><span class="dr-value mono">{{ currentOrder?.orderCode }}</span></div>
            <div class="detail-row"><span class="dr-label">生产编号</span><span class="dr-value mono">{{ currentOrder?.productionCode || '-' }}</span></div>
            <div class="detail-row"><span class="dr-label">生产批号</span><span class="dr-value mono">{{ currentOrder?.batchNo || '-' }}</span></div>
            <div class="detail-row"><span class="dr-label">生产状态</span><el-tag size="small" :type="getProductionStatusTagType(currentOrder?.productionStatus || '')" effect="light">{{ currentOrder?.productionStatusName }}</el-tag></div>
            <div class="detail-row"><span class="dr-label">当前工序</span><span class="dr-value">{{ currentOrder?.currentProcessName || '-' }}</span></div>
            <div class="detail-row"><span class="dr-label">业务类型</span><span class="dr-value">{{ currentOrder?.businessTypeName }}</span></div>
            <div class="detail-row"><span class="dr-label">加急</span><el-tag v-if="currentOrder?.isUrgent" size="small" type="danger" effect="light">是</el-tag><span v-else class="dr-value">否</span></div>
          </div>
        </div>
        <div class="detail-section">
          <div class="detail-section-title">客户信息</div>
          <div class="detail-rows">
            <div class="detail-row"><span class="dr-label">患者姓名</span><span class="dr-value">{{ currentOrder?.patientName }}</span></div>
            <div class="detail-row"><span class="dr-label">医院</span><span class="dr-value">{{ currentOrder?.hospitalName }}</span></div>
            <div class="detail-row"><span class="dr-label">科室</span><span class="dr-value">{{ currentOrder?.hospitalDeptName }}</span></div>
            <div class="detail-row"><span class="dr-label">医生</span><span class="dr-value">{{ currentOrder?.doctorName }}</span></div>
            <div class="detail-row"><span class="dr-label">地区</span><span class="dr-value">{{ currentOrder?.areaName }}</span></div>
            <div class="detail-row"><span class="dr-label">期望交付</span><span class="dr-value">{{ currentOrder?.expectedDeliveryDate || '-' }}</span></div>
            <div class="detail-row"><span class="dr-label">操作员</span><span class="dr-value">{{ currentOrder?.assignedOperatorName || '待指派' }}</span></div>
            <div class="detail-row"><span class="dr-label">创建时间</span><span class="dr-value">{{ currentOrder?.createTime }}</span></div>
          </div>
        </div>
        <div class="detail-section">
          <div class="detail-section-title">产品信息</div>
          <div class="detail-rows">
            <div class="detail-row"><span class="dr-label">产品名称</span><span class="dr-value primary">{{ currentOrder?.productName }}</span></div>
            <div class="detail-row"><span class="dr-label">材质</span><span class="dr-value">{{ currentOrder?.materialName }}</span></div>
            <div class="detail-row"><span class="dr-label">颜色</span><span class="dr-value">{{ currentOrder?.colorName || '-' }}</span></div>
            <div class="detail-row"><span class="dr-label">打印数量</span><span class="dr-value">{{ currentOrder?.totalQuantity }} 件</span></div>
            <div class="detail-row"><span class="dr-label">打印机</span><span class="dr-value">{{ currentOrder?.assignedPrinterName || '-' }}</span></div>
            <div class="detail-row"><span class="dr-label">文件数量</span><span class="dr-value">{{ currentOrder?.packageFileCount }} 个</span></div>
          </div>
        </div>
        <div class="detail-section" v-if="currentOrder?.productionStatus === 'QC_COMPLETED' || currentOrder?.productionStatus === 'COMPLETED'">
          <div class="detail-section-title">质检信息</div>
          <div class="detail-rows">
            <div class="detail-row"><span class="dr-label">合格数量</span><span class="dr-value" style="color: #059669">{{ currentOrder?.qualifiedCount }} 件</span></div>
            <div class="detail-row"><span class="dr-label">不合格数量</span><span class="dr-value" style="color: #dc2626">{{ currentOrder?.unqualifiedCount }} 件</span></div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- ── 流程卡配置弹窗 ── -->
    <el-dialog v-model="flowCardDialogVisible" title="" width="900px" destroy-on-close class="flow-dialog">
      <template #header>
        <div class="dialog-hero">
          <div class="dialog-icon" style="background: linear-gradient(135deg, #d97706, #dc2626)">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M11 2L14 8H20L15 12L17 19L11 15L5 19L7 12L2 8H8L11 2Z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/></svg>
          </div>
          <div class="dialog-hero-text">
            <span class="dialog-title">流程卡配置</span>
            <span class="dialog-sub">查看工单信息与工序配置，功能模式可按需调整</span>
          </div>
        </div>
      </template>

      <!-- 流程进度 -->
      <div class="flow-track">
        <div v-for="(step, index) in flowSteps" :key="step.value" class="flow-step-item" :class="{ 'is-active': activeProcessTab === step.value, 'is-done': isStepDone(step.value) }" @click="activeProcessTab = step.value">
          <div class="fs-indicator">
            <div class="fs-dot">
              <el-icon v-if="isStepDone(step.value)" class="fs-check"><Check /></el-icon>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div v-if="index < flowSteps.length - 1" class="fs-line"></div>
          </div>
          <span class="fs-label">{{ step.label }}</span>
        </div>
      </div>

      <!-- 流程卡主体 -->
      <div class="flow-body">

        <!-- 基本信息（只读展示） -->
        <div class="fc-section base-section">
          <div class="fc-section-header">
            <div class="fc-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M5 6h6M5 8.5h4M5 11h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </div>
            <span class="fc-section-title">基本信息</span>
          </div>
          <div class="base-grid">
            <div class="base-field">
              <label>数据包编号</label>
              <div class="field-display mono">{{ flowCardForm.packageCode || '-' }}</div>
            </div>
            <div class="base-field">
              <label>生产编号</label>
              <div class="field-display mono">{{ flowCardForm.productionCode || '-' }}</div>
            </div>
            <div class="base-field">
              <label>生产批号</label>
              <div class="field-display mono">{{ flowCardForm.batchNo || '-' }}</div>
            </div>
            <div class="base-field">
              <label>材质</label>
              <div class="field-display">{{ getMaterialName(flowCardForm.materialName) }}</div>
            </div>
            <div class="base-field">
              <label>生产数量</label>
              <div class="field-display">{{ flowCardForm.totalQuantity }} 件</div>
            </div>
            <div class="base-field">
              <label>3D打印机开始时间</label>
              <div class="field-display">{{ formatDateTime(flowCardForm.printStartTime) }}</div>
            </div>
            <div class="base-field">
              <label>3D打印机结束时间</label>
              <div class="field-display">{{ formatDateTime(flowCardForm.printEndTime) }}</div>
            </div>
            <div class="base-field">
              <label>原材料批号</label>
              <div class="field-display">{{ flowCardForm.materialBatchNo || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 工序配置 -->
        <div class="fc-section process-section">
          <div class="fc-section-header">
            <div class="fc-icon" :class="`fi-${activeProcessTab.toLowerCase()}`">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M8 5v3l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </div>
            <span class="fc-section-title">{{ getProcessTitle(activeProcessTab) }}</span>
            <span class="fc-section-sub">{{ getProcessSubtitle(activeProcessTab) }}</span>
          </div>

          <div class="process-config-area">
            <!-- 设计工序 -->
            <div v-show="activeProcessTab === 'DESIGN'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.designProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.designProcess.deviceCode || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>开始时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.designProcess.startTime) }}</div>
                </div>
                <div class="cfg-field">
                  <label>结束时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.designProcess.endTime) }}</div>
                </div>
              </div>
              <div class="config-hint">
                <el-icon><InfoFilled /></el-icon>
                设计工序无功能模式配置
              </div>
            </div>

            <!-- 3D打印机成型工序 -->
            <div v-show="activeProcessTab === 'PRINT'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.printProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.printProcess.deviceCode || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>层厚</label>
                  <el-select v-model="flowCardForm.printProcess.layerThickness" placeholder="选择层厚" size="default" style="width: 100%">
                    <el-option label="50μm" value="50" />
                    <el-option label="100μm" value="100" />
                    <el-option label="200μm" value="200" />
                  </el-select>
                </div>
                <div class="cfg-field">
                  <label>激光器功率 (W)</label>
                  <el-input-number v-model="flowCardForm.printProcess.laserPower" :min="0" :max="500" size="default" style="width: 100%" />
                </div>
              </div>
            </div>

            <!-- 酒精清洗含打磨工序 -->
            <div v-show="activeProcessTab === 'WASH'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.washProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.washProcess.deviceCode || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>浸泡模式</label>
                  <el-select v-model="flowCardForm.washProcess.soakMode" placeholder="选择模式" size="default" style="width: 100%">
                    <el-option label="标准清洗" value="STANDARD" />
                    <el-option label="深度清洗" value="DEEP" />
                    <el-option label="快速清洗" value="QUICK" />
                  </el-select>
                </div>
              </div>
              <div class="config-row">
                <div class="cfg-field">
                  <label>浸润开始时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.washProcess.soakStartTime) }}</div>
                </div>
                <div class="cfg-field">
                  <label>浸润结束时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.washProcess.soakEndTime) }}</div>
                </div>
              </div>
            </div>

            <!-- UV固化工序 -->
            <div v-show="activeProcessTab === 'CURING'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.curingProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.curingProcess.deviceCode || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>固化模式</label>
                  <el-select v-model="flowCardForm.curingProcess.curingMode" placeholder="选择模式" size="default" style="width: 100%">
                    <el-option label="标准固化" value="STANDARD" />
                    <el-option label="强力固化" value="STRONG" />
                    <el-option label="快速固化" value="QUICK" />
                  </el-select>
                </div>
              </div>
              <div class="config-row">
                <div class="cfg-field">
                  <label>固化开始时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.curingProcess.startTime) }}</div>
                </div>
                <div class="cfg-field">
                  <label>固化结束时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.curingProcess.endTime) }}</div>
                </div>
              </div>
            </div>

            <!-- 超生清洗工序 -->
            <div v-show="activeProcessTab === 'ULTRASONIC'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.ultrasonicProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.ultrasonicProcess.deviceCode || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>清洗模式</label>
                  <el-select v-model="flowCardForm.ultrasonicProcess.cleanMode" placeholder="选择模式" size="default" style="width: 100%">
                    <el-option label="标准清洗" value="STANDARD" />
                    <el-option label="强力清洗" value="STRONG" />
                    <el-option label="轻柔清洗" value="GENTLE" />
                  </el-select>
                </div>
                <div class="cfg-field">
                  <label>加热</label>
                  <el-switch v-model="flowCardForm.ultrasonicProcess.heating" />
                </div>
              </div>
              <div class="config-row">
                <div class="cfg-field">
                  <label>清洗开始时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.ultrasonicProcess.startTime) }}</div>
                </div>
                <div class="cfg-field">
                  <label>清洗结束时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.ultrasonicProcess.endTime) }}</div>
                </div>
              </div>
            </div>

            <!-- 干燥工序 -->
            <div v-show="activeProcessTab === 'DRY'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.dryProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.dryProcess.deviceCode || '-' }}</div>
                </div>
              </div>
              <div class="config-row">
                <div class="cfg-field">
                  <label>开始时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.dryProcess.startTime) }}</div>
                </div>
                <div class="cfg-field">
                  <label>结束时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.dryProcess.endTime) }}</div>
                </div>
              </div>
              <div class="config-hint">
                <el-icon><InfoFilled /></el-icon>
                干燥工序无功能模式配置
              </div>
            </div>

            <!-- 包装工序 -->
            <div v-show="activeProcessTab === 'PACK'" class="config-block">
              <div class="config-row">
                <div class="cfg-field">
                  <label>关键设备</label>
                  <div class="field-display">{{ getDeviceDisplayName(flowCardForm.packProcess.deviceCode) || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>设备编号</label>
                  <div class="field-display">{{ flowCardForm.packProcess.deviceCode || '-' }}</div>
                </div>
                <div class="cfg-field">
                  <label>热材温度 (℃)</label>
                  <el-input-number v-model="flowCardForm.packProcess.sealTemp" :min="0" :max="300" size="default" style="width: 100%" />
                </div>
                <div class="cfg-field">
                  <label>封装时间 (秒)</label>
                  <el-input-number v-model="flowCardForm.packProcess.sealTime" :min="0" :max="60" size="default" style="width: 100%" />
                </div>
              </div>
              <div class="config-row">
                <div class="cfg-field">
                  <label>开始时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.packProcess.startTime) }}</div>
                </div>
                <div class="cfg-field">
                  <label>结束时间</label>
                  <div class="field-display">{{ formatDateTime(flowCardForm.packProcess.endTime) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 产品明细（只读展示） -->
        <div class="fc-section product-section">
          <div class="fc-section-header">
            <div class="fc-icon" style="background: linear-gradient(135deg, #0d9488, #059669)">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="5" width="12" height="9" rx="2" stroke="white" stroke-width="1.5"/><path d="M5 5V4a3 3 0 0 1 6 0v1" stroke="white" stroke-width="1.5"/></svg>
            </div>
            <span class="fc-section-title">产品明细</span>
            <span class="fc-section-sub">共 {{ flowCardForm.products.length }} 个产品</span>
          </div>
          <el-table :data="flowCardForm.products" border size="default" class="product-table">
            <el-table-column label="序号" type="index" width="60" align="center" />
            <el-table-column label="产品编号" prop="productCode" min-width="150">
              <template #default="{ row }">
                <span class="product-code-text">{{ row.productCode || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="产品名称" prop="productName" min-width="160" />
            <el-table-column label="型号" prop="model" width="140">
              <template #default="{ row }">
                {{ row.model || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="STL文件" prop="stlFile" min-width="180">
              <template #default="{ row }">
                <span class="stl-file-text">{{ row.stlFile || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="数量" prop="qty" width="80" align="center">
              <template #default="{ row }">
                {{ row.qty }} 件
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <template #footer>
        <div class="flow-dialog-footer">
          <div class="footer-hint">
            <el-icon><InfoFilled /></el-icon>
            仅功能模式字段可编辑，其余数据仅供查看
          </div>
          <div class="footer-actions">
            <el-button type="info" @click="handleOpenPreview">
              <el-icon><View /></el-icon> 查看图纸/指令单
            </el-button>
            <el-button @click="flowCardDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handleSaveFlowCard">
              <el-icon><Check /></el-icon> 保存流程卡
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- ── 开始生产弹窗 ── -->
    <el-dialog v-model="startProductionDialogVisible" title="" width="1000px" destroy-on-close class="start-prod-dialog">
      <template #header>
        <div class="dialog-hero">
          <div class="dialog-icon" style="background: linear-gradient(135deg, #059669, #0d9488)">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><polygon points="4,1 20,11 4,21" stroke="white" stroke-width="1.8" stroke-linejoin="round" fill="white" fill-opacity="0.2"/></svg>
          </div>
          <div class="dialog-hero-text">
            <span class="dialog-title">开始生产</span>
            <span class="dialog-sub">确认生产参数，启动流水线作业</span>
          </div>
        </div>
      </template>

      <!-- 生产信息条 -->
      <div class="prod-info-strip">
        <div class="pis-item">
          <span class="pis-label">数据包编号</span>
          <span class="pis-value mono">{{ startProductionForm.packageCode }}</span>
        </div>
        <div class="pis-sep"></div>
        <div class="pis-item">
          <span class="pis-label">生产编号</span>
          <span class="pis-value mono">{{ startProductionForm.productionCode }}</span>
        </div>
        <div class="pis-sep"></div>
        <div class="pis-item">
          <span class="pis-label">生产批号</span>
          <span class="pis-value mono">{{ startProductionForm.batchNo }}</span>
        </div>
        <div class="pis-sep"></div>
        <div class="pis-item">
          <span class="pis-label">打印开始时间</span>
          <el-date-picker v-model="startProductionForm.printStartTime" type="datetime" placeholder="选择时间" size="small" style="width: 170px" />
        </div>
        <div class="pis-sep"></div>
        <div class="pis-item">
          <span class="pis-label">预计结束时间</span>
          <el-date-picker v-model="startProductionForm.printEndTime" type="datetime" placeholder="选择时间" size="small" style="width: 170px" />
        </div>
      </div>

      <!-- 工序流水线 -->
      <div class="prod-pipeline">
        <div v-for="(step, index) in productionSteps" :key="step.value"
          class="pipeline-step" :class="{
            'is-active': activeProductionStep === step.value,
            'is-done': isStepCompleted(step.value)
          }">
          <div class="ps-num">{{ index + 1 }}</div>
          <div class="ps-icon">
            <svg v-if="step.value === 'PRINT'" width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="5" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="5" y="2" width="8" height="3" rx="1" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="10" r="1.5" fill="currentColor"/></svg>
            <svg v-else-if="step.value === 'WASH'" width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 14c2-4 4-6 6-6s4 2 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="6" cy="7" r="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="7" r="1.5" stroke="currentColor" stroke-width="1.5"/></svg>
            <svg v-else-if="step.value === 'CURING'" width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M9 2v2M9 14v2M2 9h2M14 9h2M4.2 4.2l1.4 1.4M12.4 12.4l1.4 1.4M4.2 13.8l1.4-1.4M12.4 5.6l1.4-1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            <svg v-else-if="step.value === 'ULTRASONIC'" width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M5 7l4-4 4 4M5 11l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <svg v-else-if="step.value === 'DRY'" width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 6h12M6 6v9M9 6v9M12 6v9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            <svg v-else width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="7" width="14" height="9" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M5 7V5a4 4 0 0 1 8 0v2" stroke="currentColor" stroke-width="1.5"/></svg>
          </div>
          <span class="ps-label">{{ step.label }}</span>
          <el-icon v-if="isStepCompleted(step.value)" class="ps-done-icon"><Check /></el-icon>
        </div>
      </div>

      <!-- 产品列表 -->
      <div class="prod-products">
        <div class="pp-header">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="5" width="12" height="9" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M5 5V4a3 3 0 0 1 6 0v1" stroke="currentColor" stroke-width="1.5"/></svg>
          <span>产品列表</span>
          <span class="pp-count">共 {{ startProductionForm.products.length }} 个产品</span>
        </div>
        <div class="prod-table">
          <div class="prod-table-header">
            <div class="th-num">序号</div>
            <div class="th-name">产品名称</div>
            <div class="th-model">产品型号</div>
            <div class="th-qty">数量</div>
            <div class="th-stl">STL文件</div>
            <div class="th-code">产品编号</div>
            <div class="th-actions">打印操作</div>
          </div>
          <div v-for="(product, index) in startProductionForm.products" :key="index" class="prod-table-row">
            <div class="td-num">{{ index + 1 }}</div>
            <div class="td-name">{{ product.productName }}</div>
            <div class="td-model">{{ product.model || '-' }}</div>
            <div class="td-qty">{{ product.qty }} 件</div>
            <div class="td-stl">{{ product.stlFile || '-' }}</div>
            <div class="td-code">{{ product.productCode || '-' }}</div>
            <div class="td-actions">
              <el-button size="small" type="primary" @click="handlePrintModel(product)">
                <el-icon><Printer /></el-icon> 模型打印
              </el-button>
              <el-button size="small" type="primary" @click="handlePrintLabel(product)">
                <el-icon><PriceTag /></el-icon> 打印标签
              </el-button>
              <el-button size="small" type="primary" @click="handlePrintCertificate(product)">
                <el-icon><Document /></el-icon> 打印合格证
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部操作 -->
      <template #footer>
        <div class="start-prod-footer">
          <div class="spf-left">
            <div class="spf-info">
              <span class="spf-badge">当前工序</span>
              <span class="spf-step">{{ getCurrentStepLabel() }}</span>
            </div>
            <div class="prod-step-hint">{{ getStepDescription() }}</div>
          </div>
          <div class="spf-actions">
            <el-button v-if="activeProductionStep === 'PRINT' && !allPrintDone" type="info" disabled>
              <el-icon><Printer /></el-icon>
              等待打印完成...
            </el-button>
            <el-button v-else-if="activeProductionStep !== 'PACK'" type="primary" @click="handleFinishCurrentStep">
              完成「{{ getCurrentStepLabel() }}」
              <el-icon><ArrowRight /></el-icon>
            </el-button>
            <el-button v-else type="success" @click="handleFinishCurrentStep">
              <el-icon><Check /></el-icon> 确定提交质检
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- ── 预览图纸/指令单弹窗 ── -->
    <el-dialog
      v-model="previewDialogVisible"
      title=""
      width="900px"
      destroy-on-close
      class="preview-dialog"
      @close="handlePreviewDialogClose"
    >
      <template #header>
        <div class="dialog-hero">
          <div class="dialog-icon" style="background: linear-gradient(135deg, #7c3aed, #a855f7)">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="2" y="3" width="18" height="16" rx="3" stroke="white" stroke-width="1.8"/><path d="M6 8h10M6 12h6M6 16h8" stroke="white" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div class="dialog-hero-text">
            <span class="dialog-title">图纸与指令单</span>
            <span class="dialog-sub">查看并下载工单相关的设计图纸和作业指导文件</span>
          </div>
        </div>
      </template>

      <!-- Tab 切换 -->
      <div class="preview-tabs">
        <button
          class="preview-tab"
          :class="{ 'is-active': previewActiveTab === 'drawing' }"
          @click="previewActiveTab = 'drawing'"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M5 6h6M5 9h4M5 12h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          <span>设计图纸</span>
          <span class="tab-count">{{ mockDrawings.length }}</span>
        </button>
        <button
          class="preview-tab"
          :class="{ 'is-active': previewActiveTab === 'instruction' }"
          @click="previewActiveTab = 'instruction'"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 2h6l4 4v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.5"/><path d="M9 2v4h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          <span>指令单</span>
          <span class="tab-count">{{ mockInstructions.length }}</span>
        </button>
      </div>

      <!-- 预览区 -->
      <div class="preview-area">
        <!-- 文件列表 -->
        <div class="preview-list" :class="{ 'has-preview': currentPreviewFile }">
          <!-- 图纸列表 -->
          <div v-show="previewActiveTab === 'drawing'" class="file-list">
            <div v-if="mockDrawings.length === 0" class="empty-state">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect x="8" y="6" width="32" height="36" rx="4" stroke="#d0dfe9" stroke-width="2"/><path d="M16 18h16M16 26h10M16 34h12" stroke="#d0dfe9" stroke-width="2" stroke-linecap="round"/></svg>
              <span>暂无图纸文件</span>
            </div>
            <div
              v-for="file in mockDrawings"
              :key="file.id"
              class="file-item"
              :class="{ 'is-selected': currentPreviewFile?.id === file.id && previewActiveTab === 'drawing' }"
              @click="handlePreviewFile(file)"
            >
              <div class="file-icon drawing">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="2" stroke="white" stroke-width="1.5"/><path d="M7 10h6M10 7v6" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>
              </div>
              <div class="file-info">
                <span class="file-name">{{ file.fileName }}</span>
                <div class="file-meta">
                  <span class="meta-tag version">{{ file.version }}</span>
                  <span class="meta-tag size">{{ file.fileSize }}</span>
                  <span class="meta-tag status" :class="file.status">{{ file.status === 'confirmed' ? '已确认' : '待确认' }}</span>
                </div>
                <span class="file-time">{{ file.uploadTime }}</span>
              </div>
              <div class="file-actions">
                <el-button size="small" type="primary" @click.stop="handlePreviewFile(file)">
                  <el-icon><View /></el-icon> 预览
                </el-button>
                <el-button size="small" type="default" @click.stop="handleDownloadFile(file, 'drawing')">
                  <el-icon><Download /></el-icon>
                </el-button>
              </div>
            </div>
          </div>

          <!-- 指令单列表 -->
          <div v-show="previewActiveTab === 'instruction'" class="file-list">
            <div v-if="mockInstructions.length === 0" class="empty-state">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M14 6h14l10 10v26H14V6Z" stroke="#d0dfe9" stroke-width="2" stroke-linejoin="round"/><path d="M24 6v10h10" stroke="#d0dfe9" stroke-width="2" stroke-linecap="round"/></svg>
              <span>暂无指令单文件</span>
            </div>
            <div
              v-for="file in mockInstructions"
              :key="file.id"
              class="file-item"
              :class="{ 'is-selected': currentPreviewFile?.id === file.id && previewActiveTab === 'instruction' }"
              @click="handlePreviewFile(file)"
            >
              <div class="file-icon instruction">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M5 3h7l3 3v11H5V3Z" stroke="white" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 3v3h3" stroke="white" stroke-width="1.5" stroke-linecap="round"/><path d="M8 10h4M8 13h2" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>
              </div>
              <div class="file-info">
                <span class="file-name">{{ file.fileName }}</span>
                <div class="file-meta">
                  <span class="meta-tag type">{{ file.instructionType }}</span>
                  <span class="meta-tag version">{{ file.version }}</span>
                  <span class="meta-tag size">{{ file.fileSize }}</span>
                </div>
                <span class="file-time">{{ file.uploadTime }}</span>
              </div>
              <div class="file-actions">
                <el-button size="small" type="primary" @click.stop="handlePreviewFile(file)">
                  <el-icon><View /></el-icon> 预览
                </el-button>
                <el-button size="small" type="default" @click.stop="handleDownloadFile(file, 'instruction')">
                  <el-icon><Download /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 文件预览区 -->
        <div v-if="currentPreviewFile" class="preview-panel">
          <div class="preview-header">
            <div class="preview-title">
              <span class="preview-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M5 8h6M8 5v6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
              </span>
              <span>{{ currentPreviewFile.fileName }}</span>
            </div>
            <el-button size="small" type="primary" @click="handleDownloadFile(currentPreviewFile, previewActiveTab)">
              <el-icon><Download /></el-icon> 下载
            </el-button>
          </div>
          <div class="preview-content" v-loading="previewFileLoading">
            <div v-if="previewFileLoading" class="preview-loading">
              <el-icon class="is-loading" size="32"><Loading /></el-icon>
              <span>正在加载预览...</span>
            </div>
            <div v-else class="preview-placeholder">
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none"><rect x="10" y="5" width="60" height="70" rx="6" stroke="#d0dfe9" stroke-width="2"/><path d="M25 25h30M25 40h20M25 55h25" stroke="#d0dfe9" stroke-width="2" stroke-linecap="round"/><circle cx="55" cy="55" r="12" fill="#f0f8ff" stroke="#1e6fd9" stroke-width="2"/><path d="M55 49v12M49 55h12" stroke="#1e6fd9" stroke-width="2" stroke-linecap="round"/></svg>
              <div class="preview-info">
                <p class="preview-filename">{{ currentPreviewFile.fileName }}</p>
                <p class="preview-meta">{{ currentPreviewFile.fileSize }} · {{ currentPreviewFile.version }} · {{ currentPreviewFile.uploadTime }}</p>
              </div>
              <p class="preview-tip">文件预览需要在浏览器中打开PDF文件</p>
              <div class="preview-actions">
                <el-button type="primary" @click="handleDownloadFile(currentPreviewFile, previewActiveTab)">
                  <el-icon><Download /></el-icon> 下载文件
                </el-button>
                <el-button @click="handleClosePreview">
                  <el-icon><Close /></el-icon> 关闭预览
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Check, Setting, ArrowRight, Plus, InfoFilled, Printer, PriceTag, Document, View, Download, Loading, Close } from "@element-plus/icons-vue";
import { formatDateTime } from "@/utils/format";
import DialogModal from "@/components/dialogModal.vue";
import { MOCK_DEVICE_LIST, DEVICE_TYPE_MAP, DEVICE_STATUS_MAP, PROCESS_STEP_MAP, type DeviceItem } from "./production-device";

const tableRef = ref();
const loading = ref(false);
const tableData = ref<any[]>([]);
const filterKeyword = ref("");
const pagination = reactive({ currentPage: 1, pageSize: 10, total: 0 });

// ── 统计数据 ────────────────────────────────────────────────────────
const stats = computed(() => [
  { label: "工单总数", value: MOCK_PRODUCTION_LIST.length, icon: "icon-order", color: "#1e6fd9" },
  { label: "待生产", value: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "PENDING").length, icon: "icon-pending", color: "#d97706" },
  { label: "生产中", value: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "IN_PRODUCTION").length, icon: "icon-producing", color: "#059669" },
  { label: "已完成", value: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "COMPLETED" || d.productionStatus === "QC_COMPLETED").length, icon: "icon-completed", color: "#909399" },
]);

// ── 状态Tab ─────────────────────────────────────────────────────────
const productionStatusSteps = computed(() => [
  { label: "全部", value: "", count: MOCK_PRODUCTION_LIST.length },
  { label: "待生产", value: "PENDING", count: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "PENDING").length },
  { label: "已分配", value: "DEVICE_ASSIGNED", count: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "DEVICE_ASSIGNED").length },
  { label: "流程配置", value: "PROCESS_CONFIG", count: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "PROCESS_CONFIG").length },
  { label: "生产中", value: "IN_PRODUCTION", count: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "IN_PRODUCTION").length },
  { label: "已完成", value: "COMPLETED", count: MOCK_PRODUCTION_LIST.filter(d => d.productionStatus === "COMPLETED" || d.productionStatus === "QC_COMPLETED").length },
]);
const activeProductionStatus = ref("");

// ── 设备分配 ────────────────────────────────────────────────────────
const assignDialogVisible = ref(false);
const assignForm = reactive({
  packageCode: "",
  productName: "",
  materialName: "",
  totalQuantity: 0,
});

interface ProcessDeviceItem { value: string; label: string; deviceType: string; selected: boolean; deviceCode: string; }

const availableProcesses = ref<ProcessDeviceItem[]>([
  { value: "DESIGN", label: "设计", deviceType: "OTHER", selected: true, deviceCode: "" },
  { value: "PRINT", label: "3D打印", deviceType: "PRINTER", selected: false, deviceCode: "" },
  { value: "WASH", label: "酒精清洗", deviceType: "WASHER", selected: false, deviceCode: "" },
  { value: "CURING", label: "UV固化", deviceType: "CURING", selected: false, deviceCode: "" },
  { value: "ULTRASONIC", label: "超声波", deviceType: "ULTRASONIC", selected: false, deviceCode: "" },
  { value: "DRY", label: "干燥", deviceType: "DRY", selected: false, deviceCode: "" },
  { value: "PACK", label: "包装", deviceType: "PACK", selected: false, deviceCode: "" },
]);

const getDevicesByType = (deviceType: string) =>
  MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === deviceType);

const getDeviceStatusName = (status: string) => DEVICE_STATUS_MAP[status] || status;

const selectedProcessCount = computed(() => availableProcesses.value.filter(p => p.selected).length);
const assignedDeviceCount = computed(() => availableProcesses.value.filter(p => p.selected && p.deviceCode).length);

const handleProcessToggle = (_process: ProcessDeviceItem) => {};

// ── 详情 ────────────────────────────────────────────────────────────
const detailDialogVisible = ref(false);
const currentOrder = ref<any>(null);

// ── 流程卡 ──────────────────────────────────────────────────────────
const flowCardDialogVisible = ref(false);
const activeProcessTab = ref("DESIGN");

// 已分配的设备（从设备分配弹窗同步过来）
const assignedDevices = ref<Record<string, string>>({});

const flowSteps = [
  { value: "DESIGN", label: "设计" },
  { value: "PRINT", label: "3D打印" },
  { value: "WASH", label: "酒精清洗" },
  { value: "CURING", label: "UV固化" },
  { value: "ULTRASONIC", label: "超声波" },
  { value: "DRY", label: "干燥" },
  { value: "PACK", label: "包装" },
];

// 根据设备 capability 自动填充工序配置字段
const applyDeviceCapability = (processType: string, deviceCode: string) => {
  if (!deviceCode) return;
  const device = MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === deviceCode);
  if (!device || !device.capability) return;

  const cap = device.capability;
  switch (processType) {
    case 'PRINT':
      flowCardForm.printProcess.layerThickness = cap.layerThickness || "";
      flowCardForm.printProcess.laserPower = Number(cap.laserPower) || 0;
      break;
    case 'WASH':
      flowCardForm.washProcess.soakMode = cap.soakMode || "";
      break;
    case 'CURING':
      flowCardForm.curingProcess.curingMode = cap.curingMode || "";
      flowCardForm.curingProcess.curingTime = Number(cap.curingTime) || 0;
      break;
    case 'ULTRASONIC':
      flowCardForm.ultrasonicProcess.cleanMode = cap.cleanMode || "";
      break;
    case 'PACK':
      flowCardForm.packProcess.sealTemp = Number(cap.sealTemp) || 180;
      flowCardForm.packProcess.sealTime = Number(cap.sealTime) || 5;
      break;
  }
};

// 工序设备选择变更时，自动填充功能配置字段（已弃用，设备不可选）
const handlePrintDeviceChange = (val: string) => {
  flowCardForm.printProcess.deviceCode = val;
  applyDeviceCapability('PRINT', val);
};
const handleWashDeviceChange = (val: string) => {
  flowCardForm.washProcess.deviceCode = val;
  applyDeviceCapability('WASH', val);
};
const handleCuringDeviceChange = (val: string) => {
  flowCardForm.curingProcess.deviceCode = val;
  applyDeviceCapability('CURING', val);
};
const handleUltrasonicDeviceChange = (val: string) => {
  flowCardForm.ultrasonicProcess.deviceCode = val;
  applyDeviceCapability('ULTRASONIC', val);
};
const handlePackDeviceChange = (val: string) => {
  flowCardForm.packProcess.deviceCode = val;
  applyDeviceCapability('PACK', val);
};

const flowCardForm = reactive({
  packageCode: "", productionCode: "", batchNo: "",
  materialName: "", totalQuantity: 0,
  materialBatchNo: "",
  printStartTime: null as Date | null, printEndTime: null as Date | null,
  designProcess: { deviceCode: "", startTime: null as Date | null, endTime: null as Date | null },
  printProcess: { deviceCode: "", layerThickness: "", laserPower: 0 },
  washProcess: { deviceCode: "", soakMode: "", soakStartTime: null as Date | null, soakEndTime: null as Date | null },
  curingProcess: { deviceCode: "", curingMode: "", curingTime: 0, startTime: null as Date | null, endTime: null as Date | null },
  ultrasonicProcess: { deviceCode: "", cleanMode: "", heating: false, startTime: null as Date | null, endTime: null as Date | null },
  dryProcess: { deviceCode: "", startTime: null as Date | null, endTime: null as Date | null },
  packProcess: { deviceCode: "", sealTemp: 180, sealTime: 5, startTime: null as Date | null, endTime: null as Date | null },
  products: [] as Array<{ productCode: string; productName: string; model: string; qty: number; stlFile: string }>,
});

// ── 预览图纸/指令单 ─────────────────────────────────────────────────
const previewDialogVisible = ref(false);
const previewActiveTab = ref<"drawing" | "instruction">("drawing");
const previewLoading = ref(false);

// 模拟图纸列表
const mockDrawings = ref([
  { id: 1, fileName: "种植导板-下颌-正面视图.pdf", fileType: "pdf", fileSize: "2.4 MB", uploadTime: "2026-05-12 08:30:00", version: "V1.0", status: "confirmed" },
  { id: 2, fileName: "种植导板-下颌-侧面视图.pdf", fileType: "pdf", fileSize: "1.8 MB", uploadTime: "2026-05-12 08:32:00", version: "V1.0", status: "confirmed" },
  { id: 3, fileName: "种植导板-下颌-咬合视图.pdf", fileType: "pdf", fileSize: "1.6 MB", uploadTime: "2026-05-12 08:35:00", version: "V1.0", status: "confirmed" },
  { id: 4, fileName: "牙冠修复体-上颌右侧第一磨牙.pdf", fileType: "pdf", fileSize: "3.2 MB", uploadTime: "2026-05-11 14:20:00", version: "V2.0", status: "confirmed" },
  { id: 5, fileName: "正畸托槽定位图.pdf", fileType: "pdf", fileSize: "1.2 MB", uploadTime: "2026-05-10 10:15:00", version: "V1.0", status: "confirmed" },
]);

// 模拟指令单列表
const mockInstructions = ref([
  { id: 1, fileName: "种植导板打印指令单.pdf", fileType: "pdf", fileSize: "856 KB", uploadTime: "2026-05-12 08:40:00", version: "V1.0", status: "confirmed", instructionType: "打印指令" },
  { id: 2, fileName: "后处理作业指导书.pdf", fileType: "pdf", fileSize: "1.1 MB", uploadTime: "2026-05-12 08:42:00", version: "V1.0", status: "confirmed", instructionType: "后处理" },
  { id: 3, fileName: "包装作业指导书.pdf", fileType: "pdf", fileSize: "620 KB", uploadTime: "2026-05-11 09:00:00", version: "V1.0", status: "confirmed", instructionType: "包装" },
  { id: 4, fileName: "质检标准作业指导书.pdf", fileType: "pdf", fileSize: "780 KB", uploadTime: "2026-05-10 11:30:00", version: "V1.0", status: "confirmed", instructionType: "质检" },
]);

// 当前预览的文件
const currentPreviewFile = ref<any>(null);
const previewFileLoading = ref(false);

// 打开预览弹窗
const handleOpenPreview = () => {
  previewActiveTab.value = "drawing";
  previewDialogVisible.value = true;
};

// 预览文件
const handlePreviewFile = (file: any) => {
  currentPreviewFile.value = { ...file, previewUrl: `/preview/${file.fileName}` };
  previewFileLoading.value = true;
  setTimeout(() => {
    previewFileLoading.value = false;
  }, 800);
};

// 关闭预览
const handleClosePreview = () => {
  currentPreviewFile.value = null;
};

// 下载文件（模拟）
const handleDownloadFile = (file: any, type: "drawing" | "instruction") => {
  const fileName = type === "drawing" ? `[图纸]${file.fileName}` : `[指令单]${file.fileName}`;
  ElMessage.success(`开始下载: ${fileName}`);
  // 实际项目中这里调用后端接口获取文件
  // window.open(`/api/basic/file/download/${fileId}`, '_blank');
};

// 关闭预览弹窗时清理
const handlePreviewDialogClose = () => {
  currentPreviewFile.value = null;
};

// ── 开始生产 ────────────────────────────────────────────────────────
const startProductionDialogVisible = ref(false);
const activeProductionStep = ref("PRINT");
const completedSteps = ref<string[]>([]);

const productionSteps = [
  { value: "PRINT", label: "3D打印" },
  { value: "WASH", label: "酒精清洗" },
  { value: "CURING", label: "UV固化" },
  { value: "ULTRASONIC", label: "超声波" },
  { value: "DRY", label: "干燥" },
  { value: "PACK", label: "包装" },
];

const startProductionForm = reactive({
  packageCode: "", productionCode: "", batchNo: "",
  printStartTime: null as Date | null, printEndTime: null as Date | null,
  products: [] as Array<{ productName: string; model: string; qty: number; stlFile: string; productCode: string; printModel: boolean; printLabel: boolean; printCertificate: boolean }>,
});

// ── 模拟数据 ────────────────────────────────────────────────────────
// 数据包粒度的生产工单：一个数据包 = 一条生产工单
const MOCK_PRODUCTION_LIST = [
  {
    id: 1,
    // 订单层（共享信息）
    orderId: 1,
    orderCode: "ORD-20260512-001",
    isUrgent: true,
    orderType: 1,
    orderTypeName: "医疗器械",
    businessType: "DESIGN",
    businessTypeName: "设计",
    patientName: "张伟",
    hospitalId: 1,
    hospitalName: "上海市第一人民医院",
    hospitalDeptName: "口腔科",
    doctorName: "王医生",
    areaName: "上海市",
    expectedDeliveryDate: "2026-05-20",
    // 数据包层（主键）
    packageId: 1,
    packageCode: "PKG-20260512-001-01",
    packageSeq: 1,
    packageFileCount: 5,
    designUploadTime: "2026-05-12 09:00:00",
    // 打印信息层
    materialName: "光敏树脂",
    colorName: "骨白色",
    productName: "定值式3D打印模型",
    totalQuantity: 3,
    // 生产层
    productionStatus: "IN_PRODUCTION",
    productionStatusName: "生产中",
    currentProcessCode: "WASH",
    currentProcessName: "酒精清洗",
    productionCode: "SC-20260512-001",
    batchNo: "PC-20260512-001",
    assignedPrinterId: 1,
    assignedPrinterName: "固化3D打印机-01",
    assignedPrinterCode: "PRINTER-001",
    flowCardId: 1,
    hasFlowCard: true,
    productionStartTime: "2026-05-12 10:00:00",
    productionEndTime: null,
    assignedOperatorId: 1,
    assignedOperatorName: "李师傅",
    productCount: 3,
    qualifiedCount: null,
    unqualifiedCount: null,
    createTime: "2026-05-12 08:00:00",
    updateTime: "2026-05-12 14:30:00",
  },
  {
    id: 2,
    orderId: 1,
    orderCode: "ORD-20260512-001",
    isUrgent: true,
    orderType: 1,
    orderTypeName: "医疗器械",
    businessType: "DESIGN",
    businessTypeName: "设计",
    patientName: "张伟",
    hospitalId: 1,
    hospitalName: "上海市第一人民医院",
    hospitalDeptName: "口腔科",
    doctorName: "王医生",
    areaName: "上海市",
    expectedDeliveryDate: "2026-05-20",
    packageId: 2,
    packageCode: "PKG-20260512-001-02",
    packageSeq: 2,
    packageFileCount: 3,
    designUploadTime: "2026-05-12 10:00:00",
    materialName: "光敏树脂",
    colorName: "透明色",
    productName: "手术导板",
    totalQuantity: 1,
    productionStatus: "PENDING",
    productionStatusName: "待生产",
    currentProcessCode: null,
    currentProcessName: null,
    productionCode: null,
    batchNo: null,
    assignedPrinterId: null,
    assignedPrinterName: null,
    assignedPrinterCode: null,
    flowCardId: null,
    hasFlowCard: false,
    productionStartTime: null,
    productionEndTime: null,
    assignedOperatorId: null,
    assignedOperatorName: null,
    productCount: null,
    qualifiedCount: null,
    unqualifiedCount: null,
    createTime: "2026-05-12 08:10:00",
    updateTime: "2026-05-12 08:10:00",
  },
  {
    id: 3,
    orderId: 2,
    orderCode: "ORD-20260512-002",
    isUrgent: false,
    orderType: 2,
    orderTypeName: "非医疗器械",
    businessType: "COPY",
    businessTypeName: "复制",
    patientName: "李娜",
    hospitalId: 2,
    hospitalName: "北京口腔医院",
    hospitalDeptName: "修复科",
    doctorName: "赵医生",
    areaName: "北京市",
    expectedDeliveryDate: "2026-05-22",
    packageId: 3,
    packageCode: "PKG-20260512-002-01",
    packageSeq: 1,
    packageFileCount: 2,
    designUploadTime: "2026-05-12 11:00:00",
    materialName: "PLA",
    colorName: "白色",
    productName: "咬合板",
    totalQuantity: 2,
    productionStatus: "DEVICE_ASSIGNED",
    productionStatusName: "已分配",
    currentProcessCode: null,
    currentProcessName: null,
    productionCode: null,
    batchNo: null,
    assignedPrinterId: 1,
    assignedPrinterName: "固化3D打印机-01",
    assignedPrinterCode: "PRINTER-001",
    flowCardId: null,
    hasFlowCard: false,
    productionStartTime: null,
    productionEndTime: null,
    assignedOperatorId: 2,
    assignedOperatorName: "张师傅",
    productCount: null,
    qualifiedCount: null,
    unqualifiedCount: null,
    createTime: "2026-05-12 09:15:00",
    updateTime: "2026-05-12 13:00:00",
  },
  {
    id: 4,
    orderId: 3,
    orderCode: "ORD-20260511-001",
    isUrgent: false,
    orderType: 1,
    orderTypeName: "医疗器械",
    businessType: "DESIGN",
    businessTypeName: "设计",
    patientName: "陈明",
    hospitalId: 3,
    hospitalName: "广州医科大学附属口腔医院",
    hospitalDeptName: "正畸科",
    doctorName: "刘医生",
    areaName: "广州市",
    expectedDeliveryDate: "2026-05-18",
    packageId: 4,
    packageCode: "PKG-20260511-001-01",
    packageSeq: 1,
    packageFileCount: 6,
    designUploadTime: "2026-05-11 08:30:00",
    materialName: "光敏树脂",
    colorName: "牙龈色",
    productName: "正畸托槽定位器",
    totalQuantity: 4,
    productionStatus: "COMPLETED",
    productionStatusName: "已完成",
    currentProcessCode: "PACK",
    currentProcessName: "包装",
    productionCode: "SC-20260511-001",
    batchNo: "PC-20260511-001",
    assignedPrinterId: 2,
    assignedPrinterName: "固化3D打印机-02",
    assignedPrinterCode: "PRINTER-002",
    flowCardId: 2,
    hasFlowCard: true,
    productionStartTime: "2026-05-11 09:00:00",
    productionEndTime: "2026-05-11 16:00:00",
    assignedOperatorId: 3,
    assignedOperatorName: "王师傅",
    productCount: 4,
    qualifiedCount: 4,
    unqualifiedCount: 0,
    createTime: "2026-05-11 07:30:00",
    updateTime: "2026-05-11 16:30:00",
  },
  {
    id: 5,
    orderId: 4,
    orderCode: "ORD-20260512-003",
    isUrgent: true,
    orderType: 1,
    orderTypeName: "医疗器械",
    businessType: "DESIGN",
    businessTypeName: "设计",
    patientName: "王芳",
    hospitalId: 4,
    hospitalName: "深圳市人民医院",
    hospitalDeptName: "口腔外科",
    doctorName: "陈医生",
    areaName: "深圳市",
    expectedDeliveryDate: "2026-05-19",
    packageId: 5,
    packageCode: "PKG-20260512-003-01",
    packageSeq: 1,
    packageFileCount: 4,
    designUploadTime: "2026-05-12 08:00:00",
    materialName: "光敏树脂",
    colorName: "透明蓝",
    productName: "手术导板+定值式模型",
    totalQuantity: 5,
    productionStatus: "PROCESS_CONFIG",
    productionStatusName: "流程配置",
    currentProcessCode: null,
    currentProcessName: null,
    productionCode: null,
    batchNo: null,
    assignedPrinterId: 1,
    assignedPrinterName: "固化3D打印机-01",
    assignedPrinterCode: "PRINTER-001",
    flowCardId: null,
    hasFlowCard: false,
    productionStartTime: null,
    productionEndTime: null,
    assignedOperatorId: 1,
    assignedOperatorName: "李师傅",
    productCount: null,
    qualifiedCount: null,
    unqualifiedCount: null,
    createTime: "2026-05-12 10:00:00",
    updateTime: "2026-05-12 14:00:00",
  },
  {
    id: 6,
    orderId: 5,
    orderCode: "ORD-20260512-004",
    isUrgent: false,
    orderType: 1,
    orderTypeName: "医疗器械",
    businessType: "DESIGN",
    businessTypeName: "设计",
    patientName: "刘洋",
    hospitalId: 5,
    hospitalName: "四川大学华西口腔医院",
    hospitalDeptName: "种植科",
    doctorName: "周医生",
    areaName: "成都市",
    expectedDeliveryDate: "2026-05-21",
    packageId: 6,
    packageCode: "PKG-20260512-004-01",
    packageSeq: 1,
    packageFileCount: 7,
    designUploadTime: "2026-05-12 07:00:00",
    materialName: "光敏树脂",
    colorName: "骨白色",
    productName: "种植导板",
    totalQuantity: 2,
    productionStatus: "QC_COMPLETED",
    productionStatusName: "质检完成",
    currentProcessCode: "QC",
    currentProcessName: "质检",
    productionCode: "SC-20260512-002",
    batchNo: "PC-20260512-002",
    assignedPrinterId: 1,
    assignedPrinterName: "固化3D打印机-01",
    assignedPrinterCode: "PRINTER-001",
    flowCardId: 3,
    hasFlowCard: true,
    productionStartTime: "2026-05-12 08:00:00",
    productionEndTime: "2026-05-12 15:00:00",
    assignedOperatorId: 2,
    assignedOperatorName: "张师傅",
    productCount: 2,
    qualifiedCount: 2,
    unqualifiedCount: 0,
    createTime: "2026-05-12 07:45:00",
    updateTime: "2026-05-12 15:30:00",
  },
  {
    id: 7,
    orderId: 5,
    orderCode: "ORD-20260512-004",
    isUrgent: false,
    orderType: 1,
    orderTypeName: "医疗器械",
    businessType: "DESIGN",
    businessTypeName: "设计",
    patientName: "刘洋",
    hospitalId: 5,
    hospitalName: "四川大学华西口腔医院",
    hospitalDeptName: "种植科",
    doctorName: "周医生",
    areaName: "成都市",
    expectedDeliveryDate: "2026-05-21",
    packageId: 7,
    packageCode: "PKG-20260512-004-02",
    packageSeq: 2,
    packageFileCount: 3,
    designUploadTime: "2026-05-12 07:30:00",
    materialName: "PLA",
    colorName: "自然色",
    productName: "定值式3D打印模型",
    totalQuantity: 1,
    productionStatus: "IN_PRODUCTION",
    productionStatusName: "生产中",
    currentProcessCode: "CURING",
    currentProcessName: "UV固化",
    productionCode: "SC-20260512-003",
    batchNo: "PC-20260512-003",
    assignedPrinterId: 2,
    assignedPrinterName: "固化3D打印机-02",
    assignedPrinterCode: "PRINTER-002",
    flowCardId: 4,
    hasFlowCard: true,
    productionStartTime: "2026-05-12 09:00:00",
    productionEndTime: null,
    assignedOperatorId: 3,
    assignedOperatorName: "王师傅",
    productCount: 1,
    qualifiedCount: null,
    unqualifiedCount: null,
    createTime: "2026-05-12 08:00:00",
    updateTime: "2026-05-12 12:00:00",
  },
];

// ── 工具函数 ────────────────────────────────────────────────────────
const getProductionStatusTagType = (status: string): "" | "success" | "warning" | "info" | "danger" | "primary" => {
  const map: Record<string, "success" | "warning" | "info" | "danger" | "primary" | ""> = {
    PENDING: "warning", DEVICE_ASSIGNED: "primary", PROCESS_CONFIG: "info",
    IN_PRODUCTION: "primary", QC_IN_PROGRESS: "warning", QC_COMPLETED: "success", COMPLETED: "success",
  };
  return map[status] || "info";
};

const tableRowClassName = ({ row }: { row: any }) => {
  if (row.isUrgent) return "row-urgent";
  if (row.productionStatus === "COMPLETED" || row.productionStatus === "QC_COMPLETED") return "row-completed";
  return "";
};

const loadData = async () => {
  loading.value = true;
  try {
    let data = [...MOCK_PRODUCTION_LIST];
    if (filterKeyword.value) {
      data = data.filter(item =>
        item.packageCode.toLowerCase().includes(filterKeyword.value.toLowerCase()) ||
        item.orderCode.toLowerCase().includes(filterKeyword.value.toLowerCase()) ||
        item.productName.toLowerCase().includes(filterKeyword.value.toLowerCase()) ||
        item.hospitalName.toLowerCase().includes(filterKeyword.value.toLowerCase())
      );
    }
    if (activeProductionStatus.value) {
      data = data.filter(item => item.productionStatus === activeProductionStatus.value);
    }
    tableData.value = data;
    pagination.total = data.length;
  } finally { loading.value = false; }
};

const switchProductionStatus = (status: string) => { activeProductionStatus.value = status; loadData(); };
const handleSizeChange = (val: number) => { pagination.pageSize = val; loadData(); };
const handleCurrentChange = (val: number) => { pagination.currentPage = val; loadData(); };

// ── 操作 ────────────────────────────────────────────────────────────
const handleViewDetail = (row: any) => { currentOrder.value = row; detailDialogVisible.value = true; };

const handleAssignDevice = (row: any) => {
  assignForm.packageCode = row.packageCode;
  assignForm.productName = row.productName;
  assignForm.materialName = row.materialName;
  assignForm.totalQuantity = row.totalQuantity;
  availableProcesses.value.forEach(p => { p.selected = p.value === "DESIGN"; p.deviceCode = ""; });
  assignDialogVisible.value = true;
};

const handleConfirmAssign = () => {
  const selected = availableProcesses.value.filter(p => p.selected);
  if (!selected.length) { ElMessage.warning("请至少选择一个工序"); return; }
  const unassigned = selected.find(p => !p.deviceCode);
  if (unassigned) { ElMessage.warning(`请为"${unassigned.label}"选择设备`); return; }
  // 保存各工序分配的设备编号
  selected.forEach(p => { assignedDevices.value[p.value] = p.deviceCode; });
  ElMessage.success("设备分配成功");
  assignDialogVisible.value = false;
  loadData();
};

const handleProcessConfig = (row: any) => {
  flowCardForm.packageCode = row.packageCode;
  flowCardForm.productionCode = row.productionCode || "";
  flowCardForm.batchNo = row.batchNo || "";
  flowCardForm.totalQuantity = row.totalQuantity;
  flowCardForm.materialName = row.materialName || "";
  flowCardForm.materialBatchNo = "";
  flowCardForm.printStartTime = null;
  flowCardForm.printEndTime = null;
  flowCardForm.products = [
    { productCode: `PRD-${row.packageCode}-001`, productName: "定值式3D打印模型", model: "DZS-2026-A", qty: 1, stlFile: `model_${row.packageCode}_01.stl` },
    { productCode: `PRD-${row.packageCode}-002`, productName: "手术导板", model: "SGD-B02", qty: 1, stlFile: `guide_${row.packageCode}_02.stl` },
  ];

  // 重置工序配置
  flowCardForm.designProcess = { deviceCode: "", startTime: null, endTime: null };
  flowCardForm.printProcess = { deviceCode: "", layerThickness: "", laserPower: 0 };
  flowCardForm.washProcess = { deviceCode: "", soakMode: "", soakStartTime: null, soakEndTime: null };
  flowCardForm.curingProcess = { deviceCode: "", curingMode: "", curingTime: 0, startTime: null, endTime: null };
  flowCardForm.ultrasonicProcess = { deviceCode: "", cleanMode: "", heating: false, startTime: null, endTime: null };
  flowCardForm.dryProcess = { deviceCode: "", startTime: null, endTime: null };
  flowCardForm.packProcess = { deviceCode: "", sealTemp: 180, sealTime: 5, startTime: null, endTime: null };

  // 自动回填已分配的设备及其功能参数
  Object.keys(assignedDevices.value).forEach(step => {
    const deviceCode = assignedDevices.value[step];
    applyDeviceCapability(step, deviceCode);
    switch (step) {
      case 'DESIGN':
        flowCardForm.designProcess.deviceCode = deviceCode;
        break;
      case 'PRINT':
        flowCardForm.printProcess.deviceCode = deviceCode;
        break;
      case 'WASH':
        flowCardForm.washProcess.deviceCode = deviceCode;
        break;
      case 'CURING':
        flowCardForm.curingProcess.deviceCode = deviceCode;
        break;
      case 'ULTRASONIC':
        flowCardForm.ultrasonicProcess.deviceCode = deviceCode;
        break;
      case 'DRY':
        flowCardForm.dryProcess.deviceCode = deviceCode;
        break;
      case 'PACK':
        flowCardForm.packProcess.deviceCode = deviceCode;
        break;
    }
  });

  activeProcessTab.value = "DESIGN";
  flowCardDialogVisible.value = true;
};

const handleSaveFlowCard = () => {
  ElMessage.success("流程卡配置成功");
  flowCardDialogVisible.value = false;
  loadData();
};

const handleAddProduct = () => flowCardForm.products.push({ productCode: "", productName: "定值式3D打印模型", model: "", qty: 1, stlFile: "" });
const handleRemoveProduct = (index: number) => flowCardForm.products.splice(index, 1);

const getProcessTitle = (tab: string) => {
  const map: Record<string, string> = { DESIGN: "设计工序", PRINT: "3D打印机成型工序", WASH: "酒精清洗含打磨工序", CURING: "UV固化工序", ULTRASONIC: "超生清洗工序", DRY: "干燥工序", PACK: "包装工序" };
  return map[tab] || "工序配置";
};

const getProcessSubtitle = (tab: string) => {
  const map: Record<string, string> = { DESIGN: "设计软件与参数配置", PRINT: "固化3D打印机参数设置", WASH: "酒精容器清洗参数设置", CURING: "UV固化机参数设置", ULTRASONIC: "超生清洗机参数设置", DRY: "空气压缩机干燥设置", PACK: "封口机包装参数设置" };
  return map[tab] || "";
};

const isStepDone = (step: string) => {
  const map: Record<string, any> = {
    DESIGN: flowCardForm.designProcess, PRINT: flowCardForm.printProcess,
    WASH: flowCardForm.washProcess, CURING: flowCardForm.curingProcess,
    ULTRASONIC: flowCardForm.ultrasonicProcess, DRY: flowCardForm.dryProcess, PACK: flowCardForm.packProcess,
  };
  const process = map[step];
  return !!(process?.deviceCode);
};

// 根据设备编号获取设备名称
const getDeviceDisplayName = (deviceCode: string): string => {
  if (!deviceCode) return '';
  const device = MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === deviceCode);
  return device?.deviceName || deviceCode;
};

// 获取材质名称
const getMaterialName = (material: string): string => {
  const map: Record<string, string> = { RESIN: "光敏树脂", PLA: "PLA", ABS: "ABS", WAX: "蜡" };
  return map[material] || material || '-';
};

const handleStartProduction = (row: any) => {
  startProductionForm.packageCode = row.packageCode;
  startProductionForm.productionCode = row.productionCode || "";
  startProductionForm.batchNo = row.batchNo || "";
  startProductionForm.printStartTime = new Date();
  startProductionForm.printEndTime = null;
  startProductionForm.products = [
    {
      productName: row.productName,
      model: "DZS-2026-A",
      qty: row.totalQuantity,
      stlFile: `model_${row.packageCode}.stl`,
      productCode: `PRD-${row.packageCode}-001`,
      printModel: false,
      printLabel: false,
      printCertificate: false,
    },
  ];
  activeProductionStep.value = "PRINT";
  completedSteps.value = [];
  startProductionDialogVisible.value = true;
};

const handleConfirmStartProduction = () => { ElMessage.success("生产已启动"); startProductionDialogVisible.value = false; loadData(); };

const isStepCompleted = (step: string) => completedSteps.value.includes(step);

const getCurrentStepLabel = () => productionSteps.find(s => s.value === activeProductionStep.value)?.label || "";

const handleFinishCurrentStep = () => {
  const current = activeProductionStep.value;
  if (!completedSteps.value.includes(current)) completedSteps.value.push(current);
  const idx = productionSteps.findIndex(s => s.value === current);
  if (idx < productionSteps.length - 1) {
    activeProductionStep.value = productionSteps[idx + 1].value;
    ElMessage.success(`${productionSteps[idx].label} 完成，已进入下一步`);
  } else {
    ElMessageBox.confirm("所有工序已完成，确认提交质检？", "提交质检", {
      confirmButtonText: "确认", cancelButtonText: "取消", type: "success",
    }).then(() => { ElMessage.success("已提交质检"); startProductionDialogVisible.value = false; loadData(); }).catch(() => {});
  }
};

// ── 打印操作 ────────────────────────────────────────────────────────
const handlePrintModel = (product: any) => {
  product.printModel = true;
  ElMessage.success(`${product.productName} - 模型打印完成`);
};

const handlePrintLabel = (product: any) => {
  product.printLabel = true;
  ElMessage.success(`${product.productName} - 标签打印完成`);
};

const handlePrintCertificate = (product: any) => {
  product.printCertificate = true;
  ElMessage.success(`${product.productName} - 合格证打印完成`);
};

// ── 打印状态计算 ────────────────────────────────────────────────────
const allPrintDone = computed(() => {
  if (!startProductionForm.products.length) return false;
  return startProductionForm.products.every(p => p.printModel && p.printLabel && p.printCertificate);
});

// ── 工序描述 ────────────────────────────────────────────────────────
const getStepDescription = () => {
  const step = activeProductionStep.value;
  const descriptions: Record<string, string> = {
    PRINT: '请完成所有产品的模型打印、标签打印和合格证打印',
    WASH: '正在进行酒精清洗，请按照标准流程操作',
    CURING: '正在进行UV固化处理',
    ULTRASONIC: '正在进行超声波清洗',
    DRY: '正在进行干燥处理',
    PACK: '正在进行产品包装',
  };
  return descriptions[step] || '';
};

const handleSubmitQC = (row: any) => {
  ElMessageBox.confirm("确认提交该工单进行质检？", "提交质检", {
    confirmButtonText: "确认", cancelButtonText: "取消", type: "warning",
  }).then(() => { ElMessage.success("提交质检成功"); loadData(); }).catch(() => {});
};

onMounted(() => loadData());
</script>

<style scoped lang="scss">
// ── 设计系统变量 ────────────────────────────────────────────────────
.production-page {
  --blue: #1e6fd9;
  --blue-light: #dbeeff;
  --blue-pale: #f0f8ff;
  --teal: #0d9488;
  --amber: #d97706;
  --danger: #dc2626;
  --success: #059669;
  --text: #0f172a;
  --text-mid: #1e3a5f;
  --text-muted: #4a6a8a;
  --text-faint: #7a9ab8;
  --border: #d0dfe9;
  --bg: #eef3f9;
  --surface: #ffffff;
  --radius: 10px;
  --radius-lg: 14px;
  font-family: "Noto Sans SC", "DM Sans", -apple-system, sans-serif;
  color: var(--text);
  min-height: 100vh;
  background: var(--bg);
  padding-bottom: 40px;
}

// ── Hero ────────────────────────────────────────────────────────────
.page-hero {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 28px 32px 0;
}
.hero-inner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 32px;
  max-width: 1400px;
}
.hero-left { flex: 1; }
.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  color: var(--blue);
  text-transform: uppercase;
  letter-spacing: 1.2px;
  margin-bottom: 8px;
}
.hero-title {
  font-size: 26px;
  font-weight: 800;
  color: var(--text);
  margin: 0 0 6px;
  line-height: 1.2;
}
.hero-desc {
  font-size: 13.5px;
  color: var(--text-muted);
  margin: 0;
}
.hero-stats {
  display: flex;
  gap: 12px;
}
.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--blue-pale);
  border: 1px solid var(--blue-light);
  border-radius: var(--radius);
  min-width: 110px;
  transition: transform 0.2s, box-shadow 0.2s;
  &:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(30,111,217,0.15); }
}
.stat-icon {
  width: 40px; height: 40px;
  border-radius: 10px;
  background: var(--accent);
  display: flex; align-items: center; justify-content: center;
  color: #fff;
  opacity: 0.9;
}
.stat-body { display: flex; flex-direction: column; gap: 2px; }
.stat-value { font-size: 22px; font-weight: 800; color: var(--text); line-height: 1; }
.stat-label { font-size: 11px; color: var(--text-muted); font-weight: 500; }

// ── Filter Bar ──────────────────────────────────────────────────────
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 32px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}
.filter-left { flex-shrink: 0; }
.search-input { width: 280px; }

.segment-tabs {
  display: flex;
  gap: 4px;
  background: var(--bg);
  padding: 4px;
  border-radius: 10px;
}
.seg-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: none;
  background: transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
  &:hover { background: var(--surface); color: var(--text); }
  &.is-active { background: var(--surface); color: var(--blue); font-weight: 700; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
}
.seg-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: var(--border);
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  .is-active & { background: var(--blue-light); color: var(--blue); }
}

// ── Page Content ────────────────────────────────────────────────────
.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px 32px;
}
.order-list-wrap {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(15,23,42,0.04);
}
.list-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  background: #fafcfd;
}
.list-title { font-size: 15px; font-weight: 700; color: var(--text-mid); }
.list-subtitle { font-size: 12px; color: var(--text-faint); }

// ── Table ───────────────────────────────────────────────────────────
.order-table {
  :deep(.el-table__header th) {
    background: var(--blue-pale) !important;
    color: var(--text-mid);
    font-weight: 600;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  :deep(.el-table__row) {
    transition: background 0.15s;
    &:hover td { background: var(--blue-pale) !important; }
  }
  :deep(.el-table__body tr:hover > td) { background: var(--blue-pale) !important; }
  &.el-table--striped :deep(.el-table__body tr.el-table__row--striped td) { background: #fafcfe; }
}
.order-code-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.order-code { font-family: "DM Mono", monospace; font-size: 13px; font-weight: 600; color: var(--blue); }
.urgent-tag { font-size: 10px; padding: 0 4px; height: 18px; line-height: 18px; }

.package-code { font-family: "DM Mono", monospace; font-size: 13px; font-weight: 600; color: #1e6fd9; }
.production-code { font-family: "DM Mono", monospace; font-size: 12px; color: #059669; }
.batch-no { font-family: "DM Mono", monospace; font-size: 12px; color: #d97706; }
.order-code { font-family: "DM Mono", monospace; font-size: 13px; font-weight: 600; color: #1e3a5f; }

.status-process-cell { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.status-tag { font-size: 11px !important; }
.current-process { font-size: 11px; color: #4a6a8a; }

.product-cell { display: flex; align-items: center; gap: 6px; }
.product-names { font-size: 13px; color: #0f172a; font-weight: 500; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.product-qty { font-size: 12px; color: #1e6fd9; font-weight: 600; white-space: nowrap; }

.printer-name { font-size: 12px; color: #0f172a; font-weight: 500; }
.stl-file-text { font-family: "DM Mono", monospace; font-size: 12px; color: #4a6a8a; }
.mono { font-family: "DM Mono", monospace; }

.qc-counts { display: flex; align-items: center; gap: 4px; font-size: 13px; }
.qc-qualified { color: #059669; font-weight: 700; }
.qc-sep { color: #7a9ab8; }
.qc-unqualified { color: #dc2626; font-weight: 700; }

.action-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
  .el-button { font-size: 12px; }
  .el-button svg { margin-right: 2px; }
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding: 14px 20px;
  border-top: 1px solid var(--border);
}

// ── Dialog Base ─────────────────────────────────────────────────────
.dialog-hero {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 0;
}
.dialog-icon {
  width: 48px; height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b8af5, #1e6fd9);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.dialog-hero-text { display: flex; flex-direction: column; gap: 3px; }
.dialog-title { font-size: 17px; font-weight: 800; color: var(--text); }
.dialog-sub { font-size: 12.5px; color: var(--text-muted); }

// ── Assign Dialog ────────────────────────────────────────────────────
.assign-dialog { :deep(.el-dialog__header) { border-bottom: 1px solid var(--border); margin: 0 24px; padding: 20px 0 16px; } }

.assign-meta {
  display: flex;
  gap: 24px;
  padding: 14px 18px;
  background: var(--blue-pale);
  border-radius: var(--radius);
  margin: 0 24px 20px;
}
.meta-row { display: flex; align-items: center; gap: 8px; }
.meta-label { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
.meta-value { font-size: 14px; font-weight: 600; color: var(--text); &.mono { font-family: "DM Mono", monospace; color: var(--blue); } }

.process-steps-list {
  margin: 0 24px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
}
.step-header {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background: #f8fafc;
  border-bottom: 1px solid var(--border);
  font-size: 11px;
  font-weight: 700;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.6px;
  .col-step { width: 180px; display: flex; align-items: center; gap: 10px; }
  .col-device { flex: 1; }
  .col-toggle { width: 80px; text-align: center; }
}
.step-row {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f0f4f8;
  transition: background 0.15s;
  animation: fadeSlideIn 0.3s ease both;
  &:last-child { border-bottom: none; }
  &:hover { background: #fafcfd; }
  &.is-enabled { background: #f0f7ff; }
  .col-step { width: 180px; display: flex; align-items: center; gap: 10px; }
  .col-device { flex: 1; }
  .col-toggle { width: 80px; display: flex; justify-content: center; }
}
@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateX(-8px); }
  to { opacity: 1; transform: translateX(0); }
}
.step-num {
  width: 26px; height: 26px;
  border-radius: 50%;
  background: var(--border);
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  .is-enabled & { background: var(--blue); color: #fff; }
}
.step-info { display: flex; flex-direction: column; gap: 1px; }
.step-name { font-size: 13px; font-weight: 600; color: var(--text); }
.step-type { font-size: 11px; color: var(--text-faint); }
.device-select { width: 100%; }
.device-option { display: flex; align-items: center; justify-content: space-between; width: 100%; }
.opt-name { font-size: 13px; }
.opt-meta { display: flex; align-items: center; gap: 8px; }
.opt-status { font-size: 11px; font-weight: 600; &.s-1 { color: #059669; } &.s-2 { color: #d97706; } &.s-0 { color: #9ca3af; } }
.opt-model { font-size: 11px; color: var(--text-faint); }

.assign-footer-bar {
  margin: 0 24px 8px;
  padding: 12px 16px;
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.footer-stat { display: flex; align-items: center; gap: 24px; }
.stat-item { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-muted); strong { color: var(--text); font-weight: 700; } }
.dot { width: 8px; height: 8px; border-radius: 50%; &.blue { background: var(--blue); } &.green { background: var(--success); } &.orange { background: var(--amber); } }

.dialog-footer { display: flex; justify-content: flex-end; gap: 12px; }

// ── Detail Dialog ───────────────────────────────────────────────────
.detail-dialog { :deep(.el-dialog__header) { border-bottom: 1px solid var(--border); margin: 0 24px; padding: 20px 0 16px; } }
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  padding: 0 24px 24px;
}
.detail-section {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  &.full { grid-column: 1 / -1; }
}
.detail-section-title {
  padding: 10px 16px;
  background: var(--blue-pale);
  font-size: 12px;
  font-weight: 700;
  color: var(--text-mid);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border);
}
.detail-rows { padding: 4px 0; }
.detail-row {
  display: flex;
  align-items: center;
  padding: 9px 16px;
  border-bottom: 1px solid #f0f4f8;
  &:last-child { border-bottom: none; }
}
.dr-label { width: 80px; font-size: 12px; color: var(--text-muted); font-weight: 500; flex-shrink: 0; }
.dr-value { font-size: 13px; color: var(--text); &.mono { font-family: "DM Mono", monospace; color: var(--blue); } &.primary { color: var(--blue); font-weight: 600; } }

// ── Flow Card Dialog ─────────────────────────────────────────────────
.flow-dialog {
  :deep(.el-dialog__header) { border-bottom: 1px solid var(--border); margin: 0 24px; padding: 20px 0 16px; }
  :deep(.el-dialog__body) { padding: 0; }
}

.flow-track {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 24px 28px;
  background: linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%);
  position: relative;
}
.flow-step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex: 1;
  &:hover .fs-dot { background: rgba(255,255,255,0.3); }
  &.is-active .fs-dot { background: #fff; box-shadow: 0 0 20px rgba(255,255,255,0.5); .fs-num-label { color: var(--blue); } }
  &.is-done .fs-dot { background: var(--success); border-color: var(--success); }
}
.fs-indicator { display: flex; align-items: center; width: 100%; position: relative; }
.fs-dot {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  border: 2px solid rgba(255,255,255,0.3);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.8);
  z-index: 2;
  transition: all 0.3s;
  flex-shrink: 0;
}
.fs-check { color: #fff; font-size: 18px; }
.fs-line {
  flex: 1;
  height: 2px;
  background: rgba(255,255,255,0.2);
  margin: 0 4px;
  .is-done & { background: var(--success); }
}
.fs-label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.5px; text-align: center; .is-active & { color: #fff; } }

.flow-body {
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow: hidden;
}

.fc-section {
  border-bottom: 1px solid var(--border);
  &:last-child { border-bottom: none; }
}
.fc-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 24px;
  background: #fafcfd;
  border-bottom: 1px solid var(--border);
}
.fc-icon {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #3b8af5, #1e6fd9);
  display: flex; align-items: center; justify-content: center;
  color: #fff;
  flex-shrink: 0;
  &.fi-design { background: linear-gradient(135deg, #667eea, #764ba2); }
  &.fi-print { background: linear-gradient(135deg, #f093fb, #f5576c); }
  &.fi-wash { background: linear-gradient(135deg, #4facfe, #00f2fe); }
  &.fi-curing { background: linear-gradient(135deg, #fa709a, #fee140); }
  &.fi-ultrasonic { background: linear-gradient(135deg, #30cfd0, #330867); }
  &.fi-dry { background: linear-gradient(135deg, #a8edea, #fed6e3); }
  &.fi-pack { background: linear-gradient(135deg, #ff9a56, #ff6a00); }
}
.fc-section-title { font-size: 14px; font-weight: 700; color: var(--text); }
.fc-section-sub { font-size: 12px; color: var(--text-muted); margin-left: 4px; }
.add-product-btn { margin-left: auto; }

.base-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 20px 24px;
}
.base-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  label { font-size: 12px; font-weight: 600; color: var(--text-muted); }
  .field-hint { font-size: 11px; color: var(--text-faint); }
}

.process-section .fc-section-header { gap: 12px; }
.process-config-area { padding: 20px 24px; }
.config-block { animation: fadeIn 0.25s ease; }
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.config-row {
  display: flex;
  gap: 16px;
  margin-bottom: 14px;
  &:last-child { margin-bottom: 0; }
}
.cfg-field {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  label { font-size: 12px; font-weight: 600; color: var(--text-muted); }
}

// 只读字段展示
.field-display {
  font-size: 13px;
  color: var(--text);
  font-weight: 500;
  padding: 6px 0;
  min-height: 32px;
  display: flex;
  align-items: center;
}

// 工序提示
.config-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-faint);
  padding: 8px 0 0;
}

// 产品编号文本
.product-code-text {
  font-family: "DM Mono", monospace;
  color: var(--blue);
  font-size: 12px;
}

.product-section .fc-section-header { padding: 14px 24px; }
.product-table {
  border-radius: 0;
  :deep(.el-table__header th) { background: #f4f8fd !important; }
}

.flow-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 24px;
  border-top: 1px solid var(--border);
  background: #fafcfd;
}
.footer-hint { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted); }
.footer-actions { display: flex; gap: 10px; }

// ── Start Production Dialog ──────────────────────────────────────────
.start-prod-dialog {
  :deep(.el-dialog__header) { border-bottom: 1px solid var(--border); margin: 0 24px; padding: 20px 0 16px; }
  :deep(.el-dialog__body) { padding: 0 24px 24px; }
}
:deep(.el-dialog__body) {
  overflow: auto !important;
}
.prod-info-strip {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 16px 0;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e8f4fd 100%);
  border-radius: var(--radius);
  border: 1px solid #bfdbfe;
}
.pis-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 16px;
}
.pis-sep { width: 1px; height: 36px; background: #bfdbfe; flex-shrink: 0; }
.pis-label { font-size: 11px; font-weight: 600; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.5px; }
.pis-value { font-size: 14px; font-weight: 700; color: var(--text); &.mono { font-family: "DM Mono", monospace; color: var(--blue); } }

.prod-pipeline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  margin-bottom: 20px;
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: 32px;
    left: 20px;
    right: 20px;
    height: 2px;
    background: var(--border);
  }
}
.pipeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
  position: relative;
  z-index: 2;
  cursor: default;
}
.ps-num {
  width: 20px; height: 20px;
  border-radius: 50%;
  background: var(--border);
  color: var(--text-muted);
  font-size: 10px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 2px;
}
.ps-icon {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: var(--surface);
  border: 2px solid var(--border);
  display: flex; align-items: center; justify-content: center;
  color: var(--text-faint);
  transition: all 0.3s;
}
.ps-label { font-size: 12px; font-weight: 600; color: var(--text-faint); }
.ps-done-icon { position: absolute; top: 0; right: 0; color: var(--success); background: #fff; border-radius: 50%; font-size: 14px; }

.is-active .ps-icon { background: linear-gradient(135deg, #3b8af5, #1e6fd9); border-color: #3b8af5; color: #fff; box-shadow: 0 4px 16px rgba(30,111,217,0.3); transform: scale(1.1); }
.is-active .ps-label { color: var(--blue); }
.is-active .ps-num { background: var(--blue); color: #fff; }
.is-done .ps-icon { background: var(--success); border-color: var(--success); color: #fff; }
.is-done .ps-label { color: var(--success); }
.is-done .ps-num { background: var(--success); color: #fff; }

.pp-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px; font-weight: 700; color: var(--text);
  margin-bottom: 16px;
}
.pp-count { margin-left: auto; font-size: 12px; font-weight: 500; color: var(--text-faint); }

.prod-product-card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  margin-bottom: 14px;
  transition: box-shadow 0.2s;
  &:last-child { margin-bottom: 0; }
  &:hover { box-shadow: 0 4px 12px rgba(15,23,42,0.08); }
}
.pp-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #fafcfd;
  border-bottom: 1px solid var(--border);
}
.pp-num {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b8af5, #1e6fd9);
  color: #fff; font-size: 12px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.pp-meta { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.pp-name { font-size: 14px; font-weight: 600; color: var(--text); }
.pp-fields { display: flex; gap: 16px; }
.pp-field { display: flex; align-items: center; gap: 8px; label { font-size: 12px; color: var(--text-muted); white-space: nowrap; } }

.pp-card-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
.pp-info-row { display: flex; gap: 16px; }
.pp-info { flex: 1; display: flex; flex-direction: column; gap: 5px; label { font-size: 12px; color: var(--text-muted); font-weight: 500; } }
.pp-print-options { display: flex; align-items: center; gap: 16px; }
.ppo-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.start-prod-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0 0;
  border-top: 1px solid var(--border);
}
.spf-info { display: flex; align-items: center; gap: 10px; }
.spf-badge {
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
  padding: 4px 10px; border-radius: 20px;
  background: linear-gradient(135deg, #3b8af5, #1e6fd9);
  color: #fff;
}
.spf-step { font-size: 15px; font-weight: 700; color: var(--text); }

// ── 产品表格样式 ───────────────────────────────────────────────────
.prod-table {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
}

.prod-table-header {
  display: flex;
  align-items: center;
  background: #f4f8fd;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  font-weight: 600;
  color: #1e3a5f;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.prod-table-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f4f8;
  transition: background 0.15s;
  &:last-child { border-bottom: none; }
  &:hover { background: #fafcfd; }
}

.th-num, .td-num { width: 50px; text-align: center; flex-shrink: 0; }
.th-name, .td-name { min-width: 140px; flex: 1; padding: 0 12px; }
.th-model, .td-model { width: 100px; text-align: center; flex-shrink: 0; }
.th-qty, .td-qty { width: 60px; text-align: center; flex-shrink: 0; }
.th-stl, .td-stl { min-width: 120px; flex: 1; padding: 0 12px; }
.th-code, .td-code { min-width: 120px; flex: 1; padding: 0 12px; }
.th-actions, .td-actions { width: 240px; display: flex; justify-content: center; gap: 8px; flex-shrink: 0; }

.prod-table-header > div,
.prod-table-row > div {
  padding: 12px 8px;
  font-size: 13px;
}

.td-num {
  font-weight: 600;
  color: var(--blue);
}

.td-name {
  font-weight: 600;
  color: var(--text);
}

.td-model {
  color: var(--text-muted);
}

.td-qty {
  color: var(--text);
}

.td-stl {
  font-family: "DM Mono", monospace;
  font-size: 12px;
  color: var(--text-muted);
}

.td-code {
  font-family: "DM Mono", monospace;
  font-size: 12px;
  color: var(--blue);
}

.td-actions .el-button {
  padding: 6px 10px;
  font-size: 12px;
}

.prod-step-hint {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 4px;
}

// 底部布局
.start-prod-footer {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0 0;
  border-top: 1px solid var(--border);
}

.spf-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spf-actions {
  display: flex;
  gap: 10px;
}

// ── Dialog footer reset ─────────────────────────────────────────────
:deep(.el-dialog__footer) { padding: 16px 24px; border-top: 1px solid var(--border); background: #fafcfd; }

// ── Responsive ───────────────────────────────────────────────────────
@media (max-width: 1200px) {
  .base-grid { grid-template-columns: repeat(3, 1fr); }
  .hero-stats { display: none; }
}

// ── 预览图纸/指令单弹窗 ───────────────────────────────────────────────
.preview-dialog {
  :deep(.el-dialog__header) { border-bottom: 1px solid var(--border); margin: 0 24px; padding: 20px 0 16px; }
  :deep(.el-dialog__body) { padding: 0; }
}

.preview-tabs {
  display: flex;
  gap: 8px;
  padding: 16px 24px;
  background: #fafcfd;
  border-bottom: 1px solid var(--border);
}

.preview-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
  &:hover { border-color: #a0c4f0; color: var(--blue); }
  &.is-active {
    border-color: var(--blue);
    background: linear-gradient(135deg, #1e6fd9, #0d9488);
    color: #fff;
    box-shadow: 0 4px 12px rgba(30,111,217,0.25);
  }
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: rgba(0,0,0,0.08);
  border-radius: 10px;
  font-size: 11px;
  font-weight: 700;
  .is-active & { background: rgba(255,255,255,0.25); }
}

.preview-area {
  display: flex;
  min-height: 420px;
  max-height: 520px;
}

.preview-list {
  width: 100%;
  overflow-y: auto;
  transition: all 0.3s;
  &.has-preview { width: 50%; border-right: 1px solid var(--border); }
}

.file-list {
  padding: 12px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 20px;
  color: var(--text-faint);
  font-size: 13px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: var(--surface);
  &:hover { border-color: #a0c4f0; background: #f8faff; box-shadow: 0 2px 8px rgba(30,111,217,0.08); }
  &.is-selected {
    border-color: var(--blue);
    background: #eff6ff;
    box-shadow: 0 0 0 3px rgba(30,111,217,0.1);
  }
  &:last-child { margin-bottom: 0; }
}

.file-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  &.drawing { background: linear-gradient(135deg, #1e6fd9, #0d9488); }
  &.instruction { background: linear-gradient(135deg, #7c3aed, #a855f7); }
}

.file-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  &.version { background: #ede9fe; color: #7c3aed; }
  &.size { background: #f0f9ff; color: #0369a1; }
  &.status { background: #ecfdf5; color: #059669; &.pending { background: #fffbeb; color: #d97706; } }
  &.type { background: #fdf4ff; color: #a21caf; }
}

.file-time {
  font-size: 11px;
  color: var(--text-faint);
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  .el-button { padding: 6px 10px; font-size: 12px; }
}

.preview-panel {
  width: 50%;
  display: flex;
  flex-direction: column;
  background: #fafcfe;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.preview-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: linear-gradient(135deg, #1e6fd9, #0d9488);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.preview-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 24px;
}

.preview-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--text-muted);
  font-size: 13px;
}

.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}

.preview-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.preview-filename {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  margin: 0;
}

.preview-meta {
  font-size: 12px;
  color: var(--text-muted);
  margin: 0;
}

.preview-tip {
  font-size: 12px;
  color: var(--text-faint);
  margin: 0;
  padding: 8px 16px;
  background: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #bfdbfe;
}

.preview-actions {
  display: flex;
  gap: 10px;
}
</style>
