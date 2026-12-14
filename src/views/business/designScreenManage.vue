<template>
  <list-template
    page-class="design-screen-manage"
    hero-eyebrow="模块管理"
    hero-title="设计大屏管理"
    hero-desc="维护设计中心信息大屏的部门工作安排、底部轮播提醒、16:9 教学视频与预警运行参数。"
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
      <!-- Tab 1: 部门工作安排筛选栏 -->
      <div v-if="activeTab === 'schedule'" class="filter-bar screen-filter-bar">
        <div class="filter-left">
          <el-date-picker
            v-model="scheduleQuery.scheduleDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="安排日期（留空查全部）"
            clearable
            class="filter-month"
            @change="loadSchedules(true)"
          />
          <el-input
            v-model="scheduleQuery.deptName"
            placeholder="部门名称"
            clearable
            class="filter-short"
            @keyup.enter="loadSchedules(true)"
          />
          <el-select
            v-model="scheduleQuery.taskStatus"
            placeholder="进度状态"
            clearable
            class="filter-short"
            @change="loadSchedules(true)"
          >
            <el-option v-for="opt in TASK_STATUS_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-input
            v-model="scheduleQuery.keyword"
            placeholder="搜索时间 / 部门 / 工作事项…"
            clearable
            class="filter-search"
            @keyup.enter="loadSchedules(true)"
          />
          <el-button type="primary" plain @click="loadSchedules(true)">查询</el-button>
          <el-button @click="resetScheduleQuery">重置</el-button>
        </div>
        <div class="filter-right">
          <el-button
            v-if="selectedScheduleIds.length > 0"
            type="danger"
            plain
            @click="handleBatchDeleteSchedules"
          >
            删除已选 ({{ selectedScheduleIds.length }})
          </el-button>
          <el-button type="primary" class="table-btn-primary" @click="openScheduleDialog()">
            <el-icon><Plus /></el-icon>
            新增安排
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
      <!-- ==================== Tab 1: 部门工作安排 ==================== -->
      <el-card v-if="activeTab === 'schedule'" shadow="never" class="list-card">
        <div class="table-shell">
          <el-table
            v-loading="scheduleLoading"
            :data="scheduleRows"
            :header-cell-style="{ background: '#f9fafb', color: '#475569', fontWeight: 600 }"
            height="100%"
            stripe
            @selection-change="onScheduleSelectionChange"
          >
            <el-table-column type="selection" width="44" fixed="left" />
            <el-table-column type="index" label="序号" width="58" align="center" />
            <el-table-column label="安排日期" width="130" align="center">
              <template #default="{ row }">
                <span>{{ row.scheduleDate || '每日固定' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="scheduleTime" label="时间" width="110" align="center" />
            <el-table-column prop="deptName" label="部门" width="120" />
            <el-table-column prop="taskContent" label="工作事项" min-width="260" show-overflow-tooltip />
            <el-table-column label="进度状态" width="135" align="center">
              <template #default="{ row }">
                <el-select
                  :model-value="row.taskStatus"
                  size="small"
                  style="width: 105px"
                  @change="(val: any) => handleChangeScheduleTaskStatus(row, val)"
                >
                  <el-option v-for="opt in TASK_STATUS_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="排序" width="76" align="center" />
            <el-table-column label="大屏显示" width="96" align="center">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.status === 1"
                  @change="(val: string | number | boolean) => handleToggleScheduleStatus(row, Boolean(val))"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click="openScheduleDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteSchedule(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="pager-bar">
          <el-pagination
            v-model:current-page="scheduleQuery.current"
            v-model:page-size="scheduleQuery.size"
            layout="total, sizes, prev, pager, next"
            :total="scheduleTotal"
            @change="loadSchedules(false)"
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

            <div class="config-item-card">
              <div class="config-item-title">生产大屏默认统计维度</div>
              <div class="config-item-desc">生产大屏打开时的默认查询维度；未开启自动切换时按此维度展示。</div>
              <div class="config-item-control">
                <el-radio-group v-model="configForm.productionDefaultTimeRange">
                  <el-radio-button value="today">今日</el-radio-button>
                  <el-radio-button value="week">本周</el-radio-button>
                  <el-radio-button value="month">本月</el-radio-button>
                  <el-radio-button value="year">本年</el-radio-button>
                </el-radio-group>
              </div>
            </div>

            <div class="config-item-card">
              <div class="config-item-title">生产大屏自动切换维度</div>
              <div class="config-item-desc">开启后，生产大屏将按「今日 → 本周 → 本月 → 本年」顺序自动轮播切换查询。</div>
              <div class="config-item-control">
                <el-switch
                  v-model="configForm.productionAutoSwitchEnabled"
                  active-text="开启轮播"
                  inactive-text="固定默认"
                />
              </div>
            </div>

            <div class="config-item-card">
              <div class="config-item-title">生产大屏自动切换间隔</div>
              <div class="config-item-desc">开启自动切换维度后，每隔多少秒自动切换到下一个查询维度。</div>
              <div class="config-item-control">
                <el-input-number
                  v-model="configForm.productionAutoSwitchIntervalSeconds"
                  :min="5"
                  :max="3600"
                  :step="5"
                  :disabled="!configForm.productionAutoSwitchEnabled"
                />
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

  <!-- ==================== 弹窗 1: 新增/编辑部门工作安排 ==================== -->
  <el-dialog
    v-model="scheduleDialogVisible"
    append-to-body
    class="screen-editor-dialog"
    :title="scheduleForm.id ? '编辑部门工作安排' : '新增部门工作安排'"
    width="620px"
    top="8vh"
    destroy-on-close
  >
    <el-form ref="scheduleFormRef" :model="scheduleForm" :rules="scheduleRules" label-position="top" class="screen-dialog-form">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="安排日期（留空表示每日固定展示）">
            <el-date-picker
              v-model="scheduleForm.scheduleDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="留空则每天常驻展示"
              clearable
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="时间" prop="scheduleTime">
            <el-input v-model="scheduleForm.scheduleTime" placeholder="如：08:30 或 13:30-15:00" maxlength="16" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="部门名称" prop="deptName">
            <el-input v-model="scheduleForm.deptName" placeholder="如：设计部 / 生产部 / 质量部" maxlength="64" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="进度状态" prop="taskStatus">
            <el-select v-model="scheduleForm.taskStatus" style="width: 100%">
              <el-option v-for="opt in TASK_STATUS_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="工作事项" prop="taskContent">
        <el-input v-model="scheduleForm.taskContent" maxlength="200" show-word-limit placeholder="请输入工作事项描述，如：下颌骨导板设计评审" />
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="排序（升序）">
            <el-input-number v-model="scheduleForm.sortOrder" :min="0" :max="999" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="大屏显示">
            <el-switch v-model="scheduleForm.status" :active-value="1" :inactive-value="0" active-text="显示" inactive-text="隐藏" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="scheduleDialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="scheduleSubmitting" @click="submitScheduleForm">保存</el-button>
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
import { Bell, Calendar, Plus, Setting, VideoCamera } from '@element-plus/icons-vue'
import listTemplate from '@/components/listTemplate.vue'
import {
  createNotice,
  createSchedule,
  createVideo,
  deleteNotices,
  deleteSchedules,
  deleteVideos,
  getDesignScreenConfig,
  pageNotices,
  pageSchedules,
  pageVideos,
  updateDesignScreenConfig,
  updateNotice,
  updateNoticeStatus,
  updateSchedule,
  updateScheduleStatus,
  updateScheduleTaskStatus,
  updateVideo,
  updateVideoSort,
  updateVideoStatus,
  uploadScreenVideoFile,
  type DesignScreenConfigVO,
  type NoticeAdminVO,
  type NoticePageQuery,
  type NoticeSaveDTO,
  type ScheduleAdminVO,
  type SchedulePageQuery,
  type ScheduleSaveDTO,
  type ScheduleTaskStatus,
  type VideoAdminVO,
  type VideoPageQuery,
  type VideoSaveDTO,
} from '@/api/designScreen'

type TabName = 'schedule' | 'notice' | 'video' | 'config'

const TAB_ITEMS: Array<{ name: TabName; label: string; icon: any }> = [
  { name: 'schedule', label: '部门工作安排', icon: Calendar },
  { name: 'notice', label: '底部轮播', icon: Bell },
  { name: 'video', label: '教学视频', icon: VideoCamera },
  { name: 'config', label: '运行参数', icon: Setting },
]

const TASK_STATUS_OPTIONS: Array<{ value: ScheduleTaskStatus; label: string }> = [
  { value: 'todo', label: '待开始' },
  { value: 'doing', label: '进行中' },
  { value: 'done', label: '已完成' },
]
const NOTICE_CATEGORY_OPTIONS = [
  { value: 'NOTICE', label: '部门通知' },
  { value: 'TRAINING', label: '培训安排' },
  { value: 'REGULATION', label: '行业新规' },
  { value: 'KNOWLEDGE', label: '设计小知识' },
  { value: 'OTHER', label: '其他提醒' },
]

const activeTab = ref<TabName>('schedule')

const heroStats = computed(() => [
  { label: '部门工作安排', value: scheduleTotal.value, icon: Calendar },
  { label: '轮播信息数', value: noticeTotal.value, icon: Bell },
  { label: '教学视频数', value: videoTotal.value, icon: VideoCamera },
  { label: '预警耗时线', value: `${Math.round((configForm.overdueWarnRatio || 0.8) * 100)}%`, icon: Setting },
])

// ==================== Tab 1: 部门工作安排 ====================

const scheduleLoading = ref(false)
const scheduleRows = ref<ScheduleAdminVO[]>([])
const scheduleTotal = ref(0)
const selectedScheduleIds = ref<number[]>([])

const scheduleQuery = reactive<SchedulePageQuery>({
  current: 1,
  size: 20,
  scheduleDate: null,
  deptName: '',
  taskStatus: '',
  keyword: '',
})

async function loadSchedules(resetPage = false) {
  if (resetPage) scheduleQuery.current = 1
  scheduleLoading.value = true
  try {
    const res = await pageSchedules(scheduleQuery)
    scheduleRows.value = res?.records ?? []
    scheduleTotal.value = res?.total ?? 0
  } finally {
    scheduleLoading.value = false
  }
}

function resetScheduleQuery() {
  scheduleQuery.scheduleDate = null
  scheduleQuery.deptName = ''
  scheduleQuery.taskStatus = ''
  scheduleQuery.keyword = ''
  loadSchedules(true)
}

function onScheduleSelectionChange(rows: ScheduleAdminVO[]) {
  selectedScheduleIds.value = rows.map((r) => r.id)
}

const scheduleDialogVisible = ref(false)
const scheduleSubmitting = ref(false)
const scheduleFormRef = ref<FormInstance>()

const createEmptyScheduleForm = (): ScheduleSaveDTO => ({
  id: null,
  scheduleDate: dayjs().format('YYYY-MM-DD'),
  scheduleTime: '09:00',
  deptName: '设计部',
  taskContent: '',
  taskStatus: 'todo',
  sortOrder: 0,
  status: 1,
})

const scheduleForm = reactive<ScheduleSaveDTO>(createEmptyScheduleForm())
const scheduleRules: FormRules = {
  scheduleTime: [{ required: true, message: '请输入时间', trigger: 'blur' }],
  deptName: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  taskContent: [{ required: true, message: '请输入工作事项', trigger: 'blur' }],
}

function openScheduleDialog(row?: ScheduleAdminVO) {
  Object.assign(scheduleForm, createEmptyScheduleForm(), row ? { ...row } : {})
  scheduleDialogVisible.value = true
}

async function submitScheduleForm() {
  await scheduleFormRef.value?.validate()
  scheduleSubmitting.value = true
  try {
    if (scheduleForm.id) {
      await updateSchedule(scheduleForm)
      ElMessage.success('更新成功')
    } else {
      await createSchedule(scheduleForm)
      ElMessage.success('新增成功')
    }
    scheduleDialogVisible.value = false
    loadSchedules(false)
  } finally {
    scheduleSubmitting.value = false
  }
}

async function handleChangeScheduleTaskStatus(row: ScheduleAdminVO, nextStatus: ScheduleTaskStatus) {
  await updateScheduleTaskStatus(row.id, nextStatus)
  row.taskStatus = nextStatus
  ElMessage.success('进度状态已更新')
}

async function handleToggleScheduleStatus(row: ScheduleAdminVO, enabled: boolean) {
  const nextStatus = enabled ? 1 : 0
  await updateScheduleStatus(row.id, nextStatus)
  row.status = nextStatus
  ElMessage.success(enabled ? '已在大屏显示' : '已隐藏')
}

async function handleDeleteSchedule(row: ScheduleAdminVO) {
  await ElMessageBox.confirm(`确认删除「${row.deptName} - ${row.taskContent}」这条工作安排？`, '删除确认', { type: 'warning' })
  await deleteSchedules([row.id])
  ElMessage.success('已删除')
  loadSchedules(false)
}

async function handleBatchDeleteSchedules() {
  await ElMessageBox.confirm(`确认删除选中的 ${selectedScheduleIds.value.length} 条工作安排？`, '批量删除确认', { type: 'warning' })
  await deleteSchedules(selectedScheduleIds.value)
  ElMessage.success('批量删除成功')
  loadSchedules(false)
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
  productionDefaultTimeRange: 'today',
  productionAutoSwitchEnabled: false,
  productionAutoSwitchIntervalSeconds: 30,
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
  if (name === 'schedule') loadSchedules(false)
  else if (name === 'notice') loadNotices(false)
  else if (name === 'video') loadVideos(false)
  else if (name === 'config') loadConfig()
}

onMounted(() => {
  loadSchedules(true)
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
