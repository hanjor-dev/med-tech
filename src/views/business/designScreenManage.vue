<template>
  <list-template
    page-class="design-screen-manage"
    hero-eyebrow="模块管理"
    hero-title="设计大屏管理"
    hero-desc="维护设计中心信息大屏的当月出错台账、底部轮播提醒、16:9 教学视频与预警运行参数。"
    :stats="heroStats"
    :hide-filter="activeTab === 'config'"
  >
    <!-- 原生胶囊 Tab 栏插槽（与我的工单一致） -->
    <template #filter-bottom>
      <div class="segment-tabs" role="tablist">
        <button
          v-for="tab in TAB_ITEMS"
          :key="tab.name"
          type="button"
          class="segment-tabs__btn"
          :class="{ 'is-active': activeTab === tab.name }"
          @click="handleTabChange(tab.name)"
        >
          {{ tab.label }}
        </button>
      </div>
    </template>

    <!-- 原生筛选工具栏插槽（按当前 Tab 动态切换） -->
    <template #filter-bar-custom>
      <!-- Tab 1: 出错台账筛选栏 -->
      <div v-if="activeTab === 'error'" class="filter-bar screen-filter-bar">
        <div class="filter-left">
          <el-date-picker
            v-model="errorQuery.occurMonth"
            type="month"
            value-format="YYYY-MM"
            placeholder="选择月份"
            clearable
            class="filter-month"
            @change="loadErrorRecords(true)"
          />
          <el-input
            v-model="errorQuery.designerName"
            placeholder="设计师姓名"
            clearable
            class="filter-short"
            @keyup.enter="loadErrorRecords(true)"
          />
          <el-select
            v-model="errorQuery.errorLevel"
            placeholder="错误等级"
            clearable
            class="filter-short"
            @change="loadErrorRecords(true)"
          >
            <el-option v-for="lvl in ERROR_LEVEL_OPTIONS" :key="lvl" :label="lvl" :value="lvl" />
          </el-select>
          <el-input
            v-model="errorQuery.keyword"
            placeholder="订单号 / 患者 / 项目 / 描述"
            clearable
            class="filter-search"
            @keyup.enter="loadErrorRecords(true)"
          />
          <el-button type="primary" plain @click="loadErrorRecords(true)">查询</el-button>
          <el-button @click="resetErrorQuery">重置</el-button>
        </div>
        <div class="filter-right">
          <el-button @click="handleDownloadTemplate">下载模板</el-button>
          <el-upload
            :show-file-list="false"
            accept=".xlsx,.xls"
            :before-upload="handleImportExcel"
          >
            <el-button :loading="importing">Excel 导入</el-button>
          </el-upload>
          <el-button :loading="exporting" @click="handleExportExcel">导出</el-button>
          <el-button
            v-if="selectedErrorIds.length > 0"
            type="danger"
            plain
            @click="handleBatchDeleteErrors"
          >
            删除已选 ({{ selectedErrorIds.length }})
          </el-button>
          <el-button type="primary" class="table-btn-primary" @click="openErrorDialog()">
            <el-icon><Plus /></el-icon>
            新增记录
          </el-button>
        </div>
      </div>

      <!-- Tab 2: 底部轮播筛选栏 -->
      <div v-else-if="activeTab === 'notice'" class="filter-bar screen-filter-bar">
        <div class="filter-left">
          <el-select
            v-model="noticeQuery.category"
            placeholder="信息分类"
            clearable
            class="filter-short"
            @change="loadNotices(true)"
          >
            <el-option
              v-for="item in NOTICE_CATEGORY_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <el-select
            v-model="noticeQuery.status"
            placeholder="上架状态"
            clearable
            class="filter-short"
            @change="loadNotices(true)"
          >
            <el-option label="已上架" :value="1" />
            <el-option label="已下架" :value="0" />
          </el-select>
          <el-input
            v-model="noticeQuery.keyword"
            placeholder="搜索标题或轮播内容…"
            clearable
            class="filter-search"
            @keyup.enter="loadNotices(true)"
          />
          <el-button type="primary" plain @click="loadNotices(true)">查询</el-button>
        </div>
        <div class="filter-right">
          <el-button type="primary" class="table-btn-primary" @click="openNoticeDialog()">
            <el-icon><Plus /></el-icon>
            新增轮播信息
          </el-button>
        </div>
      </div>

      <!-- Tab 3: 教学视频筛选栏 -->
      <div v-else-if="activeTab === 'video'" class="filter-bar screen-filter-bar">
        <div class="filter-left">
          <el-select
            v-model="videoQuery.status"
            placeholder="投放状态"
            clearable
            class="filter-short"
            @change="loadVideos(true)"
          >
            <el-option label="投放中" :value="1" />
            <el-option label="已停用" :value="0" />
          </el-select>
          <el-input
            v-model="videoQuery.keyword"
            placeholder="搜索视频标题或简介…"
            clearable
            class="filter-search"
            @keyup.enter="loadVideos(true)"
          />
          <el-button type="primary" plain @click="loadVideos(true)">查询</el-button>
        </div>
        <div class="filter-right">
          <el-button :loading="savingVideoSort" @click="handleSaveVideoSort">保存排序</el-button>
          <el-button type="primary" class="table-btn-primary" @click="openVideoDialog()">
            <el-icon><Plus /></el-icon>
            新增视频
          </el-button>
        </div>
      </div>
    </template>

    <!-- 主内容区 -->
    <div class="page-body-panel">
      <!-- ==================== Tab 1: 设计师出错信息台账 ==================== -->
      <el-card v-if="activeTab === 'error'" shadow="never" class="list-card">
        <div class="table-shell">
          <el-table
            v-loading="errorLoading"
            :data="errorRows"
            :header-cell-style="{ background: '#f9fafb', color: '#475569', fontWeight: 600 }"
            height="100%"
            stripe
            @selection-change="onErrorSelectionChange"
          >
            <el-table-column type="selection" width="44" fixed="left" />
            <el-table-column type="index" label="序号" width="58" fixed="left" align="center" />
            <el-table-column prop="occurTime" label="发生时间" width="160" />
            <el-table-column prop="designerName" label="姓名" width="90" />
            <el-table-column prop="projectName" label="项目" min-width="140" show-overflow-tooltip />
            <el-table-column prop="orderCode" label="订单号" width="155" show-overflow-tooltip>
              <template #default="{ row }">
                <code v-if="row.orderCode" class="code-pill">{{ row.orderCode }}</code>
                <span v-else class="muted-dash">—</span>
              </template>
            </el-table-column>
            <el-table-column prop="patientName" label="患者" width="90" show-overflow-tooltip />
            <el-table-column prop="errorType" label="错误类型" width="110" show-overflow-tooltip />
            <el-table-column prop="errorDesc" label="犯错情况描述" min-width="210" show-overflow-tooltip />
            <el-table-column label="错误等级" width="92" align="center">
              <template #default="{ row }">
                <el-tag :type="errorLevelTagType(row.errorLevel)" size="small" effect="light">
                  {{ row.errorLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="扣分" width="80" align="center">
              <template #default="{ row }">
                <span class="deduct-text">-{{ row.deductPoints ?? 0 }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="handleMethod" label="处理方式" min-width="140" show-overflow-tooltip />
            <el-table-column prop="recorderName" label="记录人" width="90" />
            <el-table-column prop="impactAssessment" label="影响评估" min-width="160" show-overflow-tooltip />
            <el-table-column label="大屏显示" width="88" align="center">
              <template #default="{ row }">
                <el-tag :type="row.visibleOnScreen === 1 ? 'success' : 'info'" size="small">
                  {{ row.visibleOnScreen === 1 ? '显示' : '隐藏' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click="openErrorDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteError(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="pager-bar">
          <el-pagination
            v-model:current-page="errorQuery.current"
            v-model:page-size="errorQuery.size"
            layout="total, sizes, prev, pager, next"
            :total="errorTotal"
            @change="loadErrorRecords(false)"
          />
        </div>
      </el-card>

      <!-- ==================== Tab 2: 底部轮播信息 ==================== -->
      <el-card v-else-if="activeTab === 'notice'" shadow="never" class="list-card">
        <div class="table-shell">
          <el-table
            v-loading="noticeLoading"
            :data="noticeRows"
            :header-cell-style="{ background: '#f9fafb', color: '#475569', fontWeight: 600 }"
            height="100%"
            stripe
          >
            <el-table-column label="分类" width="115" align="center">
              <template #default="{ row }">
                <el-tag size="small" effect="light">{{ row.categoryName || row.category }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="置顶" width="76" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.isTop === 1" type="danger" size="small">置顶</el-tag>
                <span v-else class="muted-dash">—</span>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
            <el-table-column prop="content" label="轮播内容" min-width="280" show-overflow-tooltip />
            <el-table-column label="生效时间" width="295">
              <template #default="{ row }">
                <span class="time-range-text">{{ row.startTime || '立即生效' }} ~ {{ row.endTime || '长期有效' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="排序" width="72" align="center" />
            <el-table-column label="上架状态" width="96" align="center">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.status === 1"
                  @change="(val: string | number | boolean) => handleToggleNoticeStatus(row, Boolean(val))"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click="openNoticeDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteNotice(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="pager-bar">
          <el-pagination
            v-model:current-page="noticeQuery.current"
            v-model:page-size="noticeQuery.size"
            layout="total, sizes, prev, pager, next"
            :total="noticeTotal"
            @change="loadNotices(false)"
          />
        </div>
      </el-card>

      <!-- ==================== Tab 3: 教学视频投放 ==================== -->
      <el-card v-else-if="activeTab === 'video'" shadow="never" class="list-card">
        <div class="table-shell">
          <el-table
            v-loading="videoLoading"
            :data="videoRows"
            :header-cell-style="{ background: '#f9fafb', color: '#475569', fontWeight: 600 }"
            height="100%"
            stripe
          >
            <el-table-column label="播放顺序" width="125" align="center">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.sortOrder"
                  :min="0"
                  :max="9999"
                  size="small"
                  controls-position="right"
                  style="width: 92px"
                />
              </template>
            </el-table-column>
            <el-table-column prop="title" label="视频标题" min-width="200" show-overflow-tooltip />
            <el-table-column label="来源" width="110" align="center">
              <template #default="{ row }">
                <el-tag :type="row.sourceType === 1 ? 'primary' : 'info'" size="small" effect="light">
                  {{ row.sourceType === 1 ? '平台上传' : '外部链接' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="videoUrl" label="播放地址" min-width="260" show-overflow-tooltip />
            <el-table-column label="时长(秒)" width="96" align="center">
              <template #default="{ row }">{{ row.durationSeconds ?? '—' }}</template>
            </el-table-column>
            <el-table-column label="投放状态" width="96" align="center">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.status === 1"
                  @change="(val: string | number | boolean) => handleToggleVideoStatus(row, Boolean(val))"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="165" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="success" @click="openVideoPreview(row)">预览</el-button>
                <el-button link type="primary" @click="openVideoDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteVideo(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="pager-bar">
          <el-pagination
            v-model:current-page="videoQuery.current"
            v-model:page-size="videoQuery.size"
            layout="total, sizes, prev, pager, next"
            :total="videoTotal"
            @change="loadVideos(false)"
          />
        </div>
      </el-card>

      <!-- ==================== Tab 4: 大屏运行参数 ==================== -->
      <el-card v-else shadow="never" class="list-card config-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">大屏运行参数配置</span>
            <span class="card-subtitle">参数实时持久化到 sys_config，修改后立即对大屏生效，无需重启服务</span>
          </div>
        </template>
        <div v-loading="configLoading" class="config-body">
          <div class="config-grid">
            <div class="config-item-card">
              <div class="config-item-title">延期预警耗时比例</div>
              <div class="config-item-desc">设计中订单（status = 2020）按自然小时计算，达到项目预计设计耗时该比例即触发延期预警。</div>
              <div class="config-item-control">
                <el-input-number v-model="configForm.overdueWarnRatio" :min="0.1" :max="5" :step="0.1" :precision="2" />
                <span class="config-unit">倍（默认 0.8 = 80%）</span>
              </div>
            </div>

            <div class="config-item-card">
              <div class="config-item-title">未配耗时兜底时长</div>
              <div class="config-item-desc">当订单关联重建项目未填写预计耗时时的兜底阈值；填 0 表示不参与耗时预警。</div>
              <div class="config-item-control">
                <el-input-number v-model="configForm.defaultEstimatedHours" :min="0" :max="720" :step="1" :precision="1" />
                <span class="config-unit">小时（默认 24h）</span>
              </div>
            </div>

            <div class="config-item-card">
              <div class="config-item-title">设计师在线判定时长</div>
              <div class="config-item-desc">Redis 活跃心跳有效期，设计师在此时间窗口内有心跳上报即判定为在线。</div>
              <div class="config-item-control">
                <el-input-number v-model="configForm.onlineTtlSeconds" :min="60" :max="86400" :step="60" />
                <span class="config-unit">秒（默认 600s = 10 分钟）</span>
              </div>
            </div>

            <div class="config-item-card">
              <div class="config-item-title">大屏实时刷新间隔</div>
              <div class="config-item-desc">大屏展示端轮询 /overview 实时指标接口的建议周期。</div>
              <div class="config-item-control">
                <el-input-number v-model="configForm.refreshIntervalSeconds" :min="5" :max="3600" :step="5" />
                <span class="config-unit">秒（推荐 30s）</span>
              </div>
            </div>
          </div>

          <div class="config-actions">
            <el-button @click="loadConfig">重置为已保存</el-button>
            <el-button type="primary" :loading="configSaving" @click="handleSaveConfig">保存配置</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </list-template>

  <!-- ==================== 弹窗 1: 新增/编辑出错记录 ==================== -->
  <el-dialog
    v-model="errorDialogVisible"
    append-to-body
    class="screen-editor-dialog"
    :title="errorForm.id ? '编辑出错记录' : '新增出错记录'"
    width="760px"
    top="6vh"
    destroy-on-close
  >
      <el-form ref="errorFormRef" :model="errorForm" :rules="errorRules" label-position="top" class="screen-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="订单号（支持自动带出关联信息）">
              <el-input v-model="errorForm.orderCode" placeholder="输入订单号后点击自动带出">
                <template #append>
                  <el-button :loading="autofilling" @click="handleAutofillOrder">自动带出</el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发生时间" prop="occurTime">
              <el-date-picker
                v-model="errorForm.occurTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="选择发生时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="设计师姓名" prop="designerName">
              <el-input v-model="errorForm.designerName" placeholder="请输入设计师姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="患者姓名">
              <el-input v-model="errorForm.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="记录人">
              <el-input v-model="errorForm.recorderName" placeholder="留空默认当前登录人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目名称">
              <el-input v-model="errorForm.projectName" placeholder="请输入重建项目名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="错误类型" prop="errorType">
              <el-input v-model="errorForm.errorType" placeholder="如：模型偏移、尺寸偏差、参数错误" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="错误等级" prop="errorLevel">
              <el-select v-model="errorForm.errorLevel" allow-create filterable style="width: 100%">
                <el-option v-for="lvl in ERROR_LEVEL_OPTIONS" :key="lvl" :label="lvl" :value="lvl" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="扣分（正数，大屏自动加负号）">
              <el-input-number v-model="errorForm.deductPoints" :min="0" :max="100" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="大屏显示">
              <el-switch v-model="errorForm.visibleOnScreen" :active-value="1" :inactive-value="0" active-text="显示" inactive-text="隐藏" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="犯错情况描述" prop="errorDesc">
          <el-input v-model="errorForm.errorDesc" type="textarea" :rows="3" maxlength="1000" show-word-limit placeholder="请详细描述犯错情况" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="处理方式">
              <el-input v-model="errorForm.handleMethod" placeholder="如：返工重做、参数修正" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="影响评估">
              <el-input v-model="errorForm.impactAssessment" placeholder="如：已重做未影响交付、客户延迟1天等" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="errorDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="errorSubmitting" @click="submitErrorForm">保存</el-button>
      </template>
    </el-dialog>

    <!-- ==================== 弹窗 2: 新增/编辑底部轮播 ==================== -->
    <el-dialog
      v-model="noticeDialogVisible"
      append-to-body
      class="screen-editor-dialog"
      :title="noticeForm.id ? '编辑轮播信息' : '新增轮播信息'"
      width="640px"
      top="8vh"
      destroy-on-close
    >
      <el-form ref="noticeFormRef" :model="noticeForm" :rules="noticeRules" label-position="top" class="screen-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="信息分类" prop="category">
              <el-select v-model="noticeForm.category" style="width: 100%">
                <el-option
                  v-for="item in NOTICE_CATEGORY_OPTIONS"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="排序（升序）">
              <el-input-number v-model="noticeForm.sortOrder" :min="0" :max="999" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="置顶显示">
              <el-switch v-model="noticeForm.isTop" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="标题" prop="title">
          <el-input v-model="noticeForm.title" maxlength="200" show-word-limit placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="轮播正文内容" prop="content">
          <el-input v-model="noticeForm.content" type="textarea" :rows="4" maxlength="1000" show-word-limit placeholder="请输入大屏底部轮播展示正文" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="10">
            <el-form-item label="生效开始时间">
              <el-date-picker
                v-model="noticeForm.startTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="留空立即生效"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="生效结束时间">
              <el-date-picker
                v-model="noticeForm.endTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="留空长期有效"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="立即上架">
              <el-switch v-model="noticeForm.status" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="noticeDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="noticeSubmitting" @click="submitNoticeForm">保存</el-button>
      </template>
    </el-dialog>

    <!-- ==================== 弹窗 3: 新增/编辑教学视频 ==================== -->
    <el-dialog
      v-model="videoDialogVisible"
      append-to-body
      class="screen-editor-dialog"
      :title="videoForm.id ? '编辑教学视频' : '新增教学视频'"
      width="640px"
      top="8vh"
      destroy-on-close
    >
      <el-form ref="videoFormRef" :model="videoForm" :rules="videoRules" label-position="top" class="screen-dialog-form">
        <el-form-item label="视频标题" prop="title">
          <el-input v-model="videoForm.title" maxlength="200" placeholder="请输入视频标题" />
        </el-form-item>
        <el-form-item label="视频来源">
          <el-radio-group v-model="videoForm.sourceType">
            <el-radio-button :value="1">平台上传（MP4 / WebM）</el-radio-button>
            <el-radio-button :value="2">外部视频链接</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="videoForm.sourceType === 1" label="上传本地视频">
          <div class="upload-inline">
            <el-upload
              :show-file-list="false"
              accept=".mp4,.webm,video/mp4,video/webm"
              :before-upload="handleUploadVideo"
            >
              <el-button type="primary" plain :loading="videoUploading">选择视频文件上传</el-button>
            </el-upload>
            <span v-if="videoForm.fileId" class="upload-tip">已上传文件 ID：{{ videoForm.fileId }}</span>
          </div>
        </el-form-item>
        <el-form-item label="永久播放地址" prop="videoUrl">
          <el-input v-model="videoForm.videoUrl" placeholder="上传后自动回填，或直接输入永久视频 URL" />
        </el-form-item>
        <el-form-item label="封面图 URL（可选）">
          <el-input v-model="videoForm.coverUrl" placeholder="可选，视频封面地址" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="时长（秒）">
              <el-input-number v-model="videoForm.durationSeconds" :min="0" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="播放顺序（升序）">
              <el-input-number v-model="videoForm.sortOrder" :min="0" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="立即投放">
              <el-switch v-model="videoForm.status" :active-value="1" :inactive-value="0" active-text="投放" inactive-text="停用" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="视频简介">
          <el-input v-model="videoForm.description" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="videoDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="videoSubmitting" @click="submitVideoForm">保存</el-button>
      </template>
    </el-dialog>

    <!-- ==================== 弹窗 4: 视频预览 ==================== -->
    <el-dialog v-model="previewVisible" append-to-body class="screen-editor-dialog" :title="previewTitle" width="760px" destroy-on-close>
      <div class="video-preview-box">
        <video v-if="previewUrl" :src="previewUrl" controls autoplay muted playsinline class="preview-player" />
      </div>
    </el-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Bell, Plus, Setting, VideoCamera, Warning } from '@element-plus/icons-vue'
import listTemplate from '@/components/listTemplate.vue'
import {
  autofillErrorRecordByOrderCode,
  createErrorRecord,
  createNotice,
  createVideo,
  deleteErrorRecords,
  deleteNotices,
  deleteVideos,
  downloadErrorRecordTemplate,
  exportErrorRecordsExcel,
  getDesignScreenConfig,
  importErrorRecordsExcel,
  pageErrorRecords,
  pageNotices,
  pageVideos,
  updateDesignScreenConfig,
  updateErrorRecord,
  updateNotice,
  updateNoticeStatus,
  updateVideo,
  updateVideoSort,
  updateVideoStatus,
  uploadScreenVideoFile,
  type DesignScreenConfigVO,
  type ErrorRecordAdminVO,
  type ErrorRecordPageQuery,
  type ErrorRecordSaveDTO,
  type NoticeAdminVO,
  type NoticePageQuery,
  type NoticeSaveDTO,
  type VideoAdminVO,
  type VideoPageQuery,
  type VideoSaveDTO,
} from '@/api/designScreen'

type TabName = 'error' | 'notice' | 'video' | 'config'

const TAB_ITEMS: Array<{ name: TabName; label: string; icon: any }> = [
  { name: 'error', label: '出错台账', icon: Warning },
  { name: 'notice', label: '底部轮播', icon: Bell },
  { name: 'video', label: '教学视频', icon: VideoCamera },
  { name: 'config', label: '运行参数', icon: Setting },
]

const ERROR_LEVEL_OPTIONS = ['轻微', '一般', '严重', '重大']
const NOTICE_CATEGORY_OPTIONS = [
  { value: 'NOTICE', label: '部门通知' },
  { value: 'TRAINING', label: '培训安排' },
  { value: 'REGULATION', label: '行业新规' },
  { value: 'KNOWLEDGE', label: '设计小知识' },
  { value: 'OTHER', label: '其他提醒' },
]

const activeTab = ref<TabName>('error')

const heroStats = computed(() => [
  { label: '当前出错记录', value: errorTotal.value, icon: Warning },
  { label: '轮播信息数', value: noticeTotal.value, icon: Bell },
  { label: '教学视频数', value: videoTotal.value, icon: VideoCamera },
  { label: '预警耗时线', value: `${Math.round((configForm.overdueWarnRatio || 0.8) * 100)}%`, icon: Setting },
])

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ==================== Tab 1: 出错信息台账 ====================

const errorLoading = ref(false)
const errorRows = ref<ErrorRecordAdminVO[]>([])
const errorTotal = ref(0)
const selectedErrorIds = ref<number[]>([])
const importing = ref(false)
const exporting = ref(false)

const errorQuery = reactive<ErrorRecordPageQuery>({
  current: 1,
  size: 20,
  occurMonth: dayjs().format('YYYY-MM'),
  designerName: '',
  errorLevel: '',
  keyword: '',
})

async function loadErrorRecords(resetPage = false) {
  if (resetPage) errorQuery.current = 1
  errorLoading.value = true
  try {
    const res = await pageErrorRecords(errorQuery)
    errorRows.value = res?.records ?? []
    errorTotal.value = res?.total ?? 0
  } finally {
    errorLoading.value = false
  }
}

function resetErrorQuery() {
  errorQuery.occurMonth = dayjs().format('YYYY-MM')
  errorQuery.designerName = ''
  errorQuery.errorLevel = ''
  errorQuery.keyword = ''
  loadErrorRecords(true)
}

function onErrorSelectionChange(rows: ErrorRecordAdminVO[]) {
  selectedErrorIds.value = rows.map((r) => r.id)
}

function errorLevelTagType(level: string): 'info' | 'warning' | 'danger' {
  if (level === '严重' || level === '重大') return 'danger'
  if (level === '一般') return 'warning'
  return 'info'
}

const errorDialogVisible = ref(false)
const errorSubmitting = ref(false)
const autofilling = ref(false)
const errorFormRef = ref<FormInstance>()

const createEmptyErrorForm = (): ErrorRecordSaveDTO => ({
  id: null,
  occurTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  designerId: null,
  designerName: '',
  orderId: null,
  orderCode: '',
  projectId: null,
  projectName: '',
  patientName: '',
  errorType: '',
  errorDesc: '',
  errorLevel: '一般',
  deductPoints: 0,
  handleMethod: '',
  recorderId: null,
  recorderName: '',
  impactAssessment: '',
  sortOrder: 0,
  visibleOnScreen: 1,
})

const errorForm = reactive<ErrorRecordSaveDTO>(createEmptyErrorForm())
const errorRules: FormRules = {
  occurTime: [{ required: true, message: '请选择发生时间', trigger: 'change' }],
  designerName: [{ required: true, message: '请输入设计师姓名', trigger: 'blur' }],
  errorType: [{ required: true, message: '请输入错误类型', trigger: 'blur' }],
  errorLevel: [{ required: true, message: '请选择错误等级', trigger: 'change' }],
  errorDesc: [{ required: true, message: '请输入犯错情况描述', trigger: 'blur' }],
}

function openErrorDialog(row?: ErrorRecordAdminVO) {
  Object.assign(errorForm, createEmptyErrorForm(), row ? { ...row } : {})
  errorDialogVisible.value = true
}

async function handleAutofillOrder() {
  if (!errorForm.orderCode?.trim()) {
    ElMessage.warning('请先输入订单号')
    return
  }
  autofilling.value = true
  try {
    const info = await autofillErrorRecordByOrderCode(errorForm.orderCode.trim())
    errorForm.orderId = info.orderId
    errorForm.orderCode = info.orderCode
    if (info.patientName) errorForm.patientName = info.patientName
    if (info.designerId) errorForm.designerId = info.designerId
    if (info.designerName) errorForm.designerName = info.designerName
    if (info.projectName) errorForm.projectName = info.projectName
    ElMessage.success('已自动带出订单关联信息')
  } finally {
    autofilling.value = false
  }
}

async function submitErrorForm() {
  await errorFormRef.value?.validate()
  errorSubmitting.value = true
  try {
    if (errorForm.id) {
      await updateErrorRecord(errorForm)
      ElMessage.success('更新成功')
    } else {
      await createErrorRecord(errorForm)
      ElMessage.success('新增成功')
    }
    errorDialogVisible.value = false
    loadErrorRecords(false)
  } finally {
    errorSubmitting.value = false
  }
}

async function handleDeleteError(row: ErrorRecordAdminVO) {
  await ElMessageBox.confirm(`确认删除「${row.designerName} - ${row.errorType}」这条记录？`, '删除确认', { type: 'warning' })
  await deleteErrorRecords([row.id])
  ElMessage.success('已删除')
  loadErrorRecords(false)
}

async function handleBatchDeleteErrors() {
  await ElMessageBox.confirm(`确认删除选中的 ${selectedErrorIds.value.length} 条记录？`, '批量删除确认', { type: 'warning' })
  await deleteErrorRecords(selectedErrorIds.value)
  ElMessage.success('批量删除成功')
  loadErrorRecords(false)
}

async function handleDownloadTemplate() {
  const blob = await downloadErrorRecordTemplate()
  triggerBlobDownload(blob, '设计师出错信息导入模板.xlsx')
}

async function handleImportExcel(rawFile: File) {
  importing.value = true
  try {
    const res = await importErrorRecordsExcel(rawFile)
    if (res.failCount > 0) {
      ElMessageBox.alert(
        `共 ${res.totalRows} 行，成功 ${res.successCount} 行，失败 ${res.failCount} 行：\n${res.errors.slice(0, 10).join('\n')}`,
        '导入完成（部分失败）',
        { type: 'warning' }
      )
    } else {
      ElMessage.success(`成功导入 ${res.successCount} 条记录`)
    }
    loadErrorRecords(true)
  } catch (err: any) {
    ElMessage.error(err?.message || '导入失败')
  } finally {
    importing.value = false
  }
  return false
}

async function handleExportExcel() {
  exporting.value = true
  try {
    const blob = await exportErrorRecordsExcel(errorQuery)
    triggerBlobDownload(blob, `设计师出错信息_${errorQuery.occurMonth || '全部'}.xlsx`)
  } finally {
    exporting.value = false
  }
}

// ==================== Tab 2: 底部轮播信息 ====================

const noticeLoading = ref(false)
const noticeRows = ref<NoticeAdminVO[]>([])
const noticeTotal = ref(0)
const noticeQuery = reactive<NoticePageQuery>({
  current: 1,
  size: 20,
  category: '',
  status: null,
  keyword: '',
})

async function loadNotices(resetPage = false) {
  if (resetPage) noticeQuery.current = 1
  noticeLoading.value = true
  try {
    const res = await pageNotices(noticeQuery)
    noticeRows.value = res?.records ?? []
    noticeTotal.value = res?.total ?? 0
  } finally {
    noticeLoading.value = false
  }
}

const noticeDialogVisible = ref(false)
const noticeSubmitting = ref(false)
const noticeFormRef = ref<FormInstance>()

const createEmptyNoticeForm = (): NoticeSaveDTO => ({
  id: null,
  category: 'NOTICE',
  title: '',
  content: '',
  isTop: 0,
  sortOrder: 0,
  startTime: null,
  endTime: null,
  status: 1,
})

const noticeForm = reactive<NoticeSaveDTO>(createEmptyNoticeForm())
const noticeRules: FormRules = {
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入轮播内容', trigger: 'blur' }],
}

function openNoticeDialog(row?: NoticeAdminVO) {
  Object.assign(noticeForm, createEmptyNoticeForm(), row ? { ...row } : {})
  noticeDialogVisible.value = true
}

async function submitNoticeForm() {
  await noticeFormRef.value?.validate()
  noticeSubmitting.value = true
  try {
    if (noticeForm.id) {
      await updateNotice(noticeForm)
      ElMessage.success('更新成功')
    } else {
      await createNotice(noticeForm)
      ElMessage.success('新增成功')
    }
    noticeDialogVisible.value = false
    loadNotices(false)
  } finally {
    noticeSubmitting.value = false
  }
}

async function handleToggleNoticeStatus(row: NoticeAdminVO, enabled: boolean) {
  const nextStatus = enabled ? 1 : 0
  await updateNoticeStatus(row.id, nextStatus)
  row.status = nextStatus
  ElMessage.success(enabled ? '已上架' : '已下架')
}

async function handleDeleteNotice(row: NoticeAdminVO) {
  await ElMessageBox.confirm(`确认删除轮播信息「${row.title}」？`, '删除确认', { type: 'warning' })
  await deleteNotices([row.id])
  ElMessage.success('已删除')
  loadNotices(false)
}

// ==================== Tab 3: 教学视频投放 ====================

const videoLoading = ref(false)
const videoRows = ref<VideoAdminVO[]>([])
const videoTotal = ref(0)
const savingVideoSort = ref(false)
const videoQuery = reactive<VideoPageQuery>({
  current: 1,
  size: 20,
  status: null,
  keyword: '',
})

async function loadVideos(resetPage = false) {
  if (resetPage) videoQuery.current = 1
  videoLoading.value = true
  try {
    const res = await pageVideos(videoQuery)
    videoRows.value = res?.records ?? []
    videoTotal.value = res?.total ?? 0
  } finally {
    videoLoading.value = false
  }
}

const videoDialogVisible = ref(false)
const videoSubmitting = ref(false)
const videoUploading = ref(false)
const videoFormRef = ref<FormInstance>()

const createEmptyVideoForm = (): VideoSaveDTO => ({
  id: null,
  title: '',
  description: '',
  sourceType: 1,
  fileId: null,
  videoUrl: '',
  coverUrl: '',
  durationSeconds: null,
  sortOrder: 0,
  status: 1,
})

const videoForm = reactive<VideoSaveDTO>(createEmptyVideoForm())
const videoRules: FormRules = {
  title: [{ required: true, message: '请输入视频标题', trigger: 'blur' }],
  videoUrl: [{ required: true, message: '请上传视频或填写播放地址', trigger: 'blur' }],
}

function openVideoDialog(row?: VideoAdminVO) {
  Object.assign(videoForm, createEmptyVideoForm(), row ? { ...row } : {})
  videoDialogVisible.value = true
}

async function handleUploadVideo(rawFile: File) {
  videoUploading.value = true
  try {
    const uploaded = await uploadScreenVideoFile(rawFile)
    videoForm.fileId = uploaded.id
    videoForm.videoUrl = uploaded.fileUrl
    if (!videoForm.title) {
      videoForm.title = uploaded.fileName.replace(/\.[^.]+$/, '')
    }
    ElMessage.success('视频上传成功')
  } catch (err: any) {
    ElMessage.error(err?.message || '视频上传失败')
  } finally {
    videoUploading.value = false
  }
  return false
}

async function submitVideoForm() {
  await videoFormRef.value?.validate()
  videoSubmitting.value = true
  try {
    if (videoForm.id) {
      await updateVideo(videoForm)
      ElMessage.success('更新成功')
    } else {
      await createVideo(videoForm)
      ElMessage.success('新增成功')
    }
    videoDialogVisible.value = false
    loadVideos(false)
  } finally {
    videoSubmitting.value = false
  }
}

async function handleToggleVideoStatus(row: VideoAdminVO, enabled: boolean) {
  const nextStatus = enabled ? 1 : 0
  await updateVideoStatus(row.id, nextStatus)
  row.status = nextStatus
  ElMessage.success(enabled ? '已启用投放' : '已停用')
}

async function handleSaveVideoSort() {
  if (videoRows.value.length === 0) return
  savingVideoSort.value = true
  try {
    await updateVideoSort(videoRows.value.map((v) => ({ id: v.id, sortOrder: v.sortOrder })))
    ElMessage.success('排序已保存')
    loadVideos(false)
  } finally {
    savingVideoSort.value = false
  }
}

async function handleDeleteVideo(row: VideoAdminVO) {
  await ElMessageBox.confirm(`确认删除视频「${row.title}」？`, '删除确认', { type: 'warning' })
  await deleteVideos([row.id])
  ElMessage.success('已删除')
  loadVideos(false)
}

const previewVisible = ref(false)
const previewTitle = ref('')
const previewUrl = ref('')

function openVideoPreview(row: VideoAdminVO) {
  previewTitle.value = row.title
  previewUrl.value = row.videoUrl
  previewVisible.value = true
}

// ==================== Tab 4: 大屏运行参数 ====================

const configLoading = ref(false)
const configSaving = ref(false)
const configForm = reactive<DesignScreenConfigVO>({
  overdueWarnRatio: 0.8,
  defaultEstimatedHours: 24,
  onlineTtlSeconds: 600,
  refreshIntervalSeconds: 30,
})

async function loadConfig() {
  configLoading.value = true
  try {
    const res = await getDesignScreenConfig()
    if (res) {
      Object.assign(configForm, res)
    }
  } finally {
    configLoading.value = false
  }
}

async function handleSaveConfig() {
  configSaving.value = true
  try {
    const res = await updateDesignScreenConfig(configForm)
    if (res) {
      Object.assign(configForm, res)
    }
    ElMessage.success('配置已保存')
  } finally {
    configSaving.value = false
  }
}

// ==================== Tab 切换与初始化 ====================

function handleTabChange(name: TabName) {
  activeTab.value = name
  if (name === 'error') loadErrorRecords(false)
  else if (name === 'notice') loadNotices(false)
  else if (name === 'video') loadVideos(false)
  else if (name === 'config') loadConfig()
}

onMounted(() => {
  loadErrorRecords(true)
  loadNotices(false)
  loadVideos(false)
  loadConfig()
})
</script>

<style scoped lang="scss">
@use '@/assets/style/authCommon.scss' as *;

/* ========== 原生筛选栏布局 ========== */
.screen-filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.filter-left,
.filter-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.filter-month {
  width: 124px;
}

.filter-short {
  width: 112px;
}

.filter-search {
  width: 188px;
}

/* ========== 表格与分页填满 list-card ========== */
.table-shell {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.pager-bar {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0;
  border-top: 1px solid #f1f5f9;
}

.code-pill {
  padding: 2px 6px;
  border-radius: 5px;
  background: #f1f5f9;
  color: #334155;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.muted-dash {
  color: #cbd5e1;
}

.deduct-text {
  color: #ef4444;
  font-weight: 600;
}

.time-range-text {
  font-size: 12px;
  color: #64748b;
}

/* ========== 运行参数卡片网格 ========== */
.config-card {
  :deep(.el-card__header) {
    padding: 14px 20px;
    border-bottom: 1px solid #eef2f7;
  }

  .card-header {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .card-title {
    font-size: 15px;
    font-weight: 600;
    color: #0f172a;
  }

  .card-subtitle {
    font-size: 12px;
    color: #64748b;
  }
}

.config-body {
  padding: 20px 4px;
  overflow-y: auto;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  max-width: 960px;
}

.config-item-card {
  padding: 18px 20px;
  border: 1px solid #e8edf5;
  border-radius: 10px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.config-item-desc {
  font-size: 12px;
  line-height: 1.6;
  color: #64748b;
}

.config-item-control {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.config-unit {
  font-size: 12px;
  color: #64748b;
}

.config-actions {
  margin-top: 22px;
  display: flex;
  gap: 10px;
}

/* ========== 弹窗统一风格（append-to-body 需使用 :global） ========== */
:global(.screen-editor-dialog .el-dialog__header) {
  margin-right: 0;
  padding: 18px 24px 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

:global(.screen-editor-dialog .el-dialog__body) {
  padding: 20px 24px 10px;
}

:global(.screen-editor-dialog .el-dialog__footer) {
  padding: 14px 24px 18px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.screen-dialog-form :deep(.el-form-item__label) {
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
}

.upload-inline {
  display: flex;
  align-items: center;
  gap: 12px;
}

.upload-tip {
  font-size: 12px;
  color: #16a34a;
}

.video-preview-box {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #0f172a;
  border-radius: 8px;
  overflow: hidden;
}

.preview-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
