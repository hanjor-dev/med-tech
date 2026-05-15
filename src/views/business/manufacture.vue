<template>
  <list-template ref="listTemplateRef" page-class="production-order" hero-eyebrow="Production" hero-title="生产工单管理"
    hero-desc="管理生产工单全流程，分配设备、配置工序、跟踪进度，直至质检完成。"
    :stats="stats" :filter-inputs="filterInputs" :filter-selects="filterSelects"
    :filter-date-ranges="filterDateRanges" :show-filter-reset="true" :show-filter-create="false"
    @filter-input-change="onFilterInputChange" @filter-change="onFilterChange"
    @filter-reset="handleFilterReset">

    <!-- Tab 栏（filter-bottom slot） -->
    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button v-for="step in productionStatusSteps" :key="step.value" class="segment-tabs__btn"
          :class="{ 'is-active': activeProductionStatus === step.value }"
          @click="switchProductionStatus(step.value)">
          {{ step.label }}
          <span class="tab-count">{{ step.count }}</span>
        </button>
      </div>
    </template>

    <!-- 筛选栏右侧操作 -->
    <template #filter-extra-actions>
      <div class="filter-actions">
        <el-button class="filter-btn" @click="handleFilterReset">重置</el-button>
      </div>
    </template>

    <!-- 主内容：数据表格 -->
    <div class="page-body-panel">
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="card-title">工单列表</div>
            <div class="header-actions">
              <!-- <span class="list-subtitle">共 {{ pageInfo.totalCount }} 条记录</span> -->
              <el-input
                v-model="scanCode"
                placeholder="扫码或输入编号"
                class="scan-input"
                clearable
                @keydown.enter="handleScanSearch"
                @clear="scanCode = ''"
              >
                <template #prefix>
                  <el-icon class="scan-icon"><Search /></el-icon>
                </template>
              </el-input>
            </div>
          </div>
        </template>
        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            :data="pagedTableData"
            highlight-current-row
            @current-change="handleTableCurrentChange"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <el-table-column type="index" label="#" width="50" align="center" />

            <!-- 加急标记 -->
            <el-table-column label="加急" width="60" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.isUrgent" size="small" type="danger" effect="dark" class="urgent-tag">急</el-tag>
                <span v-else class="text-gray">—</span>
              </template>
            </el-table-column>

            <!-- 生产编号 -->
            <el-table-column prop="productionCode" label="生产编号" min-width="160" align="center">
              <template #default="{ row }">
                <span v-if="row.productionCode" class="code-text production-code">{{ row.productionCode }}</span>
                <span v-else class="text-gray">—</span>
              </template>
            </el-table-column>

            <!-- 订单编号 -->
            <el-table-column prop="orderCode" label="订单编号" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="code-text order-code">{{ row.orderCode }}</span>
              </template>
            </el-table-column>

            <!-- 数据包编号 -->
            <el-table-column prop="packageCode" label="数据包编号" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="code-text package-code">{{ row.packageCode }}</span>
              </template>
            </el-table-column>

            <!-- 产品信息 -->
            <el-table-column label="产品" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <div class="product-cell">
                  <span class="product-name">{{ row.productName }}</span>
                  <span class="product-qty">×{{ row.totalQuantity }}</span>
                </div>
              </template>
            </el-table-column>

            <!-- 材质 -->
            <el-table-column prop="materialName" label="材质" width="90" align="center" />

            <!-- 患者姓名 -->
            <el-table-column prop="patientName" label="患者" width="80" align="center" />

            <!-- 医院 -->
            <el-table-column prop="hospitalName" label="医院" min-width="130" show-overflow-tooltip />

            <!-- 生产状态 + 当前工序 -->
            <el-table-column label="生产状态" width="170" align="center">
              <template #default="{ row }">
                <div class="status-cell">
                  <el-tag size="small" :type="getProductionStatusTagType(row.status)" effect="light" round>
                    {{ getProductionStatusName(row.status) }}
                  </el-tag>
                  <!-- <span v-if="row.currentProcessName" class="current-process">{{ row.currentProcessName }}</span> -->
                </div>
              </template>
            </el-table-column>

            <!-- 分配的打印机 -->
            <el-table-column label="打印机" width="120" align="center">
              <template #default="{ row }">
                <span v-if="row.assignedPrinterName" class="printer-name">{{ row.assignedPrinterName }}</span>
                <span v-else class="text-gray">—</span>
              </template>
            </el-table-column>

            <!-- 实际开始时间 -->
            <el-table-column prop="actualStartTime" label="开始时间" width="160" align="center">
              <template #default="{ row }">
                <span>{{ row.actualStartTime || '—' }}</span>
              </template>
            </el-table-column>

            <!-- 实际完成时间 -->
            <el-table-column prop="actualFinishTime" label="完成时间" width="160" align="center">
              <template #default="{ row }">
                <span>{{ row.actualFinishTime || '—' }}</span>
              </template>
            </el-table-column>

            <!-- 创建时间 -->
            <el-table-column prop="createTime" label="创建时间" width="160" align="center" />

            <!-- 操作 -->
            <el-table-column label="操作" width="80" align="center" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="(cmd) => handleDropdownCommand(cmd, row)">
                  <span class="action-trigger">
                    <el-button text :icon="MoreFilled" />
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="preview">
                        <el-icon><View /></el-icon>预览
                      </el-dropdown-item>
                      <el-dropdown-item v-if="row.status === 0 || (row.status === 1 && !row.assignedPrinterName)" command="config">
                        <el-icon><Setting /></el-icon>设备配置
                      </el-dropdown-item>
                      <el-dropdown-item v-if="row.status === 1 && row.assignedPrinterName" command="flowcard">
                        <el-icon><Guide /></el-icon>流转卡
                      </el-dropdown-item>
                      <el-dropdown-item v-if="[2, 3, 5].includes(row.status)" command="flowcard">
                        <el-icon><Guide /></el-icon>流转卡
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <page-box
          :currentPage="pageInfo.currentPage"
          :pageSize="pageInfo.pageSize"
          :totalCount="pageInfo.totalCount"
          @current-change="currentChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>
  </list-template>

  <!-- ── 预览抽屉 ── -->
  <el-drawer v-model="previewDrawerVisible" :title="''" size="520px" class="preview-drawer"
    @close="handlePreviewDrawerClose">
    <template #header>
      <div class="drawer-hero">
        <div class="drawer-icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="16" height="16" rx="4" stroke="white" stroke-width="1.8"/>
            <path d="M6 10h8M10 6v8" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div>
          <div class="drawer-title">工单预览</div>
          <div class="drawer-sub">{{ currentPreviewRow?.productionCode || currentPreviewRow?.packageCode }}</div>
        </div>
      </div>
    </template>

    <!-- 基本信息摘要 -->
    <div class="preview-meta" v-if="currentPreviewRow">
      <div class="meta-item">
        <span class="meta-label">数据包编号</span>
        <span class="meta-value">{{ currentPreviewRow.packageCode }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">订单编号</span>
        <span class="meta-value">{{ currentPreviewRow.orderCode }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">患者姓名</span>
        <span class="meta-value">{{ currentPreviewRow.patientName }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">医院</span>
        <span class="meta-value">{{ currentPreviewRow.hospitalName }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">生产状态</span>
        <el-tag size="small" :type="getProductionStatusTagType(currentPreviewRow.status)" effect="light">
          {{ getProductionStatusName(currentPreviewRow.status) }}
        </el-tag>
      </div>
    </div>

    <!-- 三个功能入口 -->
    <div class="preview-nav-cards">
      <div class="nav-card" :class="{ 'is-active': previewTab === 'instruction' }"
        @click="previewTab = 'instruction'">
        <div class="nc-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M6 3h10l5 5v13H6V3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M14 3v5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M9 12h6M9 16h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="nc-body">
          <div class="nc-title">查看指令单</div>
          <div class="nc-desc">查看该数据包对应的设计指令单内容</div>
        </div>
        <el-icon class="nc-arrow"><ArrowRight /></el-icon>
      </div>

      <div class="nav-card" :class="{ 'is-active': previewTab === 'drawing' }"
        @click="previewTab = 'drawing'">
        <div class="nc-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.8"/>
            <path d="M8 12h8M12 8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="nc-body">
          <div class="nc-title">查看图纸</div>
          <div class="nc-desc">展示设计图纸文件，支持在线预览</div>
        </div>
        <el-icon class="nc-arrow"><ArrowRight /></el-icon>
      </div>

      <div class="nav-card" :class="{ 'is-active': previewTab === 'download' }"
        @click="previewTab = 'download'">
        <div class="nc-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 3v10M8 9l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="nc-body">
          <div class="nc-title">数据包下载</div>
          <div class="nc-desc">下载数据包的打印文件（STL/3MF/OBJ）</div>
        </div>
        <el-icon class="nc-arrow"><ArrowRight /></el-icon>
      </div>
    </div>

    <!-- 预览内容区 -->
    <div class="preview-content-area">
      <!-- 指令单列表 -->
      <div v-show="previewTab === 'instruction'" class="file-section">
        <div v-if="instructionList.length === 0" class="empty-hint">
          <el-icon size="32"><Document /></el-icon>
          <span>暂无指令单</span>
        </div>
        <div v-for="item in instructionList" :key="item.id" class="file-card">
          <div class="fc-icon-wrap instruction">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 2h7l3 3v11H4V2Z" stroke="white" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M11 2v3h3" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M7 8h4M7 11h2" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="fc-info">
            <span class="fc-name">{{ item.fileName }}</span>
            <span class="fc-meta">{{ [item.fileSize, item.version].filter(Boolean).join(' · ') }}</span>
          </div>
          <div class="fc-actions">
            <el-button size="small" type="primary" plain @click="handlePreviewFile(item, 'instruction')">
              <el-icon><View /></el-icon>预览
            </el-button>
            <el-button size="small" plain @click="handleDownloadItem(item)">
              <el-icon><Download /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <!-- 图纸列表 -->
      <div v-show="previewTab === 'drawing'" class="file-section">
        <div v-if="drawingList.length === 0" class="empty-hint">
          <el-icon size="32"><Picture /></el-icon>
          <span>暂无图纸</span>
        </div>
        <div v-for="item in drawingList" :key="item.id" class="file-card">
          <div class="fc-icon-wrap drawing">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="2" stroke="white" stroke-width="1.5"/>
              <path d="M6 9h6M9 6v6" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="fc-info">
            <span class="fc-name">{{ item.fileName }}</span>
            <span class="fc-meta">{{ [item.fileSize, item.version].filter(Boolean).join(' · ') }}</span>
          </div>
          <div class="fc-actions">
            <el-button size="small" type="primary" plain @click="handlePreviewFile(item, 'drawing')">
              <el-icon><View /></el-icon>预览
            </el-button>
            <el-button size="small" plain @click="handleDownloadItem(item)">
              <el-icon><Download /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <!-- 数据包下载 -->
      <div v-show="previewTab === 'download'" class="file-section">
        <div v-if="packageFileList.length === 0" class="empty-hint">
          <el-icon size="32"><Files /></el-icon>
          <span>暂无打印文件</span>
        </div>
        <div v-for="item in packageFileList" :key="item.id" class="file-card">
          <div class="fc-icon-wrap download">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 3v8M5.5 7.5 9 11l3.5-3.5" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3 13v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="fc-info">
            <span class="fc-name">{{ item.fileName }}</span>
            <span class="fc-meta">{{ item.fileSize }}</span>
          </div>
          <div class="fc-actions">
            <el-button size="small" type="primary" @click="handleDownloadItem(item)">
              <el-icon><Download /></el-icon>下载
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </el-drawer>

  <!-- ── 设备配置弹窗（3步合并） ── -->
  <el-dialog v-model="deviceDialogVisible" title="" width="600px" destroy-on-close class="device-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #0d9488, #0f766e)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="5" width="16" height="11" rx="3" stroke="white" stroke-width="1.8"/>
            <path d="M6 5V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1" stroke="white" stroke-width="1.8"/>
            <circle cx="7" cy="10.5" r="1.2" fill="white"/>
            <circle cx="13" cy="10.5" r="1.2" fill="white"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">设备配置</div>
          <div class="dialog-sub">分配打印机并填写生产信息</div>
        </div>
      </div>
    </template>

    <div style="padding: 16px; overflow: auto;">
    <!-- 工单基本信息 -->
    <div class="device-meta">
      <div class="dm-row"><span class="dm-label">数据包编号</span><span class="dm-value mono">{{ currentDeviceRow?.packageCode }}</span></div>
      <div class="dm-row"><span class="dm-label">产品</span><span class="dm-value">{{ currentDeviceRow?.productName }}</span></div>
      <div class="dm-row"><span class="dm-label">材质</span><span class="dm-value">{{ currentDeviceRow?.materialName }}</span></div>
      <div class="dm-row"><span class="dm-label">数量</span><span class="dm-value">{{ currentDeviceRow?.totalQuantity }} 件</span></div>
    </div>

    <!-- 步骤指示器 -->
    <div class="start-steps" style="margin: 16px 0">
      <div class="ss-item" :class="{ 'is-done': deviceStep > 1, 'is-active': deviceStep === 1 }">
        <div class="ss-dot">1</div><span>打印机配置</span>
      </div>
      <div class="ss-line"></div>
      <div class="ss-item" :class="{ 'is-done': deviceStep > 2, 'is-active': deviceStep === 2 }">
        <div class="ss-dot">2</div><span>填写批号</span>
      </div>
      <div class="ss-line"></div>
      <div class="ss-item" :class="{ 'is-active': deviceStep === 3 }">
        <div class="ss-dot">3</div><span>确认分配</span>
      </div>
    </div>

    <!-- 步骤1：打印机配置 -->
    <div v-show="deviceStep === 1">
      <div class="process-device-list">
        <div class="pdl-header">
          <span class="col-a">工序</span>
          <span class="col-b">分配设备</span>
          <span class="col-c">状态</span>
        </div>
        <div v-for="(proc, idx) in deviceProcessList" :key="proc.value"
          class="pdl-row" :style="{ animationDelay: `${idx * 50}ms` }">
          <div class="col-a">
            <div class="proc-step">{{ idx + 1 }}</div>
            <div class="proc-info">
              <span class="proc-name">{{ proc.label }}</span>
              <span class="proc-type">{{ proc.deviceTypeName }}</span>
            </div>
          </div>
          <div class="col-b">
            <el-select v-model="proc.deviceCode" placeholder="选择设备" filterable clearable size="default"
              class="device-select" :disabled="proc.disabled">
              <template #prefix><el-icon><Setting /></el-icon></template>
              <el-option v-for="d in getDevicesByType(proc.deviceType)" :key="d.deviceCode"
                :label="d.deviceName" :value="d.deviceCode" :disabled="d.status !== '1'">
                <div class="device-opt">
                  <span class="opt-name">{{ d.deviceName }}</span>
                  <span class="opt-status" :class="`s-${d.status}`">{{ getDeviceStatusName(d.status) }}</span>
                </div>
              </el-option>
            </el-select>
          </div>
          <div class="col-c">
            <span class="proc-status" :class="getProcStatusClass(proc)">{{ getProcStatusText(proc) }}</span>
          </div>
        </div>
      </div>
      <div class="step-footer">
        <el-button @click="deviceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDeviceStep1Next">
          下一步：填写批号 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 步骤2：填写批号 -->
    <div v-show="deviceStep === 2" class="start-step-content">
      <el-form label-position="top">
        <el-form-item label="生产批号">
          <div class="batch-input-row">
            <el-input v-model="startForm.batchNo" placeholder="请输入生产批号，如 PC-20260513-001" clearable size="large" class="batch-input" />
            <el-button size="large" @click="autoGenBatchNo">自动生成</el-button>
          </div>
        </el-form-item>
        <el-form-item label="原材料批号（选填）">
          <el-input v-model="startForm.materialBatchNo" placeholder="请输入原材料批号" clearable />
        </el-form-item>
      </el-form>
      <div class="step-footer">
        <el-button @click="deviceStep = 1"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="primary" :disabled="!startForm.batchNo" @click="handleDeviceStep2Next">
          下一步：确认分配 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 步骤3：确认分配 -->
    <div v-show="deviceStep === 3" class="start-step-content">
      <el-alert type="success" :closable="false" show-icon>
        <template #title>
          <span>确认后，工单状态将变更为 <strong>待打印</strong>，设备分配完成。</span>
        </template>
      </el-alert>
      <div class="confirm-summary">
        <div class="cs-item"><span class="cs-label">生产批号</span><span class="cs-value mono">{{ startForm.batchNo }}</span></div>
        <div class="cs-item"><span class="cs-label">原材料批号</span><span class="cs-value mono">{{ startForm.materialBatchNo || '—' }}</span></div>
        <div class="cs-item">
          <span class="cs-label">打印机</span>
          <span class="cs-value">{{ deviceProcessList.find(p => p.value === 'PRINT')?.deviceCode ? getDeviceDisplayName(deviceProcessList.find(p => p.value === 'PRINT')!.deviceCode) : '—' }}</span>
        </div>
        <div class="cs-item"><span class="cs-label">数量</span><span class="cs-value">{{ currentDeviceRow?.totalQuantity }} 件</span></div>
      </div>
      <div class="step-footer">
        <el-button @click="deviceStep = 2"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="primary" @click="handleConfirmDeviceConfig">
          <el-icon><Check /></el-icon>确认分配
        </el-button>
      </div>
    </div>
    </div>
  </el-dialog>

  <!-- ── 开始生产弹窗 ── -->
  <el-dialog v-model="startDialogVisible" title="" width="640px" destroy-on-close class="start-dialog">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #d97706, #b45309)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <polygon points="4,1 17,10 4,19" stroke="white" stroke-width="1.8" stroke-linejoin="round" fill="white" fill-opacity="0.15"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">开始生产</div>
          <div class="dialog-sub">填写生产批号，系统将自动生成产品编号</div>
        </div>
      </div>
    </template>

    <div class="start-dialog-body">
      <!-- 生产信息 -->
      <div class="start-meta">
      <div class="sm-item">
        <span class="sm-label">数据包编号</span>
        <span class="sm-value mono">{{ startForm.packageCode }}</span>
      </div>
      <div class="sm-item">
        <span class="sm-label">产品名称</span>
        <span class="sm-value">{{ startForm.productName }}</span>
      </div>
      <div class="sm-item">
        <span class="sm-label">材质</span>
        <span class="sm-value">{{ startForm.materialName }}</span>
      </div>
    </div>

    <!-- 步骤指示器 -->
    <div class="start-steps">
      <div class="ss-item" :class="{ 'is-done': startStep > 1, 'is-active': startStep === 1 }">
        <div class="ss-dot">1</div>
        <span>填写批号</span>
      </div>
      <div class="ss-line"></div>
      <div class="ss-item" :class="{ 'is-done': startStep > 2, 'is-active': startStep === 2 }">
        <div class="ss-dot">2</div>
        <span>生成编号</span>
      </div>
      <div class="ss-line"></div>
      <div class="ss-item" :class="{ 'is-active': startStep === 3 }">
        <div class="ss-dot">3</div>
        <span>确认分配</span>
      </div>
    </div>

    <!-- 步骤1：填写生产批号 -->
    <div v-show="startStep === 1" class="start-step-content">
      <el-form label-position="top">
        <el-form-item label="生产批号">
          <div class="batch-input-row">
            <el-input v-model="startForm.batchNo" placeholder="请输入生产批号，如 PC-20260513-001" clearable size="large"
              class="batch-input" />
            <el-button size="large" @click="autoGenBatchNo">自动生成</el-button>
          </div>
        </el-form-item>
        <!-- <el-form-item label="3D打印开始时间">
          <el-date-picker v-model="startForm.printStartTime" type="datetime" placeholder="选择时间"
            value-format="YYYY-MM-DD HH:mm:ss" size="large" style="width: 100%" />
        </el-form-item> -->
        <el-form-item label="原材料批号（选填）">
          <el-input v-model="startForm.materialBatchNo" placeholder="请输入原材料批号" clearable />
        </el-form-item>
      </el-form>
      <div class="step-footer">
        <el-button type="primary" size="large" @click="handleStep1Next" :disabled="!startForm.batchNo">
          下一步：生成编号 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 步骤2：生成结果 -->
    <div v-show="startStep === 2" class="start-step-content">
      <div class="gen-result-info">
        <el-icon color="#0d9488"><CircleCheckFilled /></el-icon>
        <span>已生成 <strong>{{ generatedProducts.length }}</strong> 个产品编号</span>
      </div>
      <div class="product-code-list">
        <div v-for="(prod, idx) in generatedProducts" :key="idx" class="prod-code-item">
          <div class="pci-left">
            <span class="pci-file">{{ prod.fileName }}</span>
            <span class="pci-qty">×{{ prod.qty }}</span>
          </div>
          <div class="pci-codes">
            <span v-for="(code, ci) in prod.codes" :key="ci" class="code-badge">{{ code }}</span>
          </div>
        </div>
      </div>
      <div class="step-footer">
        <el-button size="large" @click="startStep = 1">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>
        <el-button type="primary" size="large" @click="handleStep2Next">
          下一步：确认分配 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 步骤3：确认分配 -->
    <div v-show="startStep === 3" class="start-step-content">
      <el-alert type="success" :closable="false" show-icon>
        <template #title>
          <span>确认后，工单状态将变更为 <strong>生产中</strong>，记录开始时间，开始执行流水线作业。</span>
        </template>
      </el-alert>
      <div class="confirm-summary">
        <div class="cs-item">
          <span class="cs-label">生产批号</span>
          <span class="cs-value mono">{{ startForm.batchNo }}</span>
        </div>
        <div class="cs-item">
          <span class="cs-label">产品数量</span>
          <span class="cs-value">{{ generatedProducts.reduce((s, p) => s + p.qty, 0) }} 件</span>
        </div>
        <div class="cs-item">
          <span class="cs-label">打印机</span>
          <span class="cs-value">{{ currentDeviceRow?.assignedPrinterName }}</span>
        </div>
        <div class="cs-item">
          <span class="cs-label">设备编号</span>
          <span class="cs-value mono">{{ (MOCK_LIST.find(d => d.id === currentStartRow?.id)?.assignedPrinterCode) || '—' }}</span>
        </div>
        <div class="cs-item">
          <span class="cs-label">层厚</span>
          <span class="cs-value">{{ getDeviceLayerThickness(MOCK_LIST.find(d => d.id === currentStartRow?.id)?.assignedPrinterCode || '') }}</span>
        </div>
        <div class="cs-item">
          <span class="cs-label">激光器功率</span>
          <span class="cs-value">{{ getDeviceLaserPower(MOCK_LIST.find(d => d.id === currentStartRow?.id)?.assignedPrinterCode || '') }}</span>
        </div>
        <div class="cs-item">
          <span class="cs-label">开始时间</span>
          <span class="cs-value">{{ startForm.printStartTime || new Date().toLocaleString('zh-CN') }}</span>
        </div>
      </div>
      <div class="step-footer">
        <el-button size="large" @click="startStep = 2">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>
        <el-button type="success" size="large" @click="handleConfirmStartProduction">
          <el-icon><Check /></el-icon>确认分配生产
        </el-button>
      </div>
    </div>
    </div>
  </el-dialog>

  <!-- ── 流转卡详情弹窗 ── -->
  <el-dialog v-model="flowCardDialogVisible" title="" width="960px" destroy-on-close class="flow-card-dialog"
    @close="handleFlowCardClose">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #1e3a5f, #0d4f6e)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L13 7H18L14 11L16 17L10 14L4 17L6 11L2 7H7L10 2Z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">流转卡</div>
          <div class="dialog-sub">{{ currentFlowCardRow?.productionCode || currentFlowCardRow?.packageCode }}</div>
        </div>
      </div>
    </template>

    <div class="flow-card-body">
      <!-- 基础信息区 -->
      <div class="fc-base-info">
        <div class="fbi-item">
          <span class="fbi-label">数据包编号</span>
          <span class="fbi-value">{{ currentFlowCardRow?.packageCode }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">生产编号</span>
          <span class="fbi-value">{{ currentFlowCardRow?.productionCode || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">生产数量</span>
          <span class="fbi-value">{{ currentFlowCardRow?.totalQuantity }} 件</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">材质</span>
          <span class="fbi-value">{{ currentFlowCardRow?.materialName }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">3D打印开始</span>
          <span class="fbi-value">{{ flowCardForm.printStartTime || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">3D打印结束</span>
          <span class="fbi-value">{{ flowCardForm.printEndTime || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">原材料批号</span>
          <span class="fbi-value">{{ flowCardForm.materialBatchNo || '—' }}</span>
        </div>
        <div class="fbi-item">
          <span class="fbi-label">操作人员</span>
          <span class="fbi-value">{{ currentFlowCardRow?.assignedOperatorName || '—' }}</span>
        </div>
      </div>

      <!-- 工序流程导航 -->
      <div class="fc-process-nav">
        <div v-for="(step, idx) in flowProcessSteps" :key="step.value"
          class="fp-nav-item"
          :class="{
            'is-active': activeFlowStep === step.value,
            'is-done': isFlowStepDone(step.value),
            'is-pending': !isFlowStepDone(step.value) && activeFlowStep !== step.value
          }"
          @click="activeFlowStep = step.value">
          <div class="fp-dot">
            <el-icon v-if="isFlowStepDone(step.value)"><Check /></el-icon>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <span class="fp-label">{{ step.label }}</span>
          <span v-if="flowProcessState[step.value]?.remark" class="fp-remark">{{ flowProcessState[step.value].remark }}</span>
        </div>
      </div>

      <!-- 当前工序操作区 -->
      <div class="fc-process-panel" v-if="currentFlowProcessConfig">
        <div class="fcp-header">
          <div class="fcp-title">
            <span>{{ getFlowStepTitle(activeFlowStep) }}</span>
            <el-tag size="small" :type="getFlowStepStatusType(activeFlowStep)" effect="light">
              {{ getFlowStepStatusText(activeFlowStep) }}
            </el-tag>
            <el-tag v-if="currentFlowProcessConfig.remark" size="small" type="danger" effect="dark">
              {{ currentFlowProcessConfig.remark }}
            </el-tag>
          </div>
        </div>

        <!-- 待执行状态: 选择设备 + 开始 -->
        <template v-if="currentFlowProcessConfig.status === 'PENDING'">
          <div class="fcp-row">
            <div class="fcp-field">
              <label>选择设备</label>
              <el-select v-model="currentFlowProcessConfig.deviceCode" placeholder="选择设备" filterable clearable size="default" style="width: 100%">
                <el-option v-for="d in getDevicesByType(currentFlowProcessConfig.deviceType)" :key="d.deviceCode"
                  :label="d.deviceName" :value="d.deviceCode" :disabled="d.status !== '1'">
                  <div class="device-opt">
                    <span class="opt-name">{{ d.deviceName }}</span>
                    <span class="opt-status" :class="`s-${d.status}`">{{ getDeviceStatusName(d.status) }}</span>
                  </div>
                </el-option>
              </el-select>
            </div>
          </div>
          <!-- PRINT 专属参数 -->
          <div v-if="activeFlowStep === 'PRINT' && currentFlowProcessConfig.deviceCode" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>层厚</label>
              <el-input v-model="currentFlowProcessConfig.layerThickness" placeholder="如 0.05" clearable size="default" />
            </div>
            <div class="fcp-field">
              <label>激光器功率</label>
              <el-input v-model="currentFlowProcessConfig.laserPower" placeholder="如 200" clearable size="default" />
            </div>
          </div>
          <!-- WASH 专属参数 -->
          <div v-if="activeFlowStep === 'WASH' && currentFlowProcessConfig.deviceCode" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>浸泡模式</label>
              <el-select v-model="currentFlowProcessConfig.soakMode" placeholder="选择模式" size="default" style="width:100%">
                <el-option label="标准浸泡" value="standard" />
                <el-option label="强力浸泡" value="strong" />
                <el-option label="轻柔浸泡" value="gentle" />
              </el-select>
            </div>
          </div>
          <!-- CURING 专属参数 -->
          <div v-if="activeFlowStep === 'CURING' && currentFlowProcessConfig.deviceCode" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>固化模式</label>
              <el-select v-model="currentFlowProcessConfig.curingMode" placeholder="选择模式" size="default" style="width:100%">
                <el-option label="标准固化" value="standard" />
                <el-option label="深度固化" value="deep" />
                <el-option label="快速固化" value="fast" />
              </el-select>
            </div>
          </div>
          <!-- ULTRASONIC 专属参数 -->
          <div v-if="activeFlowStep === 'ULTRASONIC' && currentFlowProcessConfig.deviceCode" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>清洗模式</label>
              <el-select v-model="currentFlowProcessConfig.cleanMode" placeholder="选择模式" size="default" style="width:100%">
                <el-option label="标准清洗" value="standard" />
                <el-option label="强力清洗" value="strong" />
                <el-option label="精细清洗" value="fine" />
              </el-select>
            </div>
            <div class="fcp-field">
              <label>加热</label>
              <el-select v-model="currentFlowProcessConfig.heating" placeholder="是否加热" size="default" style="width:100%">
                <el-option label="开启" value="on" />
                <el-option label="关闭" value="off" />
              </el-select>
            </div>
          </div>
          <!-- PACK 专属参数 -->
          <div v-if="activeFlowStep === 'PACK' && currentFlowProcessConfig.deviceCode" class="fcp-row fcp-row-split">
            <div class="fcp-field">
              <label>热材温度 (℃)</label>
              <el-input v-model="currentFlowProcessConfig.sealTemp" placeholder="如 180" clearable size="default" />
            </div>
          </div>
          <div class="fcp-row">
            <el-button type="primary" size="large" @click="handleFlowStart"
              :disabled="!currentFlowProcessConfig.deviceCode">
              <el-icon><VideoPlay /></el-icon>开始
            </el-button>
          </div>
        </template>

        <!-- 执行中状态: 完成 -->
        <template v-else-if="currentFlowProcessConfig.status === 'RUNNING'">
          <div class="fcp-device-card">
            <div class="fdc-header">
              <div class="fdc-title">
                <el-icon><Monitor /></el-icon>
                <span>{{ getDeviceDisplayName(currentFlowProcessConfig.deviceCode) }}</span>
              </div>
              <el-tag size="small" type="warning" effect="light">执行中</el-tag>
            </div>
            <div class="fdc-body">
              <div class="fdc-info-grid">
                <div class="fdc-info-item">
                  <span class="fdc-info-label">设备型号</span>
                  <span class="fdc-info-value">{{ getDeviceByCode(currentFlowProcessConfig.deviceCode)?.deviceModel || '—' }}</span>
                </div>
                <div class="fdc-info-item">
                  <span class="fdc-info-label">生产厂商</span>
                  <span class="fdc-info-value">{{ getDeviceByCode(currentFlowProcessConfig.deviceCode)?.manufacturer || '—' }}</span>
                </div>
                <div class="fdc-info-item">
                  <span class="fdc-info-label">设备位置</span>
                  <span class="fdc-info-value">{{ getDeviceByCode(currentFlowProcessConfig.deviceCode)?.location || '—' }}</span>
                </div>
                <div class="fdc-info-item">
                  <span class="fdc-info-label">开始时间</span>
                  <span class="fdc-info-value fdc-time">{{ currentFlowProcessConfig.startTime || '—' }}</span>
                </div>
              </div>
              <!-- 工序参数 -->
              <div class="fdc-params">
                <template v-if="activeFlowStep === 'PRINT'">
                  <span class="fdc-param-tag">层厚：{{ currentFlowProcessConfig.layerThickness || '—' }}</span>
                  <span class="fdc-param-tag">激光器功率：{{ currentFlowProcessConfig.laserPower ? `${currentFlowProcessConfig.laserPower}W` : '—' }}</span>
                </template>
                <template v-else-if="activeFlowStep === 'WASH'">
                  <span class="fdc-param-tag">浸泡模式：{{ currentFlowProcessConfig.soakMode || '—' }}</span>
                </template>
                <template v-else-if="activeFlowStep === 'CURING'">
                  <span class="fdc-param-tag">固化模式：{{ currentFlowProcessConfig.curingMode || '—' }}</span>
                </template>
                <template v-else-if="activeFlowStep === 'ULTRASONIC'">
                  <span class="fdc-param-tag">清洗模式：{{ currentFlowProcessConfig.cleanMode || '—' }}</span>
                  <span class="fdc-param-tag">加热：{{ currentFlowProcessConfig.heating === 'on' ? '开启' : currentFlowProcessConfig.heating === 'off' ? '关闭' : '—' }}</span>
                </template>
                <template v-else-if="activeFlowStep === 'DRY'">
                  <span class="fdc-param-tag">干燥温度：{{ getDeviceByCode(currentFlowProcessConfig.deviceCode)?.capability?.dryTemp ? `${getDeviceByCode(currentFlowProcessConfig.deviceCode)?.capability?.dryTemp}℃` : '—' }}</span>
                  <span class="fdc-param-tag">干燥时间：{{ getDeviceByCode(currentFlowProcessConfig.deviceCode)?.capability?.dryTime ? `${getDeviceByCode(currentFlowProcessConfig.deviceCode)?.capability?.dryTime}分钟` : '—' }}</span>
                </template>
                <template v-else-if="activeFlowStep === 'PACK'">
                  <span class="fdc-param-tag">热材温度：{{ currentFlowProcessConfig.sealTemp ? `${currentFlowProcessConfig.sealTemp}℃` : '—' }}</span>
                </template>
              </div>
            </div>
          </div>
          <div class="fcp-row">
            <el-button type="success" size="large" @click="handleFlowComplete">
              <el-icon><Check /></el-icon>完成
            </el-button>
          </div>
        </template>

        <!-- 待质检状态: 质检 -->
        <template v-else-if="currentFlowProcessConfig.status === 'PENDING_QC'">
          <div class="fcp-qc-section">
            <div class="fcp-qc-tip">
              <el-icon color="#f59e0b"><WarningFilled /></el-icon>
              <span>请对每个产品进行质检，全部合格后方可流转到下一工序</span>
            </div>
            <div class="qc-product-list">
              <div class="qc-prod-header">
                <span>产品编号</span>
                <span>产品名称</span>
                <span>数量</span>
                <span>质检结果</span>
                <span>不合格原因</span>
                <span>处理方式</span>
              </div>
              <div v-for="(prod, idx) in flowCardForm.products.filter(p => p.qcResult !== 'qualified')" :key="idx" class="qc-prod-row">
                <span class="qc-code mono">{{ prod.productCode || '—' }}</span>
                <span>{{ prod.productName }}</span>
                <span>{{ prod.qty }} 件</span>
                <span>
                  <el-select v-model="prod.qcResult" size="small" style="width: 100px">
                    <el-option label="合格" value="qualified" />
                    <el-option label="不合格" value="unqualified" />
                  </el-select>
                </span>
                <span>
                  <el-input v-if="prod.qcResult === 'unqualified'" v-model="prod.qcReason" size="small" placeholder="填写不合格原因" style="width: 130px" />
                  <span v-else class="text-gray">—</span>
                </span>
                <span>
                  <el-select v-if="prod.qcResult === 'unqualified'" v-model="prod.handleType" size="small" style="width: 120px">
                    <el-option label="重做当前工序" value="redo" />
                    <el-option label="返工到打印" value="reprint" />
                  </el-select>
                  <span v-else class="text-gray">—</span>
                </span>
              </div>
            </div>
            <div class="qc-summary">
              <span>合格: <strong style="color: #059669">{{ qcQualifiedCount }}</strong></span>
              <span>不合格: <strong style="color: #dc2626">{{ qcUnqualifiedCount }}</strong></span>
            </div>
          </div>
          <div class="fcp-row">
            <el-button type="success" size="large" @click="handleFlowQCSubmit"
              :disabled="qcUnqualifiedCount > 0 && !allQcHandled">
              <el-icon><Check /></el-icon>确认流转
            </el-button>
          </div>
        </template>

        <!-- 已完成: 只读查看 -->
        <template v-else-if="currentFlowProcessConfig.status === 'COMPLETED'">
          <div class="fcp-done-info">
            <div class="fcp-info-item">
              <el-icon color="#059669"><Clock /></el-icon>
              开始时间：{{ currentFlowProcessConfig.startTime || '—' }}
            </div>
            <div class="fcp-info-item">
              <el-icon color="#059669"><Check /></el-icon>
              完成时间：{{ currentFlowProcessConfig.finishTime || '—' }}
            </div>
            <div class="fcp-info-item">
              <el-icon><Setting /></el-icon>
              设备：{{ getDeviceDisplayName(currentFlowProcessConfig.deviceCode) }}（{{ currentFlowProcessConfig.deviceCode || '—' }}）
            </div>
            <template v-if="activeFlowStep === 'PRINT'">
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>层厚：{{ currentFlowProcessConfig.layerThickness || '—' }}</div>
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>激光器功率：{{ currentFlowProcessConfig.laserPower ? `${currentFlowProcessConfig.laserPower}W` : '—' }}</div>
            </template>
            <template v-else-if="activeFlowStep === 'WASH'">
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>浸泡模式：{{ currentFlowProcessConfig.soakMode || '—' }}</div>
            </template>
            <template v-else-if="activeFlowStep === 'CURING'">
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>固化模式：{{ currentFlowProcessConfig.curingMode || '—' }}</div>
            </template>
            <template v-else-if="activeFlowStep === 'ULTRASONIC'">
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>清洗模式：{{ currentFlowProcessConfig.cleanMode || '—' }}</div>
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>加热：{{ currentFlowProcessConfig.heating === 'on' ? '开启' : '关闭' }}</div>
            </template>
            <template v-else-if="activeFlowStep === 'PACK'">
              <div class="fcp-info-item"><el-icon><Setting /></el-icon>热材温度：{{ currentFlowProcessConfig.sealTemp ? `${currentFlowProcessConfig.sealTemp}℃` : '—' }}</div>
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
          <span class="fps-count">共 {{ flowCardForm.products.length }} 个</span>
        </div>
        <el-table :data="flowCardForm.products" border size="small" class="fc-product-table">
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column label="产品编号" prop="productCode" min-width="150">
            <template #default="{ row }">
              <span class="code-text">{{ row.productCode || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="产品名称" prop="productName" min-width="140" />
          <el-table-column label="型号" prop="model" width="120" />
          <el-table-column label="STL文件" prop="stlFile" min-width="160">
            <template #default="{ row }">
              <span class="file-name-text">{{ row.stlFile || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数量" prop="qty" width="80" align="center">
            <template #default="{ row }">
              <span>{{ row.qty }} 件</span>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="130" align="center">
            <template #default="{ row }">
              <template v-if="row.isRework"><el-tag size="small" type="danger" effect="dark">返工</el-tag></template>
              <template v-else-if="!row.qcResult"><span class="text-gray">待质检</span></template>
              <template v-else-if="row.qcResult === 'qualified'"><el-tag size="small" type="success" effect="light">合格</el-tag></template>
              <template v-else>
                <div style="display:flex;flex-direction:column;align-items:center;gap:3px">
                  <el-tag size="small" type="danger" effect="light">不合格</el-tag>
                  <span v-if="row.qcReason" style="font-size:11px;color:#dc2626">{{ row.qcReason }}</span>
                  <el-tag v-if="row.handleType === 'redo'" size="small" type="warning" effect="plain">重做当前工序</el-tag>
                  <el-tag v-else-if="row.handleType === 'reprint'" size="small" type="danger" effect="plain">返工到打印</el-tag>
                </div>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- <template #footer>
      <div class="dialog-footer">
        <el-button @click="flowCardDialogVisible = false">关闭</el-button>
      </div>
    </template> -->
  </el-dialog>

  <!-- ── xlsx 预览弹窗 ── -->
  <xlsxPreviewDialog v-model="xlsxPreviewVisible" :file-url="xlsxPreviewUrl" :file-name="xlsxPreviewName" />

  <!-- ── 标签打印弹窗 ── -->
  <el-dialog v-model="printDialogVisible" title="" width="900px" destroy-on-close class="print-dialog"
    @close="handlePrintDialogClose">
    <template #header>
      <div class="dialog-hero">
        <div class="dialog-icon" style="background: linear-gradient(135deg, #1e3a5f, #0d4f6e)">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="7" width="14" height="10" rx="2" stroke="white" stroke-width="1.8"/>
            <path d="M6 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3" stroke="white" stroke-width="1.8"/>
            <path d="M6 13h8M6 16h5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="14" cy="13" r="1.5" fill="white"/>
          </svg>
        </div>
        <div>
          <div class="dialog-title">标签打印</div>
          <div class="dialog-sub">预览并打印生产编号条形码、产品编号及合格证</div>
        </div>
      </div>
    </template>

    <!-- 打印内容区 -->
    <div class="print-dialog-body">

      <!-- 标签页切换 -->
      <div class="print-tabs">
        <button class="print-tab" :class="{ 'is-active': printTab === 'production' }"
          @click="printTab = 'production'">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="4" width="12" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <path d="M5 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" stroke="currentColor" stroke-width="1.5"/>
            <path d="M5 8h6M5 11h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          生产编号条码
        </button>
        <button class="print-tab" :class="{ 'is-active': printTab === 'product' }"
          @click="printTab = 'product'">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <path d="M6 6h4M6 9h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          产品编号 / 合格证
        </button>
      </div>

      <!-- 生产编号条码打印区 -->
      <div v-show="printTab === 'production'" class="print-section">
        <div class="print-section-header">
          <span class="psh-title">数据包信息</span>
          <span class="psh-hint">每张标签包含：数据包编号、订单编号、生产编号、材质、患者信息</span>
        </div>

        <!-- 数据包信息摘要 -->
        <div class="pkg-info-grid" v-if="currentPrintRow">
          <div class="pig-item">
            <span class="pig-label">数据包编号</span>
            <span class="pig-value mono">{{ currentPrintRow.packageCode }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">订单编号</span>
            <span class="pig-value mono">{{ currentPrintRow.orderCode }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">生产编号</span>
            <span class="pig-value mono primary">{{ currentPrintRow.productionCode }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">生产批号</span>
            <span class="pig-value mono">{{ currentPrintRow.batchNo || '—' }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">材质</span>
            <span class="pig-value">{{ currentPrintRow.materialName }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">患者姓名</span>
            <span class="pig-value">{{ currentPrintRow.patientName }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">医院</span>
            <span class="pig-value">{{ currentPrintRow.hospitalName }}</span>
          </div>
          <div class="pig-item">
            <span class="pig-label">数量</span>
            <span class="pig-value">{{ currentPrintRow.totalQuantity }} 件</span>
          </div>
        </div>

        <!-- 打印预览标签 -->
        <div class="print-preview-area">
          <div class="ppa-header">
            <span class="ppa-title">标签预览</span>
            <div class="ppa-actions">
              <el-button size="small" type="default" plain @click="handlePrintSingleProduction">
                <el-icon><Printer /></el-icon>打印此标签
              </el-button>
            </div>
          </div>

          <!-- 打印标签内容（与实际打印一致） -->
          <div class="print-label-card" id="print-label-production">
            <div class="plc-header-row">
              <div class="plc-firm">医工宝医疗科技</div>
              <div class="plc-title">生产标签</div>
            </div>
            <div class="plc-divider"></div>
            <div class="plc-info-grid" v-if="currentPrintRow">
              <div class="plc-row">
                <span class="plc-row-label">数据包编号</span>
                <span class="plc-row-value">{{ currentPrintRow.packageCode }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">订单编号</span>
                <span class="plc-row-value">{{ currentPrintRow.orderCode }}</span>
              </div>
              <div class="plc-row highlight">
                <span class="plc-row-label">生产编号</span>
                <span class="plc-row-value primary">{{ currentPrintRow.productionCode }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">生产批号</span>
                <span class="plc-row-value">{{ currentPrintRow.batchNo || '—' }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">产品名称</span>
                <span class="plc-row-value">{{ currentPrintRow.productName }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">材质</span>
                <span class="plc-row-value">{{ currentPrintRow.materialName }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">患者姓名</span>
                <span class="plc-row-value">{{ currentPrintRow.patientName }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">医院</span>
                <span class="plc-row-value">{{ currentPrintRow.hospitalName }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">开始时间</span>
                <span class="plc-row-value">{{ currentPrintRow.actualStartTime || '—' }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">操作人员</span>
                <span class="plc-row-value">{{ currentPrintRow.assignedOperatorName || '—' }}</span>
              </div>
              <div class="plc-row">
                <span class="plc-row-label">数量</span>
                <span class="plc-row-value primary">{{ currentPrintRow.totalQuantity }} 件</span>
              </div>
            </div>
            <!-- 生产编号条形码（按数量生成多份） -->
            <div class="plc-barcode-section" v-if="currentPrintRow?.productionCode">
              <div class="plc-barcode-label">生产编号条码（共 {{ currentPrintRow.totalQuantity }} 枚）</div>
              <div class="plc-barcode-imgs">
                <div v-for="n in currentPrintRow.totalQuantity" :key="n" class="plc-barcode-item">
                  <div class="plc-barcode-img" v-html="getProductionBarcode()"></div>
                  <div class="plc-barcode-seq">{{ n }} / {{ currentPrintRow.totalQuantity }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 产品编号/合格证打印区 -->
      <div v-show="printTab === 'product'" class="print-section">
        <div class="print-section-header">
          <span class="psh-title">产品信息</span>
          <span class="psh-hint">为每个产品单独打印标签，包含产品编号条码和合格证</span>
        </div>

        <!-- 产品列表 -->
        <div class="product-print-list">
          <div v-for="(prod, idx) in printProductList" :key="idx" class="product-print-item">
            <div class="ppi-header">
              <div class="ppi-info">
                <span class="ppi-name">{{ prod.productName }}</span>
                <span class="ppi-meta">{{ prod.productCode }} · {{ prod.stlFile }} · {{ prod.qty }} 件</span>
              </div>
              <div class="ppi-actions">
                <el-button size="small" type="default" plain @click="handlePrintProductSingle(prod)">
                  <el-icon><Printer /></el-icon>打印标签
                </el-button>
                <el-button size="small" type="primary" plain @click="handlePrintCertificate(prod)">
                  <el-icon><CircleCheckFilled /></el-icon>打印合格证
                </el-button>
              </div>
            </div>

            <!-- 标签预览 -->
            <div class="product-label-preview">
              <div class="product-label-card" :id="`print-label-product-${idx}`">
                <div class="plc-header-row">
                  <div class="plc-firm">医工宝医疗科技</div>
                  <div class="plc-title">产品标签</div>
                </div>
                <div class="plc-divider"></div>
                <div class="plc-info-grid">
                  <div class="plc-row">
                    <span class="plc-row-label">产品编号</span>
                    <span class="plc-row-value primary">{{ prod.productCode }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">产品名称</span>
                    <span class="plc-row-value">{{ prod.productName }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">生产编号</span>
                    <span class="plc-row-value">{{ currentPrintRow?.productionCode || '—' }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">数据包编号</span>
                    <span class="plc-row-value">{{ currentPrintRow?.packageCode }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">材质</span>
                    <span class="plc-row-value">{{ currentPrintRow?.materialName }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">患者姓名</span>
                    <span class="plc-row-value">{{ currentPrintRow?.patientName }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">医院</span>
                    <span class="plc-row-value">{{ currentPrintRow?.hospitalName }}</span>
                  </div>
                  <div class="plc-row">
                    <span class="plc-row-label">打印时间</span>
                    <span class="plc-row-value">{{ new Date().toLocaleString('zh-CN') }}</span>
                  </div>
                </div>
                <!-- 产品编号条形码 -->
                <div class="plc-barcode-section">
                  <div class="plc-barcode-label">产品编号条码</div>
                  <div class="plc-barcode-img" v-html="getProductBarcode(prod.productCode)"></div>
                </div>
              </div>

              <!-- 合格证预览 -->
              <div class="certificate-card" :id="`print-certificate-${idx}`">
                <div class="cc-top-bar"></div>
                <div class="cc-header">
                  <div class="cc-firm">医工宝医疗科技</div>
                  <div class="cc-title">质量合格证</div>
                </div>
                <div class="cc-divider"></div>
                <div class="cc-info-table">
                  <div class="cc-row">
                    <span class="cc-row-label">产品名称</span>
                    <span class="cc-row-value">{{ prod.productName }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">产品编号</span>
                    <span class="cc-row-value">{{ prod.productCode }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">生产编号</span>
                    <span class="cc-row-value">{{ currentPrintRow?.productionCode }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">数据包编号</span>
                    <span class="cc-row-value">{{ currentPrintRow?.packageCode }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">材质</span>
                    <span class="cc-row-value">{{ currentPrintRow?.materialName }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">患者姓名</span>
                    <span class="cc-row-value">{{ currentPrintRow?.patientName }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">医院</span>
                    <span class="cc-row-value">{{ currentPrintRow?.hospitalName }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">生产批号</span>
                    <span class="cc-row-value">{{ currentPrintRow?.batchNo || '—' }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">原材料批号</span>
                    <span class="cc-row-value">{{ currentPrintRow?.materialBatchNo || '—' }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">操作人员</span>
                    <span class="cc-row-value">{{ currentPrintRow?.assignedOperatorName || '—' }}</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">质检结论</span>
                    <span class="cc-row-value cc-qualified">合格</span>
                  </div>
                  <div class="cc-row">
                    <span class="cc-row-label">质检日期</span>
                    <span class="cc-row-value">{{ currentPrintRow?.actualFinishTime || new Date().toLocaleString('zh-CN') }}</span>
                  </div>
                </div>
                <div class="cc-divider"></div>
                <div class="cc-footer">
                  <div class="cc-cert-note">
                    <span>本产品经检验合格，符合相关质量标准。</span>
                    <span>产品编号：{{ prod.productCode }}</span>
                  </div>
                  <div class="cc-cert-barcode" v-html="getProductBarcode(prod.productCode)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="printDialogVisible = false">关闭</el-button>
        <!-- <el-button v-if="printTab === 'product'" type="primary" @click="handlePrintAllProducts">
          <el-icon><Printer /></el-icon>批量打印所有产品标签
        </el-button> -->
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Check, Setting, ArrowRight, ArrowLeft, View, Download, Clock, WarningFilled,
  CircleCheckFilled, VideoPlay, Guide, Document, Picture, Files, Loading, MoreFilled, Printer,
  Search, Position
} from "@element-plus/icons-vue";
import { formatDateTime } from "@/utils/format";
import { generateBarcodeSVG } from "@/utils/barcode";
import listTemplate from "@/components/listTemplate.vue";
import PageBox from "@/components/pageBox.vue";
import xlsxPreviewDialog from "./designComponents/xlsxPreviewDialog.vue";
import {
  MOCK_DEVICE_LIST,
  DEVICE_STATUS_MAP,
  getDeviceStatusName,
  getDeviceTypeByStep,
  DEVICE_TYPE_MAP,
  type DeviceItem
} from "./production-device";

// ── 列表页逻辑 ─────────────────────────────────────────────────────

const listTemplateRef = ref();
const tableRef = ref();
const loading = ref(false);
const filterKeyword = ref("");
const pageInfo = reactive({ currentPage: 1, pageSize: 10, totalCount: 0 });
const activeProductionStatus = ref<string | number>("");
const scanCode = ref("");

// 扫码搜索：支持扫码枪或手动输入，支持生产编号/订单编号/数据包编号
const handleScanSearch = () => {
  const code = scanCode.value.trim();
  if (!code) return;
  // 支持多个编号匹配（扫码枪通常只扫一个码）
  const found = filteredTableData.value.find((row: any) =>
    row.productionCode === code ||
    row.orderCode === code ||
    row.packageCode === code
  );
  if (found) {
    if (found.status === 1) {
      handleFlowCard(found);
    } else {
      handlePreview(found);
    }
    scanCode.value = '';
  } else {
    ElMessage.warning(`未找到编号「${code}」对应的工单`);
  }
};

// 生产状态: 0=设计完成, 1=待打印, 2=打印中, 3=打印完成, 5=后处理
const PRODUCTION_STATUS_MAP: Record<number, string> = {
  0: '设计完成', 1: '待打印', 2: '打印中', 3: '打印完成', 5: '后处理'
};
const PRODUCTION_STATUS_TAG_MAP: Record<number, "" | "success" | "warning" | "info" | "danger" | "primary"> = {
  0: 'info', 1: 'warning', 2: 'primary', 3: 'success', 5: 'success'
};
const CURRENT_PROCESS_MAP: Record<number, string> = {
  0: '未开始', 1: '设计', 2: '3D打印', 3: '酒精初洗',
  4: 'UV固化', 5: '超声清洗', 6: '干燥', 7: '包装'
};

const getProductionStatusName = (status: number) => PRODUCTION_STATUS_MAP[status] || '未知';
const getProductionStatusTagType = (status: number) => PRODUCTION_STATUS_TAG_MAP[status] || 'info';

// 筛选配置
const filterInputs = computed(() => [
  { modelKey: 'productionCode', placeholder: '搜索生产编号...' },
  { modelKey: 'orderCode', placeholder: '搜索订单编号...' },
  { modelKey: 'patientName', placeholder: '搜索患者姓名...' },
]);
const filterSelects = computed(() => [
  { modelKey: 'status', placeholder: '全部状态', options: statusOptions },
  { modelKey: 'isUrgent', placeholder: '是否加急', options: urgentOptions },
]);
const filterDateRanges = computed(() => [
  { modelKey: 'createTime', startPlaceholder: '创建开始', endPlaceholder: '创建结束', valueFormat: 'YYYY-MM-DD' }
]);

const statusOptions = [
  { label: '全部状态', value: '' },
  { label: '设计完成', value: 0 },
  { label: '待打印', value: 1 },
  { label: '打印中', value: 2 },
  { label: '打印完成', value: 3 },
  { label: '后处理', value: 5 },
];
const urgentOptions = [
  { label: '全部', value: '' },
  { label: '加急', value: 1 },
  { label: '普通', value: 0 },
];

// 统计数据
const stats = computed(() => [
  { label: '工单总数', value: MOCK_LIST.length, icon: 'List' as any, color: '#1e3a5f' },
  { label: '设计完成', value: MOCK_LIST.filter(d => d.status === 0).length, icon: 'Clock' as any, color: '#64748b' },
  { label: '待打印', value: MOCK_LIST.filter(d => d.status === 1).length, icon: 'Clock' as any, color: '#d97706' },
  { label: '打印中', value: MOCK_LIST.filter(d => d.status === 2).length, icon: 'Guide' as any, color: '#0d9488' },
]);

// Tab 状态统计
const productionStatusSteps = computed(() => [
  { label: '全部', value: '', count: MOCK_LIST.length },
  { label: '设计完成', value: 0, count: MOCK_LIST.filter(d => d.status === 0).length },
  { label: '待打印', value: 1, count: MOCK_LIST.filter(d => d.status === 1).length },
  { label: '打印中', value: 2, count: MOCK_LIST.filter(d => d.status === 2).length },
  { label: '打印完成', value: 3, count: MOCK_LIST.filter(d => d.status === 3).length },
  { label: '后处理', value: 5, count: MOCK_LIST.filter(d => d.status === 5).length },
]);

const switchProductionStatus = (status: string | number) => {
  activeProductionStatus.value = status;
  listQuery.status = status;
  pageInfo.currentPage = 1;
  loadData();
};
const currentChange = (val: number) => {
  pageInfo.currentPage = val;
};
const handleSizeChange = (val: number) => {
  pageInfo.pageSize = val;
  pageInfo.currentPage = 1;
};

const handleTableCurrentChange = () => {};

// 分页数据
const pagedTableData = computed(() => {
  const start = (pageInfo.currentPage - 1) * pageInfo.pageSize;
  return filteredTableData.value.slice(start, start + pageInfo.pageSize);
});

const filteredTableData = ref<any[]>([]);

const tableRowClassName = ({ row }: { row: any }) => {
  if (row.isUrgent) return 'row-urgent';
  if (row.status === 2) return 'row-completed';
  return '';
};

// 筛选联动
const onFilterInputChange = ({ modelKey, value }: { modelKey: string; value: string }) => {
  ;(listQuery as any)[modelKey] = value || undefined;
  pageInfo.currentPage = 1;
  loadData();
};
const onFilterChange = (key: string, value: any) => {
  ;(listQuery as any)[key] = value;
  if (key === 'status') activeProductionStatus.value = value;
  pageInfo.currentPage = 1;
  loadData();
};
const handleFilterReset = () => {
  Object.assign(listQuery, getDefaultListQuery());
  activeProductionStatus.value = '';
  pageInfo.currentPage = 1;
  loadData();
};
const getDefaultListQuery = () => ({
  productionCode: '', orderCode: '', patientName: '',
  status: '' as string | number | undefined, isUrgent: '' as string | number | undefined,
  createTimeStart: '', createTimeEnd: '',
});

const listQuery = reactive(getDefaultListQuery());

const loadData = () => {
  loading.value = true;
  try {
    let data = [...MOCK_LIST];
    if (listQuery.productionCode) {
      data = data.filter(d => d.productionCode.toLowerCase().includes(listQuery.productionCode.toLowerCase()));
    }
    if (listQuery.orderCode) {
      data = data.filter(d => d.orderCode.toLowerCase().includes(listQuery.orderCode.toLowerCase()));
    }
    if (listQuery.patientName) {
      data = data.filter(d => d.patientName.toLowerCase().includes(listQuery.patientName.toLowerCase()));
    }
    if (listQuery.status !== undefined && listQuery.status !== '') {
      data = data.filter(d => d.status === listQuery.status);
    }
    if (listQuery.isUrgent !== undefined && listQuery.isUrgent !== '') {
      data = data.filter(d => (d.isUrgent ? 1 : 0) === listQuery.isUrgent);
    }
    // 加急优先排序
    data.sort((a, b) => {
      if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
      return new Date(b.createTime).getTime() - new Date(a.createTime).getTime();
    });
    filteredTableData.value = data;
    pageInfo.totalCount = data.length;
  } finally {
    loading.value = false;
  }
};

// ── 预览抽屉 ───────────────────────────────────────────────────────

const previewDrawerVisible = ref(false);
const previewTab = ref<'instruction' | 'drawing' | 'download'>('instruction');
const currentPreviewRow = ref<any>(null);

const instructionList = ref([
  { id: 1, fileName: '生产指令单.xlsx', fileSize: '', version: '', url: '/static/生产指令单.xlsx' },
]);
const drawingList = ref([
  { id: 1, fileName: '图纸.xlsx', fileSize: '', version: '', url: '/static/图纸.xlsx' },
]);
const packageFileList = ref([
  { id: 1, fileName: '数据包.stl.zip', fileSize: '', version: '', url: '/static/数据包.stl.zip' },
]);

const handleDropdownCommand = (cmd: string, row: any) => {
  switch (cmd) {
    case 'preview': handlePreview(row); break;
    case 'config': handleDeviceConfig(row); break;
    case 'start': handleStartProduction(row); break;
    case 'flowcard': handleFlowCard(row); break;
    case 'print': handlePrint(row); break;
  }
};

const handlePreview = (row: any) => {
  currentPreviewRow.value = row;
  previewTab.value = 'instruction';
  previewDrawerVisible.value = true;
};

const handlePreviewDrawerClose = () => {
  currentPreviewRow.value = null;
  previewTab.value = 'instruction';
};

const xlsxPreviewVisible = ref(false);
const xlsxPreviewUrl = ref<string | null>(null);
const xlsxPreviewName = ref<string>('');

const handlePreviewFile = (file: any, _type: string) => {
  xlsxPreviewUrl.value = file.url;
  xlsxPreviewName.value = file.fileName;
  xlsxPreviewVisible.value = true;
};

const handleDownloadItem = (file: any) => {
  if (file.url) {
    window.open(file.url, '_blank');
    if (previewTab.value === 'download' && currentPreviewRow.value && currentPreviewRow.value.status === 0) {
      const row = MOCK_LIST.find(d => d.id === currentPreviewRow.value.id);
      if (row) { row.status = 1; }
      currentPreviewRow.value = { ...currentPreviewRow.value, status: 1 };
      loadData();
      ElMessage.success('数据包已下载，工单状态已更新为待打印');
    }
  } else {
    ElMessage.warning('文件地址无效');
  }
};

// ── 设备配置弹窗 ───────────────────────────────────────────────────

const deviceDialogVisible = ref(false);
const currentDeviceRow = ref<any>(null);
const deviceStep = ref(1);

const deviceProcessList = ref<any[]>([
  { value: 'PRINT', label: '3D打印成型', deviceType: 'PRINTER', deviceTypeName: '光固化3D打印机', deviceCode: '', disabled: false },
]);

const getDevicesByType = (deviceType: string) =>
  MOCK_DEVICE_LIST.filter((d: DeviceItem) => d.deviceType === deviceType);

const getProcStatusClass = (proc: any) => {
  if (proc.deviceCode) return 'proc-done';
  return 'proc-pending';
};
const getProcStatusText = (proc: any) => {
  if (proc.deviceCode) return '已分配';
  return '待分配';
};

const handleDeviceConfig = (row: any) => {
  currentDeviceRow.value = row;
  deviceProcessList.value.forEach(p => { p.deviceCode = ''; });
  startForm.batchNo = '';
  startForm.materialBatchNo = '';
  deviceStep.value = 1;
  deviceDialogVisible.value = true;
};

const handleDeviceStep1Next = () => {
  const unassigned = deviceProcessList.value.find(p => !p.deviceCode);
  if (unassigned) {
    ElMessage.warning(`请为「${unassigned.label}」分配设备`);
    return;
  }
  deviceStep.value = 2;
};

const handleDeviceStep2Next = () => {
  deviceStep.value = 3;
};

const handleConfirmDeviceConfig = () => {
  const unassigned = deviceProcessList.value.find(p => !p.deviceCode);
  if (unassigned) {
    ElMessage.warning(`请为「${unassigned.label}」分配设备`);
    return;
  }
  if (currentDeviceRow.value) {
    const printer = deviceProcessList.value.find(p => p.value === 'PRINT');
    const printerDevice = printer ? MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === printer.deviceCode) : null;
    const row = MOCK_LIST.find(d => d.id === currentDeviceRow.value.id);
    if (row) {
      row.assignedPrinterName = printerDevice?.deviceName || '';
      row.assignedPrinterCode = printer?.deviceCode || '';
      row.batchNo = startForm.batchNo;
      row.materialBatchNo = startForm.materialBatchNo;
      if (!row.productionCode) {
        row.productionCode = `SC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
      }
    }
  }
  ElMessage.success('设备分配成功，可点击流转卡开始生产');
  deviceDialogVisible.value = false;
  loadData();
};

// ── 开始生产弹窗 ───────────────────────────────────────────────────

const startDialogVisible = ref(false);
const startStep = ref(1);
const currentStartRow = ref<any>(null);

const startForm = reactive({
  packageCode: '',
  productName: '',
  materialName: '',
  batchNo: '',
  printStartTime: '',
  materialBatchNo: '',
});

const generatedProducts = ref<any[]>([]);

const autoGenBatchNo = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  startForm.batchNo = `PC-${dateStr}-${random}`;
};

const handleStartProduction = (row: any) => {
  currentStartRow.value = row;
  startForm.packageCode = row.packageCode;
  startForm.productName = row.productName;
  startForm.materialName = row.materialName;
  startForm.batchNo = '';
  startForm.printStartTime = '';
  startForm.materialBatchNo = '';
  startStep.value = 1;
  generatedProducts.value = [];
  startDialogVisible.value = true;
};

const handleStep1Next = () => {
  // 模拟生成产品编号
  const totalQty = currentStartRow.value?.totalQuantity || 1;
  const files = [
    { fileName: `${currentStartRow.value?.productName || '产品'}-左侧.stl`, qty: Math.ceil(totalQty / 2) },
    { fileName: `${currentStartRow.value?.productName || '产品'}-右侧.stl`, qty: Math.floor(totalQty / 2) || 1 },
  ];
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '').slice(2);
  let seq = 1;
  generatedProducts.value = files.map(f => ({
    ...f,
    codes: Array.from({ length: f.qty }, () => `P${dateStr}${String(seq++).padStart(4, '0')}`)
  }));
  startStep.value = 2;
};

const handleStep2Next = () => {
  startStep.value = 3;
};

const handleConfirmStartProduction = () => {
  // 更新工单状态
  const row = MOCK_LIST.find(d => d.id === currentStartRow.value?.id);
  if (row) {
    row.status = 1;
    row.currentProcessSeq = 2;
    row.currentProcessName = '3D打印';
    row.actualStartTime = startForm.printStartTime || new Date().toLocaleString('zh-CN');
    row.productionCode = `SC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
    row.batchNo = startForm.batchNo;
  }
  ElMessage.success('生产已启动');
  startDialogVisible.value = false;
  loadData();
};

// ── 流转卡弹窗 ────────────────────────────────────────────────────

const flowCardDialogVisible = ref(false);
const currentFlowCardRow = ref<any>(null);
const activeFlowStep = ref('PRINT');

const flowProcessSteps = [
  { value: 'PRINT', label: '3D打印成型' },
  { value: 'WASH', label: '酒精清洗' },
  { value: 'CURING', label: 'UV固化' },
  { value: 'ULTRASONIC', label: '超声清洗' },
  { value: 'DRY', label: '干燥' },
  { value: 'PACK', label: '包装' },
];

const flowCardForm = reactive({
  printStartTime: '',
  printEndTime: '',
  materialBatchNo: '',
  products: [] as any[],
});

interface FlowProcessState {
  deviceCode: string;
  status: 'PENDING' | 'RUNNING' | 'PENDING_QC' | 'COMPLETED';
  startTime: string;
  finishTime: string;
  deviceType: string;
  remark: string;
  // PRINT
  layerThickness: string;
  laserPower: string;
  // WASH
  soakMode: string;
  // CURING
  curingMode: string;
  // ULTRASONIC
  cleanMode: string;
  heating: string;
  // PACK
  sealTemp: string;
}

const makeFlowState = (deviceType: string, status: FlowProcessState['status'] = 'PENDING'): FlowProcessState => ({
  deviceCode: '', status, startTime: '', finishTime: '', deviceType, remark: '',
  layerThickness: '', laserPower: '',
  soakMode: '', curingMode: '', cleanMode: '', heating: '', sealTemp: '',
});

const flowProcessState = reactive<Record<string, FlowProcessState>>({
  PRINT: makeFlowState('PRINTER', 'RUNNING'),
  WASH: makeFlowState('WASHER'),
  CURING: makeFlowState('CURING'),
  ULTRASONIC: makeFlowState('ULTRASONIC'),
  DRY: makeFlowState('DRY'),
  PACK: makeFlowState('PACK'),
});

const currentFlowProcessConfig = computed(() => flowProcessState[activeFlowStep.value]);

const isFlowStepDone = (step: string) => flowProcessState[step]?.status === 'COMPLETED';

const getFlowStepTitle = (step: string) => {
  const map: Record<string, string> = {
    PRINT: '3D打印成型', WASH: '酒精清洗（含打磨）',
    CURING: 'UV固化', ULTRASONIC: '超声清洗', DRY: '干燥', PACK: '包装'
  };
  return map[step] || step;
};

const getFlowStepStatusType = (step: string) => {
  const s = flowProcessState[step]?.status;
  const map: Record<string, any> = { PENDING: 'info', RUNNING: 'warning', PENDING_QC: 'warning', COMPLETED: 'success' };
  return map[s] || 'info';
};

const getFlowStepStatusText = (step: string) => {
  const s = flowProcessState[step]?.status;
  const map: Record<string, string> = { PENDING: '待执行', RUNNING: '执行中', PENDING_QC: '待质检', COMPLETED: '已完成' };
  return map[s] || '未知';
};

const qcQualifiedCount = computed(() =>
  flowCardForm.products.filter(p => p.qcResult === 'qualified').length);
const qcUnqualifiedCount = computed(() =>
  flowCardForm.products.filter(p => p.qcResult === 'unqualified').length);
const allQcHandled = computed(() =>
  flowCardForm.products.every(p => p.qcResult && (p.qcResult === 'qualified' || (p.handleType && p.qcReason))));

const getDeviceDisplayName = (deviceCode: string) => {
  if (!deviceCode) return '—';
  const device = MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === deviceCode);
  return device?.deviceName || deviceCode;
};

const getDeviceByCode = (deviceCode: string): DeviceItem | undefined => {
  if (!deviceCode) return undefined;
  return MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === deviceCode);
};

const getDeviceLayerThickness = (deviceCode: string) => {
  if (!deviceCode) return '—';
  const device = MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === deviceCode);
  return device?.capability?.layerThickness || device?.capability?.['layerThickness'] || '—';
};

const getDeviceLaserPower = (deviceCode: string) => {
  if (!deviceCode) return '—';
  const device = MOCK_DEVICE_LIST.find((d: DeviceItem) => d.deviceCode === deviceCode);
  const power = device?.capability?.laserPower || device?.capability?.['laserPower'] || '—';
  return power === '—' ? '—' : `${power}W`;
};

const handleFlowCard = (row: any) => {
  currentFlowCardRow.value = row;
  activeFlowStep.value = 'PRINT';

  // 初始化工序状态
  const stepDeviceTypes: Record<string, string> = {
    PRINT: 'PRINTER', WASH: 'WASHER', CURING: 'CURING',
    ULTRASONIC: 'ULTRASONIC', DRY: 'DRY', PACK: 'PACK',
  };
  Object.keys(stepDeviceTypes).forEach(step => {
    Object.assign(flowProcessState[step], makeFlowState(stepDeviceTypes[step]));
  });

  // 模拟已有数据
  flowCardForm.printStartTime = row.actualStartTime || '2026-05-13 08:30:00';
  flowCardForm.printEndTime = row.actualFinishTime || '';
  flowCardForm.materialBatchNo = row.materialBatchNo || '';
  flowCardForm.products = [
    { productCode: `P2605130001`, productName: '定制式3D打印模型', model: 'DZS-2026-A', stlFile: 'model_left.stl', qty: 1, layerThickness: '0.05', laserPower: '200', qcResult: '', handleType: '', qcReason: '' },
    { productCode: `P2605130002`, productName: '定制式3D打印模型', model: 'DZS-2026-A', stlFile: 'model_right.stl', qty: 1, layerThickness: '0.05', laserPower: '200', qcResult: '', handleType: '', qcReason: '' },
  ];

  // 待打印状态打开流转卡时推进为打印中
  if (row.status === 1) {
    const mockRow = MOCK_LIST.find(d => d.id === row.id);
    if (mockRow) { mockRow.status = 2; mockRow.currentProcessName = '3D打印'; }
    currentFlowCardRow.value = { ...row, status: 2, currentProcessName: '3D打印' };
    activeFlowStep.value = 'PRINT';
  } else if (row.status === 2) {
    const stepMap: Record<string, string> = { '3D打印': 'PRINT', '酒精初洗': 'WASH', 'UV固化': 'CURING', '超声清洗': 'ULTRASONIC', '干燥': 'DRY', '包装': 'PACK' };
    activeFlowStep.value = stepMap[row.currentProcessName] || 'PRINT';
  }

  flowCardDialogVisible.value = true;
};

const handleFlowCardClose = () => {
  currentFlowCardRow.value = null;
};

// ── 标签打印弹窗 ────────────────────────────────────────────────────

const printDialogVisible = ref(false);
const printTab = ref<'production' | 'product'>('production');
const currentPrintRow = ref<any>(null);
const printProductList = ref<any[]>([]);

const handlePrint = (row: any) => {
  currentPrintRow.value = row;
  printTab.value = 'production';
  // 构建产品列表
  const totalQty = row.totalQuantity || 1;
  const files = [
    { fileName: `${row.productName || '产品'}-左侧.stl`, qty: Math.ceil(totalQty / 2) },
    { fileName: `${row.productName || '产品'}-右侧.stl`, qty: Math.floor(totalQty / 2) || 1 },
  ];
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '').slice(2);
  let seq = 1;
  printProductList.value = files.map(f => ({
    productName: row.productName,
    productCode: `P${dateStr}${String(seq++).padStart(4, '0')}`,
    stlFile: f.fileName,
    qty: f.qty,
  }));
  printDialogVisible.value = true;
};

const handlePrintDialogClose = () => {
  currentPrintRow.value = null;
  printProductList.value = [];
  printTab.value = 'production';
};

// 生成生产编号条形码 SVG
const getProductionBarcode = () => {
  if (!currentPrintRow.value?.productionCode) return '';
  return generateBarcodeSVG(currentPrintRow.value.productionCode, { height: 50, unitWidth: 2, margin: 8 });
};

// 生成产品编号条形码 SVG
const getProductBarcode = (code: string) => {
  if (!code) return '';
  return generateBarcodeSVG(code, { height: 50, unitWidth: 2, margin: 8 });
};

// 打印单个生产编号标签（每个条码单独一页）
const handlePrintSingleProduction = () => {
  if (!currentPrintRow.value) return;
  const qty = currentPrintRow.value.totalQuantity;
  const el = document.getElementById('print-label-production');
  if (!el) return;
  const win = window.open('', '_blank');
  if (!win) { ElMessage.error('打印窗口被拦截，请允许弹出窗口'); return; }
  const styles = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; }
      .print-copies { display: flex; flex-direction: column; }
      .copy-card { padding: 10mm; page-break-after: always; border-bottom: 1px dashed #e2e8f0; }
      .plc-header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
      .plc-firm { font-size: 13px; font-weight: 700; color: #1e3a5f; }
      .plc-title { font-size: 11px; color: #64748b; background: #f1f5f9; padding: 2px 8px; border-radius: 10px; }
      .plc-divider { border-top: 2px solid #1e3a5f; margin: 8px 0; }
      .plc-info-grid { display: flex; flex-direction: column; gap: 4px; }
      .plc-row { display: flex; justify-content: space-between; font-size: 11px; line-height: 1.7; }
      .plc-row.highlight { background: #f0fdfa; padding: 2px 6px; border-radius: 4px; }
      .plc-row-label { color: #64748b; }
      .plc-row-value { color: #111827; font-weight: 600; }
      .plc-row-value.primary { color: #0d9488; font-size: 12px; }
      .plc-barcode-section { margin-top: 10px; text-align: center; border-top: 1px dashed #e2e8f0; padding-top: 8px; }
      .plc-barcode-label { font-size: 10px; color: #64748b; margin-bottom: 6px; }
      .plc-barcode-single { display: flex; justify-content: center; margin-bottom: 4px; }
      .plc-barcode-seq { font-size: 10px; color: #94a3b8; font-family: monospace; }
    </style>`;

  const now = new Date();
  let copiesHtml = '';
  for (let n = 1; n <= qty; n++) {
    const barcode = generateBarcodeSVG(currentPrintRow.value.productionCode, { height: 50, unitWidth: 2, margin: 8 });
    copiesHtml += `
    <div class="copy-card">
      <div class="plc-header-row">
        <div class="plc-firm">医工宝医疗科技</div>
        <div class="plc-title">生产标签（第${n}枚）</div>
      </div>
      <div class="plc-divider"></div>
      <div class="plc-info-grid">
        <div class="plc-row"><span class="plc-row-label">数据包编号</span><span class="plc-row-value">${currentPrintRow.value.packageCode}</span></div>
        <div class="plc-row"><span class="plc-row-label">订单编号</span><span class="plc-row-value">${currentPrintRow.value.orderCode}</span></div>
        <div class="plc-row highlight"><span class="plc-row-label">生产编号</span><span class="plc-row-value primary">${currentPrintRow.value.productionCode}</span></div>
        <div class="plc-row"><span class="plc-row-label">生产批号</span><span class="plc-row-value">${currentPrintRow.value.batchNo || '—'}</span></div>
        <div class="plc-row"><span class="plc-row-label">产品名称</span><span class="plc-row-value">${currentPrintRow.value.productName}</span></div>
        <div class="plc-row"><span class="plc-row-label">材质</span><span class="plc-row-value">${currentPrintRow.value.materialName}</span></div>
        <div class="plc-row"><span class="plc-row-label">患者姓名</span><span class="plc-row-value">${currentPrintRow.value.patientName}</span></div>
        <div class="plc-row"><span class="plc-row-label">医院</span><span class="plc-row-value">${currentPrintRow.value.hospitalName}</span></div>
        <div class="plc-row"><span class="plc-row-label">开始时间</span><span class="plc-row-value">${currentPrintRow.value.actualStartTime || '—'}</span></div>
        <div class="plc-row"><span class="plc-row-label">操作人员</span><span class="plc-row-value">${currentPrintRow.value.assignedOperatorName || '—'}</span></div>
        <div class="plc-row"><span class="plc-row-label">数量</span><span class="plc-row-value primary">${qty} 件（第${n}枚）</span></div>
      </div>
      <div class="plc-barcode-section">
        <div class="plc-barcode-label">生产编号条码</div>
        <div class="plc-barcode-single">${barcode}</div>
        <div class="plc-barcode-seq">${n} / ${qty}</div>
      </div>
    </div>`;
  }

  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>生产编号标签打印（${qty}枚）</title>${styles}</head><body><div class="print-copies">${copiesHtml}</div></body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); win.close(); }, 300);
};

// 打印单个产品标签
const handlePrintProductSingle = (prod: any) => {
  const idx = printProductList.value.indexOf(prod);
  const el = document.getElementById(`print-label-product-${idx}`);
  if (!el) return;
  printElement(el, `产品标签打印 - ${prod.productCode}`);
};

// 打印单个产品合格证
const handlePrintCertificate = (prod: any) => {
  const idx = printProductList.value.indexOf(prod);
  const el = document.getElementById(`print-certificate-${idx}`);
  if (!el) return;
  printElement(el, `质量合格证打印 - ${prod.productCode}`);
};

// 批量打印所有产品标签
const handlePrintAllProducts = () => {
  printProductList.value.forEach((prod, idx) => {
    const el = document.getElementById(`print-label-product-${idx}`);
    if (el) printElement(el, '');
  });
};

// 通用的打印函数
const printElement = (el: HTMLElement, title: string) => {
  const win = window.open('', '_blank');
  if (!win) {
    ElMessage.error('打印窗口被拦截，请允许弹出窗口');
    return;
  }
  const styles = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; padding: 10mm; }
      .print-label-card, .product-label-card, .certificate-card { border: 1px solid #d1d5db; padding: 16px; page-break-inside: avoid; max-width: 80mm; margin: 0 auto; }
      .plc-header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
      .plc-firm { font-size: 12px; font-weight: 700; color: #1e3a5f; }
      .plc-title { font-size: 10px; color: #64748b; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
      .plc-divider { border-top: 1px solid #e2e8f0; margin: 8px 0; }
      .plc-info-grid { display: flex; flex-direction: column; gap: 4px; }
      .plc-row { display: flex; justify-content: space-between; font-size: 10px; line-height: 1.6; padding: 2px 0; }
      .plc-row.highlight { background: #f0fdfa; padding: 2px 4px; border-radius: 3px; }
      .plc-row-label { color: #64748b; white-space: nowrap; }
      .plc-row-value { color: #111827; font-weight: 600; text-align: right; max-width: 60%; }
      .plc-row-value.primary { color: #0d9488; font-size: 11px; }
      .plc-barcode-section { margin-top: 10px; text-align: center; border-top: 1px dashed #e2e8f0; padding-top: 8px; }
      .plc-barcode-label { font-size: 9px; color: #64748b; margin-bottom: 4px; }
      .plc-barcode-img svg { width: 100% !important; height: auto !important; }
      .certificate-card { max-width: 100mm; }
      .cc-top-bar { height: 6px; background: linear-gradient(90deg, #1e3a5f, #0d9488); margin-bottom: 12px; border-radius: 2px; }
      .cc-header { text-align: center; margin-bottom: 8px; }
      .cc-firm { font-size: 14px; font-weight: 700; color: #1e3a5f; }
      .cc-title { font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 4px; }
      .cc-divider { border-top: 1px solid #e2e8f0; margin: 8px 0; }
      .cc-info-table { display: flex; flex-direction: column; gap: 4px; }
      .cc-row { display: flex; justify-content: space-between; font-size: 11px; line-height: 1.8; padding: 1px 0; border-bottom: 1px dotted #f1f5f9; }
      .cc-row-label { color: #64748b; min-width: 80px; }
      .cc-row-value { color: #111827; font-weight: 600; text-align: right; }
      .cc-qualified { color: #059669; font-weight: 700; }
      .cc-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
      .cc-cert-note { font-size: 9px; color: #64748b; display: flex; flex-direction: column; gap: 2px; }
      .cc-cert-barcode svg { width: 80px !important; height: auto !important; }
      @media print { body { padding: 0; } }
    </style>
  `;
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title || '打印'}</title>${styles}</head><body>${el.outerHTML}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
    win.close();
  }, 300);
};

const handleFlowStart = () => {
  const cfg = flowProcessState[activeFlowStep.value];
  cfg.status = 'RUNNING';
  cfg.startTime = new Date().toLocaleString('zh-CN');
  // PRINT 步骤：把层厚/激光器功率同步到每个产品行
  if (activeFlowStep.value === 'PRINT') {
    flowCardForm.products.forEach(p => {
      p.layerThickness = cfg.layerThickness;
      p.laserPower = cfg.laserPower;
    });
  }
};

const handleFlowComplete = () => {
  const cfg = flowProcessState[activeFlowStep.value];
  cfg.status = 'PENDING_QC';
  cfg.finishTime = new Date().toLocaleString('zh-CN');
};

const resetStepRuntime = (step: string) => {
  const cfg = flowProcessState[step];
  cfg.status = 'PENDING';
  cfg.startTime = '';
  cfg.finishTime = '';
};

const handleFlowQCSubmit = () => {
if (!allQcHandled.value) {
    ElMessage.warning('请为所有不合格产品选择处理方式');
    return;
  }
  const hasReprint = flowCardForm.products.some(p => p.handleType === 'reprint');
  const hasRedo = flowCardForm.products.some(p => p.handleType === 'redo');

  if (hasReprint) {
    const currentIdx = flowProcessSteps.findIndex(s => s.value === activeFlowStep.value);
    for (let i = 0; i <= currentIdx; i++) resetStepRuntime(flowProcessSteps[i].value);
    flowProcessState['PRINT'].remark = '返工';
    flowCardForm.products.forEach(p => {
      if (p.handleType === 'reprint') { p.isRework = true; p.qcResult = ''; p.qcReason = ''; p.handleType = ''; }
    });
    activeFlowStep.value = 'PRINT';
    ElMessage.warning('已返工到3D打印工序，请重新开始');
    return;
  }
  if (hasRedo) {
    resetStepRuntime(activeFlowStep.value);
    flowProcessState[activeFlowStep.value].remark = '重做';
    flowCardForm.products.forEach(p => { if (p.handleType === 'redo') { p.isRework = true; p.qcResult = ''; p.handleType = ''; } });
    ElMessage.warning('请重新执行当前工序');
    return;
  }
  const cfg = flowProcessState[activeFlowStep.value];
  cfg.status = 'COMPLETED';
  const idx = flowProcessSteps.findIndex(s => s.value === activeFlowStep.value);
  if (idx < flowProcessSteps.length - 1) {
    flowCardForm.products.forEach(p => { p.qcResult = ''; p.qcReason = ''; p.handleType = ''; p.isRework = false; });
    activeFlowStep.value = flowProcessSteps[idx + 1].value;
    ElMessage.success(`${flowProcessSteps[idx].label} 完成，已流转到下一工序`);
  } else {
    if (currentFlowCardRow.value) {
      const row = MOCK_LIST.find(d => d.id === currentFlowCardRow.value.id);
      if (row) { row.status = 5; row.actualFinishTime = new Date().toLocaleString('zh-CN'); }
    }
    ElMessageBox.confirm('所有工序已完成，工单将进入后处理阶段。', '流程完成', {
      confirmButtonText: '确认', cancelButtonText: '继续', type: 'success',
    }).then(() => { flowCardDialogVisible.value = false; loadData(); }).catch(() => {});
    return;
  }
  loadData();
};

// ── 模拟数据 ───────────────────────────────────────────────────────

const MOCK_LIST = [
  // ── 待生产（status=0）───────────────────────────────────────────────
  {
    id: 1, productionCode: '', orderCode: 'ORD-20260513-001', packageCode: 'PKG-20260513-001-01',
    isUrgent: true, patientName: '张伟', hospitalName: '上海市第一人民医院', hospitalDeptName: '口腔科',
    productName: '定制式3D打印种植导板', materialName: '光敏树脂', totalQuantity: 2,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-13 08:00:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  {
    id: 2, productionCode: '', orderCode: 'ORD-20260513-002', packageCode: 'PKG-20260513-002-01',
    isUrgent: false, patientName: '赵丽', hospitalName: '广州医科大学附属第一医院', hospitalDeptName: '口腔科',
    productName: '正畸托槽定位器', materialName: '光敏树脂', totalQuantity: 1,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-13 09:30:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  {
    id: 3, productionCode: '', orderCode: 'ORD-20260513-003', packageCode: 'PKG-20260513-003-01',
    isUrgent: true, patientName: '孙杰', hospitalName: '中山大学附属第一医院', hospitalDeptName: '骨科',
    productName: '骨折复位固定板', materialName: 'PLA', totalQuantity: 1,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-13 10:15:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  {
    id: 4, productionCode: '', orderCode: 'ORD-20260512-004', packageCode: 'PKG-20260512-004-01',
    isUrgent: false, patientName: '刘洋', hospitalName: '武汉大学口腔医院', hospitalDeptName: '口腔修复科',
    productName: '全口义齿蜡型', materialName: '光敏树脂', totalQuantity: 1,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-12 14:00:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  // ── 待打印（status=1，已分配设备）───────────────────────────────────────────────
  {
    id: 5, productionCode: 'SC-20260513-0001', orderCode: 'ORD-20260512-001', packageCode: 'PKG-20260512-001-02',
    isUrgent: true, patientName: '张伟', hospitalName: '上海市第一人民医院', hospitalDeptName: '口腔科',
    productName: '手术导板（右侧下颌）', materialName: '光敏树脂', totalQuantity: 1,
    status: 1, currentProcessSeq: 2, currentProcessName: '3D打印',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-13 08:30:00', actualFinishTime: '', batchNo: 'PC-20260513-001',
    createTime: '2026-05-12 08:30:00', materialBatchNo: 'MAT-2026-001',
    assignedOperatorName: '李师傅',
  },
  {
    id: 6, productionCode: 'SC-20260512-0002', orderCode: 'ORD-20260511-002', packageCode: 'PKG-20260511-002-01',
    isUrgent: false, patientName: '王芳', hospitalName: '复旦大学附属中山医院', hospitalDeptName: '骨科',
    productName: '骨科复位板（大腿）', materialName: 'PLA', totalQuantity: 2,
    status: 2, currentProcessSeq: 3, currentProcessName: '酒精初洗',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-12 09:00:00', actualFinishTime: '', batchNo: 'PC-20260512-002',
    createTime: '2026-05-11 10:00:00', materialBatchNo: 'MAT-2026-002',
    assignedOperatorName: '张师傅',
  },
  {
    id: 7, productionCode: 'SC-20260512-0003', orderCode: 'ORD-20260511-003', packageCode: 'PKG-20260511-003-01',
    isUrgent: false, patientName: '周婷', hospitalName: '四川大学华西医院', hospitalDeptName: '口腔科',
    productName: '牙列缺失修复体（上颌）', materialName: '光敏树脂', totalQuantity: 3,
    status: 2, currentProcessSeq: 4, currentProcessName: 'UV固化',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-12 10:00:00', actualFinishTime: '', batchNo: 'PC-20260512-003',
    createTime: '2026-05-11 15:00:00', materialBatchNo: 'MAT-2026-006',
    assignedOperatorName: '李师傅',
  },
  {
    id: 8, productionCode: 'SC-20260511-0004', orderCode: 'ORD-20260510-003', packageCode: 'PKG-20260510-003-01',
    isUrgent: true, patientName: '钱进', hospitalName: '浙江大学医学院附属第二医院', hospitalDeptName: '骨科',
    productName: '脊柱矫形模型', materialName: '光敏树脂', totalQuantity: 1,
    status: 2, currentProcessSeq: 5, currentProcessName: '超声清洗',
    assignedPrinterName: '固化3D打印机-02', assignedPrinterCode: 'PRINTER-002',
    actualStartTime: '2026-05-11 08:00:00', actualFinishTime: '', batchNo: 'PC-20260511-004',
    createTime: '2026-05-10 09:00:00', materialBatchNo: 'MAT-2026-007',
    assignedOperatorName: '王师傅',
  },
  {
    id: 9, productionCode: 'SC-20260513-0005', orderCode: 'ORD-20260513-005', packageCode: 'PKG-20260513-005-01',
    isUrgent: false, patientName: '吴霞', hospitalName: '天津医科大学总医院', hospitalDeptName: '口腔种植科',
    productName: '即刻负重临时义齿', materialName: '光敏树脂', totalQuantity: 1,
    status: 2, currentProcessSeq: 6, currentProcessName: '干燥',
    assignedPrinterName: '固化3D打印机-02', assignedPrinterCode: 'PRINTER-002',
    actualStartTime: '2026-05-13 11:00:00', actualFinishTime: '', batchNo: 'PC-20260513-005',
    createTime: '2026-05-13 07:30:00', materialBatchNo: 'MAT-2026-008',
    assignedOperatorName: '张师傅',
  },
  // ── 后处理（status=5）───────────────────────────────────────────────
  {
    id: 10, productionCode: 'SC-20260510-0001', orderCode: 'ORD-20260509-001', packageCode: 'PKG-20260509-001-01',
    isUrgent: false, patientName: '李明', hospitalName: '北京协和医院', hospitalDeptName: '口腔科',
    productName: '牙冠修复体（上颌右侧第一磨牙）', materialName: '光敏树脂', totalQuantity: 1,
    status: 5, currentProcessSeq: 7, currentProcessName: '后处理',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-10 08:00:00', actualFinishTime: '2026-05-10 16:30:00', batchNo: 'PC-20260510-001',
    createTime: '2026-05-09 14:00:00', materialBatchNo: 'MAT-2026-003',
    assignedOperatorName: '李师傅',
  },
  {
    id: 11, productionCode: 'SC-20260509-0001', orderCode: 'ORD-20260508-001', packageCode: 'PKG-20260508-001-01',
    isUrgent: false, patientName: '刘洋', hospitalName: '华中科技大学同济医院', hospitalDeptName: '口腔科',
    productName: '种植手术导板（下颌）', materialName: '光敏树脂', totalQuantity: 2,
    status: 5, currentProcessSeq: 7, currentProcessName: '后处理',
    assignedPrinterName: '固化3D打印机-02', assignedPrinterCode: 'PRINTER-002',
    actualStartTime: '2026-05-09 09:00:00', actualFinishTime: '2026-05-09 17:00:00', batchNo: 'PC-20260509-001',
    createTime: '2026-05-08 11:00:00', materialBatchNo: 'MAT-2026-004',
    assignedOperatorName: '张师傅',
  },
  {
    id: 12, productionCode: 'SC-20260508-0001', orderCode: 'ORD-20260507-001', packageCode: 'PKG-20260507-001-01',
    isUrgent: true, patientName: '陈刚', hospitalName: '南京鼓楼医院', hospitalDeptName: '骨科',
    productName: '膝关节置换导板', materialName: '光敏树脂', totalQuantity: 1,
    status: 5, currentProcessSeq: 7, currentProcessName: '后处理',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-08 08:30:00', actualFinishTime: '2026-05-08 15:00:00', batchNo: 'PC-20260508-001',
    createTime: '2026-05-07 16:00:00', materialBatchNo: 'MAT-2026-005',
    assignedOperatorName: '李师傅',
  },
  {
    id: 13, productionCode: 'SC-20260507-0002', orderCode: 'ORD-20260506-002', packageCode: 'PKG-20260506-002-01',
    isUrgent: false, patientName: '黄敏', hospitalName: '西安交通大学第一附属医院', hospitalDeptName: '口腔修复科',
    productName: '可摘局部义齿支架', materialName: '光敏树脂', totalQuantity: 1,
    status: 5, currentProcessSeq: 7, currentProcessName: '后处理',
    assignedPrinterName: '固化3D打印机-02', assignedPrinterCode: 'PRINTER-002',
    actualStartTime: '2026-05-07 09:30:00', actualFinishTime: '2026-05-07 16:30:00', batchNo: 'PC-20260507-002',
    createTime: '2026-05-06 13:00:00', materialBatchNo: 'MAT-2026-009',
    assignedOperatorName: '王师傅',
  },
  // ── 打印中（status=2）───────────────────────────────────────────────
  {
    id: 14, productionCode: 'SC-20260511-0001', orderCode: 'ORD-20260510-001', packageCode: 'PKG-20260510-001-01',
    isUrgent: true, patientName: '陈强', hospitalName: '浙江大学医学院附属第二医院', hospitalDeptName: '骨科',
    productName: '骨折固定板（左小腿）', materialName: '钛合金粉末', totalQuantity: 1,
    status: 2, currentProcessSeq: 3, currentProcessName: '酒精初洗',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-11 08:00:00', actualFinishTime: '', batchNo: 'PC-20260511-001',
    createTime: '2026-05-10 16:00:00', materialBatchNo: 'MAT-2026-010',
    assignedOperatorName: '王师傅',
  },
  {
    id: 15, productionCode: 'SC-20260512-0001', orderCode: 'ORD-20260511-001', packageCode: 'PKG-20260511-001-01',
    isUrgent: false, patientName: '杨雪', hospitalName: '青岛市市立医院', hospitalDeptName: '口腔科',
    productName: '正畸保持器模型', materialName: '光敏树脂', totalQuantity: 2,
    status: 2, currentProcessSeq: 4, currentProcessName: 'UV固化',
    assignedPrinterName: '固化3D打印机-02', assignedPrinterCode: 'PRINTER-002',
    actualStartTime: '2026-05-12 13:00:00', actualFinishTime: '', batchNo: 'PC-20260512-001',
    createTime: '2026-05-11 11:00:00', materialBatchNo: 'MAT-2026-011',
    assignedOperatorName: '张师傅',
  },
  // ── 更多待生产（补充）───────────────────────────────────────────────
  {
    id: 16, productionCode: '', orderCode: 'ORD-20260513-006', packageCode: 'PKG-20260513-006-01',
    isUrgent: false, patientName: '郑浩', hospitalName: '湖南省人民医院', hospitalDeptName: '骨科',
    productName: '踝关节骨折模型', materialName: 'PLA', totalQuantity: 1,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-13 11:00:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  {
    id: 17, productionCode: '', orderCode: 'ORD-20260513-007', packageCode: 'PKG-20260513-007-01',
    isUrgent: true, patientName: '林峰', hospitalName: '厦门大学附属第一医院', hospitalDeptName: '口腔种植科',
    productName: '穿颧种植导板', materialName: '光敏树脂', totalQuantity: 1,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-13 11:30:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  {
    id: 18, productionCode: '', orderCode: 'ORD-20260512-005', packageCode: 'PKG-20260512-005-01',
    isUrgent: false, patientName: '马丽', hospitalName: '郑州大学第一附属医院', hospitalDeptName: '口腔修复科',
    productName: '全瓷冠蜡型', materialName: '光敏树脂', totalQuantity: 3,
    status: 0, currentProcessSeq: 0, currentProcessName: '未开始',
    assignedPrinterName: '', assignedPrinterCode: '',
    actualStartTime: '', actualFinishTime: '', batchNo: '',
    createTime: '2026-05-12 15:30:00', materialBatchNo: '',
    assignedOperatorName: '',
  },
  {
    id: 19, productionCode: 'SC-20260510-0002', orderCode: 'ORD-20260509-002', packageCode: 'PKG-20260509-002-01',
    isUrgent: false, patientName: '韩梅梅', hospitalName: '山东大学齐鲁医院', hospitalDeptName: '口腔科',
    productName: '腭裂修复术前模型', materialName: '光敏树脂', totalQuantity: 1,
    status: 2, currentProcessSeq: 2, currentProcessName: '3D打印',
    assignedPrinterName: '固化3D打印机-01', assignedPrinterCode: 'PRINTER-001',
    actualStartTime: '2026-05-13 07:00:00', actualFinishTime: '', batchNo: 'PC-20260510-002',
    createTime: '2026-05-09 10:00:00', materialBatchNo: 'MAT-2026-012',
    assignedOperatorName: '李师傅',
  },
  {
    id: 20, productionCode: 'SC-20260509-0002', orderCode: 'ORD-20260508-002', packageCode: 'PKG-20260508-002-01',
    isUrgent: false, patientName: '邓超', hospitalName: '重庆医科大学附属第一医院', hospitalDeptName: '骨科',
    productName: '骨盆骨折复位模型', materialName: 'PLA', totalQuantity: 1,
    status: 5, currentProcessSeq: 7, currentProcessName: '后处理',
    assignedPrinterName: '固化3D打印机-02', assignedPrinterCode: 'PRINTER-002',
    actualStartTime: '2026-05-09 10:00:00', actualFinishTime: '2026-05-09 18:00:00', batchNo: 'PC-20260509-002',
    createTime: '2026-05-08 14:00:00', materialBatchNo: 'MAT-2026-013',
    assignedOperatorName: '王师傅',
  },
];

onMounted(() => loadData());
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── 通用样式变量 ────────────────────────────────────────────────────
.production-order {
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

// ── 筛选栏操作区 ───────────────────────────────────────────────
.filter-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.scan-input {
  width: 200px;

  .scan-icon {
    color: var(--text-muted);
    font-size: 14px;
  }
}

// ── 表头操作区 ───────────────────────────────────────────────
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

// ── el-dialog 全局覆盖（只在当前组件内生效）──────────────────────
.production-order.el-dialog,
.el-dialog {
  max-height: 600px !important;
  overflow: hidden !important;
  border-radius: var(--radius-lg, 16px) !important;
  display: flex;
  flex-direction: column;
  :deep(.el-dialog__header) {
    padding: 20px 24px 0 !important;
    margin-right: 0 !important;
    flex-shrink: 0;
  }
  :deep(.el-dialog__body) {
    padding: 20px 24px 24px !important;
    overflow-y: auto !important;
    flex: 1;
  }
  :deep(.el-dialog__footer) {
    padding: 16px 24px !important;
    border-top: 1px solid var(--border, #e2e8f0) !important;
    flex-shrink: 0;
  }
  :deep(.el-dialog__headerbtn) {
    top: 20px !important;
    right: 20px !important;
  }
}

// ── 预览抽屉 ────────────────────────────────────────────────────────
.preview-drawer {
  :deep(.el-drawer__header) { margin-bottom: 0; padding: 20px 24px 0; }
  :deep(.el-drawer__body) { padding: 0 24px 24px; }
}

.drawer-hero {
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--border);
}
.drawer-icon {
  width: 40px; height: 40px; border-radius: 10px;
  background: linear-gradient(135deg, #0d9488, #0f766e);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.drawer-title { font-size: 16px; font-weight: 700; color: var(--text); }
.drawer-sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; font-family: "DM Mono", monospace; }

.preview-meta {
  background: var(--bg);
  border-radius: var(--radius-sm);
  padding: 12px 16px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 16px;
}
.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.meta-label { color: var(--text-muted); font-weight: 500; white-space: nowrap; }
.meta-value { color: var(--text); font-weight: 600; font-family: "DM Mono", monospace; font-size: 12px; }

.preview-nav-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}
.nav-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  cursor: pointer;
  transition: all 0.2s;
  &:hover { border-color: var(--primary); background: var(--primary-pale); }
  &.is-active {
    border-color: var(--primary);
    background: var(--primary-pale);
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
    .nc-icon { background: var(--primary); }
  }
}
.nc-icon {
  width: 44px; height: 44px; border-radius: 10px;
  background: var(--secondary);
  display: flex; align-items: center; justify-content: center;
  color: #fff; flex-shrink: 0;
  transition: background 0.2s;
}
.nc-body { flex: 1; }
.nc-title { font-size: 14px; font-weight: 600; color: var(--text); margin-bottom: 2px; }
.nc-desc { font-size: 12px; color: var(--text-muted); }
.nc-arrow { color: var(--text-muted); }

.preview-content-area { min-height: 200px; }
.file-section { display: flex; flex-direction: column; gap: 8px; }
.empty-hint {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; padding: 32px; color: var(--text-muted);
  font-size: 13px;
}
.file-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transition: box-shadow 0.2s;
  &:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
}
.fc-icon-wrap {
  width: 36px; height: 36px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  &.instruction { background: #7c3aed; }
  &.drawing { background: #0369a1; }
  &.download { background: var(--primary); }
}
.fc-info { flex: 1; min-width: 0; }
.fc-name { display: block; font-size: 13px; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-meta { font-size: 11px; color: var(--text-muted); }
.fc-actions { display: flex; gap: 6px; flex-shrink: 0; }

// ── 设备配置弹窗 ────────────────────────────────────────────────────

.dialog-hero {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 0;
}
.dialog-icon {
  width: 44px; height: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.dialog-title { font-size: 16px; font-weight: 700; color: var(--text); }
.dialog-sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

.device-meta {
  background: var(--bg);
  border-radius: var(--radius-sm);
  padding: 12px 16px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 20px;
}
.dm-row { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.dm-label { color: var(--text-muted); white-space: nowrap; }
.dm-value { color: var(--text); font-weight: 600; font-family: "DM Mono", monospace; font-size: 12px; }

.process-device-list {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.pdl-header {
  display: grid;
  grid-template-columns: 1.2fr 1.8fr 0.8fr;
  background: #f9fafb;
  padding: 10px 16px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border);
}
.pdl-row {
  display: grid;
  grid-template-columns: 1.2fr 1.8fr 0.8fr;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  animation: fadeSlideUp 0.3s ease both;
  &:last-child { border-bottom: none; }
  &:hover { background: #fafcfd; }
}
.col-a { display: flex; align-items: center; gap: 10px; }
.proc-step {
  width: 24px; height: 24px; border-radius: 50%;
  background: var(--primary-pale);
  color: var(--primary);
  font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.proc-name { font-size: 13px; font-weight: 600; color: var(--text); display: block; }
.proc-type { font-size: 11px; color: var(--text-muted); }
.device-select { width: 100%; }
.proc-status {
  font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 20px; display: inline-block;
  &.proc-done { background: #d1fae5; color: #059669; }
  &.proc-pending { background: #fef3c7; color: #d97706; }
}

.device-opt { display: flex; justify-content: space-between; align-items: center; width: 100%; }
.opt-name { font-weight: 500; }
.opt-status {
  font-size: 11px; padding: 1px 6px; border-radius: 10px; font-weight: 600;
  &.s-1 { background: #d1fae5; color: #059669; }
  &.s-2 { background: #fef3c7; color: #d97706; }
  &.s-0 { background: #f1f5f9; color: #64748b; }
  &.s-3 { background: #ede9fe; color: #7c3aed; }
  &.s-4 { background: #fee2e2; color: #dc2626; }
}

// ── 开始生产弹窗 ────────────────────────────────────────────────────

.start-dialog-body {
  padding: 20px 24px 24px;
}

.start-meta {
  display: flex;
  gap: 16px;
  padding: 12px 16px;
  background: var(--bg);
  border-radius: var(--radius-sm);
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.sm-item { display: flex; flex-direction: column; gap: 2px; }
.sm-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.sm-value { font-size: 14px; font-weight: 600; color: var(--text); }
.mono { font-family: "DM Mono", monospace; }

.start-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  margin-bottom: 24px;
}
.ss-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 500;
  &.is-done {
    .ss-dot { background: #409eff; border-color: #409eff; color: #fff; }
    .ss-line { background: #409eff; }
    color: #409eff; font-weight: 700;
  }
  &.is-active {
    .ss-dot { background: #409eff; border-color: #409eff; color: #fff; }
    color: #409eff; font-weight: 700;
  }
}
.ss-dot {
  width: 28px; height: 28px; border-radius: 50%;
  border: 2px solid var(--border);
  background: #e2e8f0;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: var(--text-muted);
  transition: all 0.2s;
}
.ss-line { width: 60px; height: 2px; background: var(--border); margin-bottom: 22px; transition: background 0.2s; }

.start-step-content { min-height: 200px; }
.batch-input-row { display: flex; gap: 8px; }
.batch-input { flex: 1; }

.step-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.gen-result-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text);
  margin-bottom: 16px;
  strong { color: var(--primary); font-size: 18px; }
}

.product-code-list { display: flex; flex-direction: column; gap: 10px; }
.prod-code-item {
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg);
}
.pci-left { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.pci-file { font-size: 13px; font-weight: 600; color: var(--text); }
.pci-qty { font-size: 12px; color: var(--text-muted); background: #e2e8f0; padding: 1px 6px; border-radius: 10px; }
.pci-codes { display: flex; flex-wrap: wrap; gap: 6px; }
.code-badge {
  font-family: "DM Mono", monospace;
  font-size: 11px; font-weight: 700;
  padding: 3px 10px;
  background: var(--primary-pale);
  color: var(--primary);
  border: 1px solid #99f6e4;
  border-radius: 20px;
}

.confirm-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 16px;
  padding: 16px;
  background: var(--bg);
  border-radius: var(--radius-sm);
}
.cs-item { display: flex; flex-direction: column; gap: 2px; }
.cs-label { font-size: 11px; color: var(--text-muted); font-weight: 600; }
.cs-value { font-size: 14px; font-weight: 600; color: var(--text); }

// ── 流转卡弹窗 ────────────────────────────────────────────────────

.flow-card-body { 
  display: flex; flex-direction: column; gap: 20px;
  padding: 8px 8px;
 }

.fc-base-info {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 14px 16px;
  background: var(--bg);
  border-radius: var(--radius-sm);
}
.fbi-item { display: flex; flex-direction: column; gap: 2px; }
.fbi-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.fbi-value { font-size: 13px; font-weight: 600; color: var(--text); }

.fc-process-nav {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 0 4px;
}
.fp-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  cursor: pointer;
  position: relative;
  flex: 1;
  .fp-dot {
    width: 32px; height: 32px; border-radius: 50%;
    border: 2px solid var(--border);
    background: var(--surface);
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; color: var(--text-muted);
    transition: all 0.2s;
  }
  .fp-label { font-size: 11px; color: var(--text-muted); font-weight: 500; white-space: nowrap; }
  .fp-remark { font-size: 10px; color: #dc2626; font-weight: 700; background: #fee2e2; padding: 1px 5px; border-radius: 8px; white-space: nowrap; }
  &::after {
    content: '';
    position: absolute;
    top: 15px;
    right: -50%;
    width: calc(100% - 32px);
    height: 2px;
    background: var(--border);
    z-index: 0;
  }
  &:last-child::after { display: none; }
  &.is-active {
    .fp-dot { border-color: #409eff; background: #409eff; color: #fff; }
    .fp-label { color: #409eff; font-weight: 700; }
    &::after { background: #409eff; }
  }
  &.is-done {
    .fp-dot { border-color: #409eff; background: #409eff; color: #fff; }
    .fp-label { color: #409eff; }
    &::after { background: #409eff; }
  }
  &.is-pending {
    .fp-dot { background: #f1f5f9; }
  }
}

.fc-process-panel {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.fcp-header {
  padding: 12px 16px;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}
.fcp-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.fcp-row {
  padding: 16px;
  display: flex;
  gap: 10px;
  &.fcp-row-split { padding-top: 8px; }
}
.fcp-field { flex: 1; label { display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 6px; } }
.fcp-info-bar {
  display: flex; align-items: center; gap: 16px; padding: 0 16px;
}
.fcp-info-item {
  display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-muted);
}

.fcp-device-card {
  margin: 10px 16px 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,.04);
  .fdc-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background: linear-gradient(135deg, #fef3c7, #fde68a);
    border-bottom: 1px solid #fde68a;
  }
  .fdc-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: #92400e;
  }
  .fdc-body {
    padding: 12px 14px;
    background: #fffbeb;
  }
  .fdc-info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1.5fr;
    gap: 8px 16px;
    margin-bottom: 10px;
  }
  .fdc-info-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .fdc-info-label {
    font-size: 11px;
    color: #92400e;
    font-weight: 600;
    opacity: 0.7;
  }
  .fdc-info-value {
    font-size: 13px;
    color: #78350f;
    font-weight: 600;
  }
  .fdc-time { font-family: "DM Mono", monospace; font-size: 12px; }
  .fdc-params {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding-top: 8px;
    border-top: 1px dashed #fde68a;
  }
  .fdc-param-tag {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 999px;
    background: #fff;
    border: 1px solid #f59e0b;
    font-size: 12px;
    color: #92400e;
    font-weight: 500;
  }
}

.fcp-qc-section { padding: 16px; }
.fcp-qc-tip {
  display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text);
  margin-bottom: 12px;
}
.qc-product-list { margin-bottom: 12px; }
.qc-prod-header {
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 0.7fr 1.2fr 1.4fr 1.2fr;
  padding: 8px 12px;
  background: #f9fafb;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  font-size: 11px; font-weight: 700; color: var(--text-muted);
  text-transform: uppercase; letter-spacing: 0.3px;
  span { padding: 0 4px; }
}
.qc-prod-row {
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 0.7fr 1.2fr 1.4fr 1.2fr;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-top: none;
  font-size: 13px;
  align-items: center;
  &:last-child { border-radius: 0 0 var(--radius-sm) var(--radius-sm); }
  &:hover { background: var(--bg); }
  span { padding: 0 4px; }
}
.qc-code { font-family: "DM Mono", monospace; font-size: 12px; color: var(--primary); }
.qc-summary {
  display: flex; gap: 16px; font-size: 13px; color: var(--text);
  strong { font-size: 16px; margin-left: 4px; }
}

.fcp-done-info {
  display: flex; flex-direction: column; gap: 8px; padding: 16px;
}

.fc-product-section { border: 1px solid var(--border); border-radius: var(--radius-sm); overflow: hidden; }
.fps-header {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 16px; background: var(--bg);
  border-bottom: 1px solid var(--border);
  font-size: 13px; font-weight: 700; color: var(--text);
}
.fps-count { font-size: 12px; color: var(--text-muted); font-weight: 500; margin-left: 4px; }
.fc-product-table { :deep(.el-table__header th) { background: #f9fafb !important; } }

.code-text { font-family: "DM Mono", monospace; font-size: 12px; font-weight: 600; }
.file-name-text { font-family: "DM Mono", monospace; font-size: 11px; color: var(--text-muted); }

// ── 分页 ───────────────────────────────────────────────────────────
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0 0;
}

// ── 表格内元素 ───────────────────────────────────────────────────
.text-gray { color: #94a3b8; }
.code-text { font-family: "DM Mono", monospace; font-size: 12px; }
.production-code { color: var(--primary); font-weight: 600; }
.order-code { color: var(--secondary); font-weight: 600; }
.package-code { color: #7c3aed; font-weight: 600; }
.urgent-tag { font-size: 11px !important; padding: 0 4px !important; }

.product-cell { display: flex; align-items: center; gap: 6px; }
.product-name { font-weight: 600; font-size: 13px; color: var(--text); }
.product-qty { font-size: 11px; color: var(--text-muted); background: #f1f5f9; padding: 1px 6px; border-radius: 10px; }

.status-cell { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center; }
.printer-name { font-size: 12px; font-weight: 600; color: var(--secondary); }
.current-process {
  font-size: 11px; color: var(--text-muted);
  background: #f1f5f9; padding: 1px 6px; border-radius: 10px;
}

.action-trigger { display: flex; align-items: center; cursor: pointer; }

// ── 打印弹窗 ─────────────────────────────────────────────────────────
.print-dialog {
  .print-dialog-body {
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0;
    padding: 10px;
  }
}

.print-tabs {
  display: flex;
  gap: 8px;
  padding: 0 0 16px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}

.print-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: 1.5px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  &:hover { border-color: var(--primary); color: var(--primary); }
  &.is-active {
    border-color: var(--primary);
    background: var(--primary-pale);
    color: var(--primary);
    svg { color: var(--primary); }
  }
}

.print-section { 
  display: flex; flex-direction: column; gap: 16px;
  overflow: auto;
  height: 500px
 }

.print-section-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.psh-title { font-size: 14px; font-weight: 700; color: var(--text); }
.psh-hint { font-size: 12px; color: var(--text-muted); }

.pkg-info-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 14px 16px;
  background: var(--bg);
  border-radius: var(--radius-sm);
}
.pig-item { display: flex; flex-direction: column; gap: 2px; }
.pig-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
.pig-value { font-size: 13px; font-weight: 600; color: var(--text); }
.pig-value.primary { color: var(--primary); }

.print-preview-area { display: flex; flex-direction: column; gap: 12px; }
.ppa-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 2px;
}
.ppa-title { font-size: 13px; font-weight: 700; color: var(--text); }
.ppa-actions { display: flex; gap: 8px; }

// ── 打印标签卡片（预览用）───────────────────────────────────────────
.print-label-card,
.product-label-card {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 16px;
  background: #fff;
  max-width: 320px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.plc-header-row {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;
}
.plc-firm { font-size: 14px; font-weight: 800; color: #1e3a5f; letter-spacing: 0.5px; }
.plc-title {
  font-size: 11px; color: #64748b;
  background: #f1f5f9; padding: 3px 8px; border-radius: 20px; font-weight: 600;
}
.plc-divider { border-top: 2px solid #1e3a5f; margin: 8px 0 10px; }

.plc-info-grid { display: flex; flex-direction: column; gap: 5px; }
.plc-row {
  display: flex; justify-content: space-between; align-items: baseline;
  font-size: 12px; line-height: 1.6; padding: 2px 0;
  &.highlight { background: #f0fdfa; padding: 3px 6px; border-radius: 4px; margin: 2px -4px; }
}
.plc-row-label { color: #64748b; white-space: nowrap; min-width: 70px; }
.plc-row-value { color: #111827; font-weight: 600; text-align: right; }
.plc-row-value.primary { color: var(--primary); font-size: 13px; font-weight: 700; }

.plc-barcode-section {
  margin-top: 12px; text-align: center;
  border-top: 1px dashed #e2e8f0; padding-top: 10px;
}
.plc-barcode-label { font-size: 10px; color: #64748b; margin-bottom: 8px; font-weight: 600; }
.plc-barcode-imgs { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
.plc-barcode-item { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.plc-barcode-img { display: flex; justify-content: center; }
.plc-barcode-seq { font-size: 10px; color: #94a3b8; font-family: "DM Mono", monospace; }

// ── 产品打印列表 ────────────────────────────────────────────────────
.product-print-list { display: flex; flex-direction: column; gap: 20px; }
.product-print-item { border: 1px solid var(--border); border-radius: var(--radius-sm); overflow: hidden; }
.ppi-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}
.ppi-info { display: flex; flex-direction: column; gap: 3px; }
.ppi-name { font-size: 14px; font-weight: 700; color: var(--text); }
.ppi-meta { font-size: 11px; color: var(--text-muted); font-family: "DM Mono", monospace; }
.ppi-actions { display: flex; gap: 8px; flex-shrink: 0; }

.product-label-preview {
  display: flex;
  justify-content: space-around;
  gap: 16px;
  padding: 16px;
  overflow-x: auto;
  align-items: flex-start;
}

// ── 合格证卡片 ──────────────────────────────────────────────────────
.certificate-card {
  border: 1.5px solid #1e3a5f;
  border-radius: var(--radius-sm);
  background: #fff;
  max-width: 420px;
  min-width: 380px;
  overflow: hidden;
  flex-shrink: 0;
}

.cc-top-bar { height: 6px; background: linear-gradient(90deg, #1e3a5f, #0d9488); }
.cc-header { text-align: center; padding: 16px 20px 12px; }
.cc-firm { font-size: 16px; font-weight: 800; color: #1e3a5f; letter-spacing: 1px; }
.cc-title { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 6px; }
.cc-divider { border-top: 2px solid #1e3a5f; margin: 0 20px; }

.cc-info-table {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  padding: 12px 20px;
}
.cc-row {
  display: flex; justify-content: space-between; align-items: baseline;
  font-size: 12px; line-height: 2; padding: 2px 8px;
}
.cc-row-label { color: #64748b; font-size: 12px; white-space: nowrap; }
.cc-row-value { color: #111827; font-weight: 600; font-size: 12px; }
.cc-qualified { color: #059669; font-weight: 800; font-size: 14px; }

.cc-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 20px 16px;
  border-top: 1px solid #e2e8f0;
}
.cc-cert-note {
  font-size: 10px; color: #64748b;
  display: flex; flex-direction: column; gap: 3px;
}
.cc-cert-barcode { display: flex; justify-content: center; }

.mono { font-family: "DM Mono", monospace; }

// ── Dialog覆盖 ──────────────────────────────────────────────────────
.print-dialog {
  .el-dialog__body { padding: 0 24px 24px !important; }
}
</style>
