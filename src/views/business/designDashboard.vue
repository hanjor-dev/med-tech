<template>
  <div class="design-dashboard" :class="[`theme-${theme}`]">
    <!-- ==================== 顶部标题栏 ==================== -->
    <header class="ds-header">
      <div class="ds-header__left">
        <div class="ds-logo-box">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
            <path d="M12 22V12M12 12l9-5M12 12L3 7" />
          </svg>
        </div>
        <div class="ds-brand-text">
          <div class="ds-brand-title">设计中心调度台</div>
          <div class="ds-brand-sub">DESIGN SCHEDULING CONTROL</div>
        </div>
      </div>

      <div class="ds-header__center">
        <div class="ds-clock-time">{{ clockTime }}</div>
        <div class="ds-clock-date">{{ clockDate }}</div>
      </div>

      <div class="ds-header__right">
        <div class="ds-status-pill">
          <span class="pulse-dot" />
          <span>每 {{ refreshSeconds }}s 刷新</span>
        </div>
        <button type="button" class="ds-tool-btn" @click="toggleTheme" :title="theme === 'dark' ? '切换浅色模式' : '切换深色模式'">
          <span class="ds-tool-icon">{{ theme === 'dark' ? '☀' : '☾' }}</span>
          <span>{{ theme === 'dark' ? '浅色模式' : '深色模式' }}</span>
        </button>
        <button type="button" class="ds-tool-btn" @click="toggleFullscreen" :title="isFullscreen ? '退出全屏' : '全屏展示'">
          <span>{{ isFullscreen ? '退出全屏' : '全屏' }}</span>
        </button>
      </div>
    </header>

    <!-- ==================== 主体上半区（两栏） ==================== -->
    <main class="ds-body">
      <section class="ds-top-grid">
        <!-- 左栏：订单流转总览 + 订单优先级 -->
        <div class="ds-col-left">
          <!-- 订单流转总览 -->
          <div class="ds-card ds-pipeline-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--amber" />
                <span>订单流转总览</span>
                <span class="ds-card__en">ORDER PIPELINE</span>
              </div>
              <div class="ds-card__meta">实时 · 每 {{ refreshSeconds }} 秒刷新</div>
            </div>
            <div class="pipeline-grid">
              <div class="pipeline-item pipeline-item--blue">
                <div class="pipeline-label"><i class="dot dot--blue" />待审核订单</div>
                <div class="pipeline-value">{{ mainStats.pendingAuditCount }}<span>单</span></div>
                <div class="pipeline-foot">
                  <span>最长等待 {{ formatHours(mainStats.maxPendingAuditWaitHours) }}h</span>
                  <div class="mini-bars"><i></i><i></i><i></i><i></i><i></i></div>
                </div>
              </div>
              <div class="pipeline-item pipeline-item--amber">
                <div class="pipeline-label"><i class="dot dot--amber" />待设计订单</div>
                <div class="pipeline-value">{{ mainStats.pendingDesignCount }}<span>单</span></div>
                <div class="pipeline-foot">
                  <span>平均等待 {{ formatHours(mainStats.avgPendingDesignWaitHours) }}h</span>
                  <div class="mini-bars"><i></i><i></i><i></i><i></i><i></i></div>
                </div>
              </div>
              <div class="pipeline-item pipeline-item--teal">
                <div class="pipeline-label"><i class="dot dot--teal" />设计中订单</div>
                <div class="pipeline-value">{{ mainStats.designingCount }}<span>单</span></div>
                <div class="pipeline-foot">
                  <span>较昨日 {{ formatSigned(mainStats.designingDiffYesterday) }}</span>
                  <div class="mini-bars"><i></i><i></i><i></i><i></i><i></i></div>
                </div>
              </div>
              <div class="pipeline-item pipeline-item--indigo">
                <div class="pipeline-label"><i class="dot dot--indigo" />待生产订单</div>
                <div class="pipeline-value">{{ mainStats.pendingProductionCount }}<span>单</span></div>
                <div class="pipeline-foot">
                  <span>待下载 {{ mainStats.pendingDownloadCount }} · 待打印 {{ mainStats.pendingPrintCount }}</span>
                  <div class="mini-bars"><i></i><i></i><i></i><i></i><i></i></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 订单优先级（双列并排） -->
          <div class="ds-card ds-priority-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--red" />
                <span>订单优先级</span>
                <span class="ds-card__en">PRIORITY QUEUE</span>
              </div>
              <div class="ds-card__meta">加急优先 · 提交早者优先</div>
            </div>
            <div ref="priorityScrollRef" class="priority-list" @mouseenter="pausePriorityScroll = true"
              @mouseleave="pausePriorityScroll = false" @wheel.prevent="onPriorityWheel">
              <div v-if="priorityOrders.length === 0" class="ds-empty">当前无待处理设计订单</div>
              <div v-else ref="priorityTrackRef" class="priority-track">
                <div ref="priorityPrimaryRef" class="priority-grid">
                  <div v-for="order in priorityOrders" :key="order.orderId" class="priority-item" :class="{
                    'is-urgent': order.isUrgent === 1,
                    'is-overdue': order.isOverdue,
                  }">
                    <div class="priority-rank">{{ String(order.priorityRank).padStart(2, '0') }}</div>
                    <div class="priority-main">
                      <div class="priority-top">
                        <span class="priority-code">{{ order.orderCode }}</span>
                        <span v-if="order.isUrgent === 1" class="p-badge p-badge--red">加急</span>
                        <span class="p-badge" :class="statusBadgeClass(order.status)">{{ order.statusName }}</span>
                        <span v-if="order.isOverdue" class="p-badge p-badge--amber">超80%</span>
                      </div>
                      <div class="priority-sub">
                        患者 {{ order.patientName || '—' }} · 设计师 {{ order.designerName }} · 项目 {{ order.itemCount }} 项 · 耗时
                        {{ formatHours(order.estimatedHours) }}h
                      </div>
                    </div>
                    <div class="priority-time">{{ formatShortDateTime(order.createTime) }}</div>
                  </div>
                </div>
                <div v-if="priorityShouldScroll" class="priority-grid" aria-hidden="true">
                  <div v-for="order in priorityOrders" :key="`dup-${order.orderId}`" class="priority-item" :class="{
                    'is-urgent': order.isUrgent === 1,
                    'is-overdue': order.isOverdue,
                  }">
                    <div class="priority-rank">{{ String(order.priorityRank).padStart(2, '0') }}</div>
                    <div class="priority-main">
                      <div class="priority-top">
                        <span class="priority-code">{{ order.orderCode }}</span>
                        <span v-if="order.isUrgent === 1" class="p-badge p-badge--red">加急</span>
                        <span class="p-badge" :class="statusBadgeClass(order.status)">{{ order.statusName }}</span>
                        <span v-if="order.isOverdue" class="p-badge p-badge--amber">超80%</span>
                      </div>
                      <div class="priority-sub">
                        患者 {{ order.patientName || '—' }} · 设计师 {{ order.designerName }} · 项目 {{ order.itemCount }} 项 · 耗时
                        {{ formatHours(order.estimatedHours) }}h
                      </div>
                    </div>
                    <div class="priority-time">{{ formatShortDateTime(order.createTime) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右栏：今日订单流入 + 设计师压力分布 + 教学视频投放 -->
        <div class="ds-col-right">
          <!-- 今日订单流入 -->
          <div class="ds-card ds-inflow-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--teal" />
                <span>今日订单流入</span>
                <span class="ds-card__en">TODAY INFLOW</span>
              </div>
              <div class="ds-card__meta">{{ todayShortDate }}</div>
            </div>
            <div class="inflow-grid">
              <div class="inflow-item">
                <div class="inflow-label">今日新增订单</div>
                <div class="inflow-val text-amber">{{ todayStats.todayNewCount }}</div>
                <div class="inflow-bar"><i class="fill-amber" style="width: 100%" /></div>
              </div>
              <div class="inflow-item">
                <div class="inflow-label">加急订单</div>
                <div class="inflow-val text-danger">{{ todayStats.todayUrgentCount }}</div>
                <div class="inflow-bar"><i class="fill-red" :style="{ width: urgentRatioWidth }" /></div>
              </div>
              <div class="inflow-item">
                <div class="inflow-label">常规订单</div>
                <div class="inflow-val text-teal">{{ todayStats.todayNormalCount }}</div>
                <div class="inflow-bar"><i class="fill-teal" :style="{ width: normalRatioWidth }" /></div>
              </div>
            </div>
          </div>

          <!-- 右下左右并排：设计师压力分布 + 教学视频投放 -->
          <div class="ds-right-split">
            <!-- 设计师压力分布 -->
            <div class="ds-card ds-pressure-card">
              <div class="ds-card__head">
                <div class="ds-card__title">
                  <span class="accent-bar accent-bar--teal" />
                  <span>设计师压力分布</span>
                </div>
                <div class="ds-card__meta">
                  <template v-if="pressureChart.highestPressureDesignerName">
                    负载 <strong>{{ pressureChart.highestPressureDesignerName }}</strong> 最高
                  </template>
                </div>
              </div>

              <div class="pressure-online-row">
                <span class="pressure-online-num">{{ onlineStats.onlineCount }}</span>
                <span class="pressure-online-label">设计师在线</span>
                <span class="pressure-online-total">共 {{ onlineStats.totalCount }} 人</span>

                <div class="pressure-legend">
                  <span><i class="lg-box lg-box--teal" />设计中</span>
                  <span><i class="lg-box lg-box--amber" />待设计</span>
                </div>
              </div>

              <div class="pressure-bars">
                <div v-if="pressureRows.length === 0" class="ds-empty">暂无负载数据</div>
                <div v-for="row in pressureRows" :key="row.name" class="pbar-row">
                  <span class="pbar-name">{{ row.name }}</span>
                  <div class="pbar-track">
                    <div class="pbar-seg pbar-seg--teal" :style="{ width: row.designingPct }" />
                    <div class="pbar-seg pbar-seg--amber" :style="{ width: row.pendingPct }" />
                  </div>
                  <span class="pbar-total">{{ row.total }}</span>
                </div>
              </div>
            </div>

            <!-- 16:9 教学视频投放 -->
            <div class="ds-card ds-video-card">
              <div class="ds-card__head">
                <div class="ds-card__title">
                  <span class="accent-bar accent-bar--amber" />
                  <span>教学视频投放</span>
                </div>
                <div v-if="videos.length > 0" class="video-controls">
                  <button type="button" class="mini-ctrl-btn" @click="toggleVideoMute">
                    {{ videoMuted ? '🔇 静音' : '🔊 有声' }}
                  </button>
                  <button v-if="videos.length > 1" type="button" class="mini-ctrl-btn" @click="nextVideo">
                    下一条 ({{ currentVideoIndex + 1 }}/{{ videos.length }})
                  </button>
                </div>
              </div>

              <div class="video-stage">
                <template v-if="currentVideo">
                  <video ref="videoElRef" :key="currentVideo.id" :src="currentVideo.videoUrl"
                    :poster="currentVideo.coverUrl || undefined" :muted="videoMuted" autoplay playsinline
                    class="video-player" @ended="nextVideo" @error="nextVideo" />
                  <div class="video-caption">{{ currentVideo.title }}</div>
                </template>
                <div v-else class="video-placeholder">
                  <div class="play-circle">▶</div>
                  <div class="placeholder-text">教学视频待投放</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== 下半区：设备运行 / 部门工作安排 / 项目分类 ==================== -->
      <section class="ds-bottom-grid">
        <!-- 公司设备运行情况 -->
        <div class="ds-card ds-device-card">
          <div class="ds-card__head">
            <div class="ds-card__title">
              <span class="accent-bar accent-bar--teal" />
              <span>公司设备运行情况</span>
              <span class="ds-card__en">EQUIPMENT STATUS</span>
            </div>
            <div class="ds-card__meta">共 {{ deviceStats.total }} 台设备</div>
          </div>

          <div class="device-strip">
            <div class="device-strip__bar">
              <div v-for="s in deviceStates" :key="s.name" class="device-strip__seg"
                :class="`device-strip__seg--${s.tone}`" :style="{ width: s.pct }" :title="`${s.name} ${s.count} 台`" />
            </div>
            <div class="device-strip__legend">
              <span v-for="s in deviceStates" :key="s.name" class="device-legend-chip">
                <i class="device-legend-chip__dot" :class="`is-${s.tone}`" />
                {{ s.name }}
                <b>{{ s.count }}</b>
              </span>
              <span class="device-legend-chip device-legend-chip--total">
                共 <b>{{ deviceStats.total }}</b> 台
              </span>
            </div>
          </div>

          <div class="device-list">
            <div v-if="deviceList.length === 0" class="ds-empty">暂无设备数据</div>
            <div v-for="d in deviceList" :key="d.id" class="device-row">
              <i class="device-row__dot" :class="`is-${d.tone}`" />
              <span class="device-row__name">{{ d.deviceName }}</span>
              <span class="device-row__center">{{ d.centerName }}</span>
              <span class="device-row__state" :class="`is-${d.tone}`">{{ d.stateName }}</span>
            </div>
          </div>
        </div>

        <!-- 部门工作安排 -->
        <div class="ds-card ds-schedule-card">
          <div class="ds-card__head">
            <div class="ds-card__title">
              <span class="accent-bar accent-bar--amber" />
              <span>部门工作安排</span>
              <span class="ds-card__en">DEPT SCHEDULE</span>
            </div>
            <div class="ds-card__meta">{{ todayShortDate }}</div>
          </div>

          <div class="schedule-list">
            <div v-if="deptSchedules.length === 0" class="ds-empty">今日暂无部门工作安排</div>
            <div v-for="item in deptSchedules" :key="item.id" class="schedule-row">
              <span class="schedule-time">{{ item.time }}</span>
              <span class="schedule-dept">{{ item.dept }}</span>
              <span class="schedule-task ellipsis" :title="item.task">{{ item.task }}</span>
              <span class="schedule-tag" :class="`schedule-tag--${item.status}`">{{ item.statusName }}</span>
            </div>
          </div>
        </div>

        <!-- 项目分类 -->
        <div class="ds-card ds-category-card">
          <div class="ds-card__head">
            <div class="ds-card__title">
              <span class="accent-bar accent-bar--red" />
              <span>项目分类</span>
              <span class="ds-card__en">PROJECT MIX</span>
            </div>
            <div class="ds-card__meta">本月 {{ projectCategoryTotal }} 项</div>
          </div>

          <div class="category-body">
            <div class="category-pie-wrap">
              <svg class="category-pie" viewBox="0 0 42 42" role="img">
                <circle class="category-pie__bg" cx="21" cy="21" r="15.9155" />
                <circle v-for="s in projectCategoryPie" :key="s.key" class="category-pie__seg"
                  :class="`category-pie__seg--${s.key}`" cx="21" cy="21" r="15.9155"
                  :stroke-dasharray="`${s.pct} ${100 - s.pct}`" :stroke-dashoffset="s.offset" />
              </svg>
              <div class="category-pie__center">
                <strong>{{ projectCategoryTotal }}</strong>
                <em>项目总数</em>
              </div>
            </div>

            <div class="category-legend">
              <div v-for="c in projectCategoryStats" :key="c.name" class="category-legend__item">
                <i class="category-dot" :class="`category-dot--${c.key}`" />
                <span class="category-legend__name">{{ c.name }}</span>
                <span class="category-legend__count">{{ c.count }}</span>
                <span class="category-legend__pct">{{ c.sharePct }}%</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- ==================== 底部轮播小窗 ==================== -->
    <footer class="ds-ticker">
      <template v-if="currentNotice">
        <span class="ticker-badge" :class="`ticker-badge--${(currentNotice.category || 'OTHER').toLowerCase()}`">
          {{ currentNotice.categoryName || currentNotice.category }}
        </span>
        <span class="ticker-title">{{ currentNotice.title }}</span>
        <span class="ticker-content">{{ currentNotice.content }}</span>
        <div class="ticker-progress">
          <div :key="noticeProgressKey" class="ticker-progress__bar" />
        </div>
        <span class="ticker-date">{{ formatShortDate(currentNotice.publishDate) }}</span>
      </template>
      <template v-else>
        <span class="ticker-badge ticker-badge--notice">系统提示</span>
        <span class="ticker-content">暂无底部轮播通知，可在后台「设计大屏管理 → 底部轮播」中添加发布。</span>
      </template>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import dayjs from 'dayjs'
import {
  getDesignScreenContent,
  getDesignScreenOverview,
  type DesignScreenContentVO,
  type DesignScreenOverviewVO,
} from '@/api/designScreen'
import { listDevice, type DeviceVO } from '@/api/basic'

const THEME_STORAGE_KEY = 'yigongbao_design_dashboard_theme'
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const AVATAR_COLORS = ['#10b981', '#0d9488', '#6366f1', '#0ea5e9', '#ef4444', '#2563eb', '#14b8a6', '#8b5cf6']

// ==================== 主题与全屏 ====================

const theme = ref<'light' | 'dark'>((localStorage.getItem(THEME_STORAGE_KEY) as 'light' | 'dark') || 'dark')
const isFullscreen = ref(false)

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  localStorage.setItem(THEME_STORAGE_KEY, theme.value)
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => { })
  } else {
    document.exitFullscreen?.().catch(() => { })
  }
}

function onFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

// ==================== 实时时钟 ====================

const clockTime = ref(dayjs().format('HH:mm:ss'))
const clockDate = ref(`${dayjs().format('YYYY-MM-DD')} ${WEEKDAYS[dayjs().day()]}`)
const todayShortDate = ref(dayjs().format('YYYY/M/D'))

function updateClock() {
  const now = dayjs()
  clockTime.value = now.format('HH:mm:ss')
  clockDate.value = `${now.format('YYYY-MM-DD')} ${WEEKDAYS[now.day()]}`
  todayShortDate.value = now.format('YYYY/M/D')
}

// ==================== 数据状态 ====================

const refreshSeconds = ref(30)

const overview = ref<DesignScreenOverviewVO>({
  serverTime: '',
  refreshIntervalSeconds: 30,
  mainStats: {
    pendingAuditCount: 0,
    maxPendingAuditWaitHours: 0,
    pendingDesignCount: 0,
    avgPendingDesignWaitHours: 0,
    designingCount: 0,
    designingDiffYesterday: 0,
    pendingProductionCount: 0,
    pendingDownloadCount: 0,
    pendingPrintCount: 0,
  },
  todayStats: {
    todayNewCount: 0,
    todayUrgentCount: 0,
    todayNormalCount: 0,
    activeUrgentCount: 0,
  },
  onlineStats: {
    onlineCount: 0,
    totalCount: 0,
    totalOverdueWarningCount: 0,
  },
  designerTasks: [],
  pressureChart: {
    highestPressureDesignerName: null,
    xAxis: [],
    series: [],
    totalCounts: [],
    pendingHours: [],
    points: [],
  },
  priorityOrders: [],
  projectCategories: [],
})

const content = ref<DesignScreenContentVO>({
  deptSchedules: [],
  notices: [],
  videos: [],
})
const mainStats = computed(() => overview.value.mainStats)
const todayStats = computed(() => overview.value.todayStats)
const onlineStats = computed(() => overview.value.onlineStats)
const pressureChart = computed(() => overview.value.pressureChart)
const priorityOrders = computed(() => overview.value.priorityOrders || [])

const notices = computed(() => content.value.notices || [])
const videos = computed(() => content.value.videos || [])

// 今日加急/常规条比例
const urgentRatioWidth = computed(() => {
  const total = todayStats.value.todayNewCount || 0
  if (total <= 0) return '0%'
  return `${Math.round((todayStats.value.todayUrgentCount / total) * 100)}%`
})

const normalRatioWidth = computed(() => {
  const total = todayStats.value.todayNewCount || 0
  if (total <= 0) return '0%'
  return `${Math.round((todayStats.value.todayNormalCount / total) * 100)}%`
})

// 压力柱状图数据行（同时兼容后端 xAxis / xaxis）
const pressureRows = computed(() => {
  const chart = pressureChart.value as any
  const xAxis: string[] = chart?.xAxis || chart?.xaxis || []
  const designingArr = pressureChart.value.series?.find((s) => s.name === '设计中')?.data || []
  const pendingArr = pressureChart.value.series?.find((s) => s.name === '待设计')?.data || []
  const totals = pressureChart.value.totalCounts || []
  const maxTotal = Math.max(1, ...totals)

  return xAxis.map((name, i) => {
    const designing = designingArr[i] || 0
    const pending = pendingArr[i] || 0
    const total = totals[i] ?? designing + pending
    return {
      name,
      total,
      designingPct: `${Math.round((designing / maxTotal) * 100)}%`,
      pendingPct: `${Math.round((pending / maxTotal) * 100)}%`,
    }
  })
})

// ==================== 视频循环播放 ====================

const currentVideoIndex = ref(0)
const videoMuted = ref(true)
const videoElRef = ref<HTMLVideoElement | null>(null)

const currentVideo = computed(() => {
  if (!videos.value.length) return null
  return videos.value[currentVideoIndex.value % videos.value.length]
})

function nextVideo() {
  if (videos.value.length <= 1) {
    if (videoElRef.value) {
      videoElRef.value.currentTime = 0
      videoElRef.value.play?.().catch(() => { })
    }
    return
  }
  currentVideoIndex.value = (currentVideoIndex.value + 1) % videos.value.length
}

function toggleVideoMute() {
  videoMuted.value = !videoMuted.value
}

// ==================== 公司设备运行情况 ====================

const devices = ref<DeviceVO[]>([])

const deviceStats = computed(() => {
  let idle = 0
  let occupied = 0
  for (const d of devices.value) {
    // device.state: 0 空闲, 1 工作中, 3 报警, 6 离线
    if (deviceTone(d.stateName, d.state) === 'idle') idle++
    else occupied++
  }
  return { idle, occupied, total: devices.value.length }
})

const deviceOccupiedPct = computed(() => {
  const total = deviceStats.value.total || 0
  if (total <= 0) return 0
  return Math.round((deviceStats.value.occupied / total) * 100)
})

// 设备状态归色：空闲 / 占用 / 报警 / 离线
const DEVICE_STATE_TONES: Array<{ name: string; tone: string }> = [
  { name: '空闲', tone: 'idle' },
  { name: '工作中', tone: 'busy' },
  { name: '报警', tone: 'alarm' },
  { name: '离线', tone: 'offline' },
]

function deviceTone(stateName?: string, state?: number) {
  if (stateName === '空闲' || state === 0) return 'idle'
  if (stateName === '报警' || state === 3) return 'alarm'
  if (stateName === '离线' || state === 6) return 'offline'
  return 'busy'
}

// 状态汇总条
const deviceStates = computed(() => {
  const counts = new Map<string, number>()
  for (const d of devices.value) {
    const tone = deviceTone(d.stateName, d.state)
    counts.set(tone, (counts.get(tone) || 0) + 1)
  }
  const total = devices.value.length || 1
  return DEVICE_STATE_TONES
    .map(s => ({ ...s, count: counts.get(s.tone) || 0 }))
    .filter(s => s.count > 0)
    .map(s => ({ ...s, pct: `${(s.count / total) * 100}%` }))
})

// 设备明细（占用/报警优先展示，便于值班快速定位）
const deviceList = computed(() => {
  const weight: Record<string, number> = { alarm: 0, busy: 1, idle: 2, offline: 3 }
  return devices.value
    .map(d => ({
      id: d.id,
      deviceName: d.deviceName || d.deviceId,
      centerName: d.centerName || '未分配中心',
      stateName: d.stateName || '未知',
      tone: deviceTone(d.stateName, d.state),
    }))
    .sort((a, b) => (weight[a.tone] ?? 9) - (weight[b.tone] ?? 9))
})

async function fetchDevices() {
  try {
    // 后端单页上限 100，分页拉全量
    const all: DeviceVO[] = []
    let pageNum = 1
    for (; pageNum <= 10; pageNum++) {
      const res = await listDevice({ pageNum, pageSize: 100 })
      const records = res?.records || []
      all.push(...records)
      if (records.length < 100 || all.length >= (res?.total || 0)) break
    }
    devices.value = all
  } catch {
    // 大屏常亮，静默重试
  }
}

// ==================== 部门工作安排 ====================

const deptSchedules = computed(() => content.value.deptSchedules || [])

// ==================== 项目分类（模型 / 导板 / 假体 / 支辅具） ====================

const DEFAULT_PROJECT_CATEGORIES = [
  { key: 'model', name: '模型', count: 0, sharePct: 0 },
  { key: 'guide', name: '导板', count: 0, sharePct: 0 },
  { key: 'prosthesis', name: '假体', count: 0, sharePct: 0 },
  { key: 'brace', name: '支辅具', count: 0, sharePct: 0 },
]

const projectCategoryStats = computed(() => {
  const list = overview.value.projectCategories
  if (!list || list.length === 0) return DEFAULT_PROJECT_CATEGORIES
  return list
})

// 饼图扇区（SVG 圆环 stroke-dasharray 方案，从 12 点方向顺时针）
const projectCategoryPie = computed(() => {
  const total = projectCategoryTotal.value || 1
  let acc = 0
  return projectCategoryStats.value.map(i => {
    const pct = (i.count / total) * 100
    const seg = { key: i.key, pct, offset: (100 - acc) % 100 }
    acc += pct
    return seg
  })
})

const projectCategoryTotal = computed(() =>
  projectCategoryStats.value.reduce((sum, i) => sum + i.count, 0),
)

// ==================== 底部轮播 ====================

const currentNoticeIndex = ref(0)
const noticeProgressKey = ref(0)

const currentNotice = computed(() => {
  if (!notices.value.length) return null
  return notices.value[currentNoticeIndex.value % notices.value.length]
})

function advanceNotice() {
  if (notices.value.length > 1) {
    currentNoticeIndex.value = (currentNoticeIndex.value + 1) % notices.value.length
  }
  noticeProgressKey.value++
}

// ==================== 自动平滑滚动（rAF + GPU transform 无缝循环） ====================

const PRIORITY_SCROLL_GAP = 7
const PRIORITY_SCROLL_SPEED_PX_PER_SEC = 22

const priorityScrollRef = ref<HTMLElement | null>(null)
const priorityTrackRef = ref<HTMLElement | null>(null)
const priorityPrimaryRef = ref<HTMLElement | null>(null)
const pausePriorityScroll = ref(false)
const priorityShouldScroll = ref(false)
let priorityScrollY = 0
let priorityCycleHeight = 0
let scrollRafId: number | null = null
let lastScrollFrameTs = 0
let priorityResizeObserver: ResizeObserver | null = null

function applyPriorityTransform() {
  const track = priorityTrackRef.value
  if (track) {
    track.style.transform = `translate3d(0, -${priorityScrollY.toFixed(2)}px, 0)`
  }
}

function measurePriorityScroll() {
  const container = priorityScrollRef.value
  const primary = priorityPrimaryRef.value
  if (!container || !primary) {
    priorityShouldScroll.value = false
    priorityCycleHeight = 0
    priorityScrollY = 0
    applyPriorityTransform()
    return
  }
  const contentH = primary.offsetHeight
  const viewportH = container.clientHeight
  const canScroll = contentH > viewportH + 4
  priorityShouldScroll.value = canScroll
  if (canScroll) {
    priorityCycleHeight = contentH + PRIORITY_SCROLL_GAP
    if (priorityScrollY >= priorityCycleHeight) {
      priorityScrollY = priorityScrollY % priorityCycleHeight
    }
  } else {
    priorityCycleHeight = 0
    priorityScrollY = 0
  }
  applyPriorityTransform()
}

function stepPriorityScroll(ts: number) {
  if (lastScrollFrameTs > 0 && priorityShouldScroll.value && !pausePriorityScroll.value && priorityCycleHeight > 0) {
    const dt = Math.min(ts - lastScrollFrameTs, 50)
    priorityScrollY += (PRIORITY_SCROLL_SPEED_PX_PER_SEC * dt) / 1000
    if (priorityScrollY >= priorityCycleHeight) {
      priorityScrollY -= priorityCycleHeight
    }
    applyPriorityTransform()
  }
  lastScrollFrameTs = ts
  scrollRafId = window.requestAnimationFrame(stepPriorityScroll)
}

function onPriorityWheel(e: WheelEvent) {
  if (!priorityShouldScroll.value || priorityCycleHeight <= 0) return
  priorityScrollY = (priorityScrollY + e.deltaY) % priorityCycleHeight
  if (priorityScrollY < 0) priorityScrollY += priorityCycleHeight
  applyPriorityTransform()
}

watch(priorityOrders, () => {
  nextTick(() => {
    measurePriorityScroll()
    if (priorityResizeObserver && priorityPrimaryRef.value) {
      priorityResizeObserver.observe(priorityPrimaryRef.value)
    }
  })
})

// ==================== 数据拉取与定时轮询 ====================

let overviewTimer: number | null = null
let contentTimer: number | null = null
let clockTimer: number | null = null
let deviceTimer: number | null = null
let noticeTimer: number | null = null

async function fetchOverview() {
  try {
    const res = await getDesignScreenOverview({ priorityLimit: 30, pressureChartLimit: 16 })
    if (res) {
      overview.value = res
      if (res.refreshIntervalSeconds && res.refreshIntervalSeconds >= 5 && res.refreshIntervalSeconds !== refreshSeconds.value) {
        refreshSeconds.value = res.refreshIntervalSeconds
        restartOverviewTimer()
      }
    }
  } catch {
    // 大屏 24h 常亮，静默重试不弹窗
  }
}

async function fetchContent() {
  try {
    const res = await getDesignScreenContent()
    if (res) {
      content.value = res
      if (currentVideoIndex.value >= (res.videos?.length || 0)) {
        currentVideoIndex.value = 0
      }
      if (currentNoticeIndex.value >= (res.notices?.length || 0)) {
        currentNoticeIndex.value = 0
      }
    }
  } catch {
    // 静默重试
  }
}

function restartOverviewTimer() {
  if (overviewTimer) window.clearInterval(overviewTimer)
  overviewTimer = window.setInterval(fetchOverview, refreshSeconds.value * 1000)
}

// ==================== 格式化辅助 ====================

function formatHours(val?: number | null) {
  if (val == null || Number.isNaN(Number(val))) return '0.0'
  return Number(val).toFixed(1)
}

function formatSigned(val?: number | null) {
  const n = Number(val || 0)
  return n > 0 ? `+${n}` : String(n)
}

function formatShortDateTime(raw?: string | null) {
  if (!raw) return '—'
  const d = dayjs(raw)
  return d.isValid() ? d.format('MM-DD HH:mm') : raw
}

function formatShortDate(raw?: string | null) {
  if (!raw) return ''
  const d = dayjs(raw)
  return d.isValid() ? d.format('MM-DD') : raw
}

function statusBadgeClass(status: number) {
  if (status === 1020) return 'p-badge--blue'
  if (status === 2010) return 'p-badge--slate'
  return 'p-badge--teal'
}

onMounted(() => {
  updateClock()
  fetchOverview()
  fetchContent()
  fetchDevices()

  clockTimer = window.setInterval(updateClock, 1000)
  restartOverviewTimer()
  contentTimer = window.setInterval(fetchContent, 60_000)
  deviceTimer = window.setInterval(fetchDevices, 60_000)
  noticeTimer = window.setInterval(advanceNotice, 8000)

  nextTick(() => {
    measurePriorityScroll()
    if (typeof ResizeObserver !== 'undefined') {
      priorityResizeObserver = new ResizeObserver(() => measurePriorityScroll())
      if (priorityScrollRef.value) priorityResizeObserver.observe(priorityScrollRef.value)
      if (priorityPrimaryRef.value) priorityResizeObserver.observe(priorityPrimaryRef.value)
    }
  })
  lastScrollFrameTs = 0
  scrollRafId = window.requestAnimationFrame(stepPriorityScroll)

  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  if (clockTimer) window.clearInterval(clockTimer)
  if (overviewTimer) window.clearInterval(overviewTimer)
  if (contentTimer) window.clearInterval(contentTimer)
  if (deviceTimer) window.clearInterval(deviceTimer)
  if (noticeTimer) window.clearInterval(noticeTimer)
  if (scrollRafId != null) window.cancelAnimationFrame(scrollRafId)
  priorityResizeObserver?.disconnect()
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<style scoped lang="scss">
/* ==================== 主题变量系统（浅色 / 深色） ==================== */
.design-dashboard {
  --bg-page: #0c141c;
  --bg-card: #121d28;
  --bg-card-inner: #162432;
  --bg-card-hover: #1a2b3b;
  --bg-urgent: rgba(239, 68, 68, 0.12);
  --border-card: #1f3244;
  --border-subtle: rgba(148, 163, 184, 0.14);
  --text-primary: #e2e8f0;
  --text-secondary: #8ea3b8;
  --text-muted: #5d7388;
  --clock-color: #e5a952;
  --accent-teal: #2dd4bf;
  --accent-amber: #f59e0b;
  --accent-red: #f87171;
  --accent-blue: #60a5fa;
  --track-bg: rgba(148, 163, 184, 0.14);
  --grid-line: rgba(148, 163, 184, 0.08);
  --shadow-card: 0 4px 20px rgba(0, 0, 0, 0.28);

  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
  color: var(--text-primary);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  box-sizing: border-box;
  transition: background 0.25s ease, color 0.25s ease;

  &.theme-light {
    --bg-page: #edf2f5;
    --bg-card: #ffffff;
    --bg-card-inner: #f5f8fa;
    --bg-card-hover: #f1f5f9;
    --bg-urgent: rgba(239, 68, 68, 0.07);
    --border-card: #dce4ec;
    --border-subtle: #e9eff4;
    --text-primary: #1e293b;
    --text-secondary: #64748b;
    --text-muted: #94a3b8;
    --clock-color: #b45309;
    --accent-teal: #0d9488;
    --accent-amber: #d97706;
    --accent-red: #dc2626;
    --accent-blue: #2563eb;
    --track-bg: #e2e8f0;
    --grid-line: rgba(100, 116, 139, 0.12);
    --shadow-card: 0 2px 10px rgba(15, 23, 42, 0.05);
  }
}

/* ==================== 顶部 Header ==================== */
.ds-header {
  flex: 0 0 56px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 18px;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-card);
}

.ds-header__left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ds-logo-box {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: rgba(245, 158, 11, 0.14);
  border: 1px solid rgba(245, 158, 11, 0.35);
  color: var(--clock-color);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ds-brand-title {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
  line-height: 1.15;
}

.ds-brand-sub {
  font-size: 10px;
  letter-spacing: 2px;
  color: var(--text-muted);
}

.ds-header__center {
  text-align: center;
}

.ds-clock-time {
  font-size: 26px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 2px;
  color: var(--clock-color);
  line-height: 1.05;
}

.ds-clock-date {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.ds-header__right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.ds-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  background: var(--bg-card-inner);
  border: 1px solid var(--border-card);
  font-size: 12px;
  color: var(--text-secondary);
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-teal);
  box-shadow: 0 0 6px var(--accent-teal);
}

.ds-tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 6px;
  border: 1px solid var(--border-card);
  background: var(--bg-card-inner);
  color: var(--text-primary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.16s ease;

  &:hover {
    border-color: var(--accent-teal);
    color: var(--accent-teal);
  }
}

/* ==================== 主体布局 ==================== */
.ds-body {
  flex: 1;
  min-height: 0;
  padding: 12px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ds-top-grid {
  flex: 1.72;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.08fr 1fr;
  gap: 10px;
}

.ds-col-left,
.ds-col-right {
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ds-right-split {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

/* ==================== 通用卡片 ==================== */
.ds-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  box-shadow: var(--shadow-card);
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ds-card__head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  min-width: 0;
}

.ds-card__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}

.ds-card__en {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  white-space: nowrap;
}

.ds-card__meta {
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.accent-bar {
  width: 3px;
  height: 13px;
  border-radius: 2px;

  &--amber {
    background: var(--accent-amber);
  }

  &--teal {
    background: var(--accent-teal);
  }

  &--red {
    background: var(--accent-red);
  }
}

/* ==================== 左上：订单流转总览 ==================== */
.ds-pipeline-card {
  flex: 0 0 auto;
}

.pipeline-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.pipeline-item {
  position: relative;
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pipeline-label {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-right: 30px;
  font-size: 12px;
  color: var(--text-secondary);
}

.pipeline-value {
  font-size: 24px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;

  span {
    margin-left: 3px;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
  }
}

.pipeline-foot {
  display: flex;
  align-items: flex-end;
  font-size: 11px;
  color: var(--text-muted);
  min-width: 0;
}

.mini-bars {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: 10px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
  opacity: 0.45;

  i {
    display: block;
    width: 3px;
    border-radius: 1px;
    background: var(--text-secondary);

    &:nth-child(1) {
      height: 5px;
    }

    &:nth-child(2) {
      height: 9px;
    }

    &:nth-child(3) {
      height: 7px;
    }

    &:nth-child(4) {
      height: 13px;
    }

    &:nth-child(5) {
      height: 10px;
    }
  }
}

/* ==================== 左下：设计师负载与延期预警 ==================== */
.ds-workload-card {
  flex: 1;
}

.wl-table-head,
.wl-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 0 14px;
}

.wl-group {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 44px 44px minmax(56px, 76px);
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.wl-group--head {
  padding: 0;
}

.wl-group--empty {
  display: block;
}

.wl-table-head {
  flex: 0 0 auto;
  padding: 5px 8px;
  font-size: 11px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
}

.wl-table-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.wl-row {
  padding: 6px 8px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 13px;

  &:hover {
    background: var(--bg-card-hover);
  }
}

.wl-user {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.wl-avatar {
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.online-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1.5px solid var(--bg-card);

  &.is-on {
    background: #22c55e;
  }

  &.is-off {
    background: #64748b;
  }
}

.wl-user-meta {
  min-width: 0;
}

.wl-user-name {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wl-user-sub {
  font-size: 10px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wl-col-num {
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.wl-num-teal {
  color: var(--accent-teal);
  font-weight: 700;
}

.wl-num-plain {
  color: var(--text-primary);
  font-weight: 600;
}

.warn-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--accent-red);
  white-space: nowrap;
}

/* ==================== 中上：今日订单流入 ==================== */
.ds-inflow-card {
  flex: 0 0 auto;
}

.inflow-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.inflow-item {
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 10px 10px 8px;
}

.inflow-label {
  font-size: 11px;
  color: var(--text-secondary);
}

.inflow-val {
  font-size: 26px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  margin: 4px 0 8px;
  line-height: 1;
}

.inflow-bar {
  height: 3px;
  border-radius: 2px;
  background: var(--track-bg);
  overflow: hidden;

  i {
    display: block;
    height: 100%;
    border-radius: 2px;
  }
}

.fill-amber {
  background: var(--accent-amber);
}

.fill-red {
  background: var(--accent-red);
}

.fill-teal {
  background: var(--accent-teal);
}

/* ==================== 左下：订单优先级 ==================== */
.ds-priority-card {
  flex: 1;
}

.priority-list {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;

  .ds-empty {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.priority-track {
  display: flex;
  flex-direction: column;
  gap: 7px;
  will-change: transform;
  backface-visibility: hidden;
}

.priority-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: start;
  gap: 7px;
}

.priority-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent-teal);

  &.is-urgent {
    background: var(--bg-urgent);
    border-left-color: var(--accent-red);
  }
}

.priority-rank {
  font-size: 15px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--accent-red);
  width: 24px;
  text-align: center;
  flex-shrink: 0;
}

.priority-item:not(.is-urgent) .priority-rank {
  color: var(--text-secondary);
}

.priority-main {
  flex: 1;
  min-width: 0;
}

.priority-top {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.priority-code {
  font-size: 12px;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.priority-sub {
  margin-top: 3px;
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.priority-time {
  font-size: 11px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.p-badge {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  font-weight: 600;

  &--red {
    background: rgba(239, 68, 68, 0.18);
    color: var(--accent-red);
  }

  &--amber {
    background: rgba(245, 158, 11, 0.18);
    color: var(--accent-amber);
  }

  &--teal {
    background: rgba(13, 148, 136, 0.16);
    color: var(--accent-teal);
  }

  &--blue {
    background: rgba(37, 99, 235, 0.16);
    color: var(--accent-blue);
  }

  &--slate {
    background: rgba(100, 116, 139, 0.18);
    color: var(--text-secondary);
  }
}

/* ==================== 右下左：设计师压力分布 ==================== */
.ds-pressure-card {
  min-height: 0;
}

.pressure-online-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.pressure-online-num {
  font-size: 26px;
  font-weight: 800;
  color: var(--accent-teal);
  line-height: 1;
}

.pressure-online-label {
  font-size: 12px;
  font-weight: 600;
}

.pressure-online-total {
  font-size: 11px;
  font-weight: 400;
  color: var(--text-muted);
}

.pressure-online-row .pressure-legend {
  margin-top: 0;
  margin-left: auto;
}

.pressure-bars {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 10px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.pbar-row {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 54px 1fr 24px;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.pbar-name {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pbar-track {
  height: 8px;
  border-radius: 3px;
  background: var(--track-bg);
  display: flex;
  overflow: hidden;
}

.pbar-seg {
  height: 100%;

  &--teal {
    background: var(--accent-teal);
  }

  &--amber {
    background: var(--accent-amber);
  }
}

.pbar-total {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--text-secondary);
}

.pressure-legend {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 11px;
  color: var(--text-muted);

  span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
}

.lg-box {
  width: 8px;
  height: 8px;
  border-radius: 2px;

  &--teal {
    background: var(--accent-teal);
  }

  &--amber {
    background: var(--accent-amber);
  }
}

/* ==================== 右下右：16:9 教学视频 ==================== */
.ds-video-card {
  min-height: 0;
}

.video-controls {
  display: flex;
  gap: 6px;
}

.mini-ctrl-btn {
  padding: 2px 7px;
  border-radius: 4px;
  border: 1px solid var(--border-card);
  background: var(--bg-card-inner);
  color: var(--text-secondary);
  font-size: 11px;
  cursor: pointer;

  &:hover {
    color: var(--text-primary);
    border-color: var(--accent-amber);
  }
}

.video-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-card-inner);
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 20px 20px;
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  background: #000;
}

.video-caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 5px 10px;
  font-size: 11px;
  color: #f8fafc;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.72));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.video-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.play-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(245, 158, 11, 0.16);
  border: 1.5px solid rgba(245, 158, 11, 0.45);
  color: var(--clock-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  padding-left: 3px;
}

.placeholder-text {
  font-size: 12px;
  color: var(--text-muted);
}

/* ==================== 下半区：设备运行 / 部门工作安排 / 项目分类 ==================== */
.ds-bottom-grid {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 1.6fr 1.45fr 0.7fr;
  gap: 10px;
}

.ds-device-card,
.ds-schedule-card,
.ds-category-card {
  min-height: 0;
  height: 208px;
}

/* 公司设备运行情况 */
.device-strip {
  flex: 0 0 auto;
  margin-bottom: 8px;
}

.device-strip__bar {
  height: 8px;
  border-radius: 4px;
  background: var(--track-bg);
  display: flex;
  overflow: hidden;
  gap: 2px;
}

.device-strip__seg {
  height: 100%;
  transition: width 0.4s ease;

  &--idle {
    background: var(--accent-teal);
  }

  &--busy {
    background: var(--accent-amber);
  }

  &--alarm {
    background: var(--accent-red);
  }

  &--offline {
    background: #64748b;
  }
}

.device-strip__legend {
  margin-top: 6px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  font-size: 11px;
  color: var(--text-secondary);
}

.device-legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  b {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--text-primary);
  }

  &--total {
    margin-left: auto;
    color: var(--text-muted);
  }
}

.device-legend-chip__dot {
  width: 7px;
  height: 7px;
  border-radius: 2px;

  &.is-idle {
    background: var(--accent-teal);
  }

  &.is-busy {
    background: var(--accent-amber);
  }

  &.is-alarm {
    background: var(--accent-red);
  }

  &.is-offline {
    background: #64748b;
  }
}

.lg-box--idle {
  background: var(--accent-teal);
}

.lg-box--busy {
  background: var(--accent-amber);
}

.device-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.device-row {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) 70px 44px;
  align-items: center;
  gap: 8px;
  padding: 4px 4px;
  font-size: 11px;
  border-bottom: 1px solid var(--border-subtle);

  &:last-child {
    border-bottom: none;
  }
}

.device-row__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;

  &.is-idle {
    background: var(--accent-teal);
  }

  &.is-busy {
    background: var(--accent-amber);
  }

  &.is-alarm {
    background: var(--accent-red);
  }

  &.is-offline {
    background: #64748b;
  }
}

.device-row__name {
  color: var(--text-primary);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.device-row__center {
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.device-row__state {
  text-align: right;
  font-weight: 600;
  white-space: nowrap;

  &.is-idle {
    color: var(--accent-teal);
  }

  &.is-busy {
    color: var(--accent-amber);
  }

  &.is-alarm {
    color: var(--accent-red);
  }

  &.is-offline {
    color: var(--text-muted);
  }
}

/* 部门工作安排 */
.schedule-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.schedule-row {
  display: grid;
  grid-template-columns: 40px 48px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 5px;
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  border-left: 2px solid var(--accent-amber);
  font-size: 11px;
}

.schedule-time {
  font-weight: 700;
  color: var(--accent-amber);
  font-variant-numeric: tabular-nums;
}

.schedule-dept {
  color: var(--text-secondary);
  white-space: nowrap;
}

.schedule-task {
  color: var(--text-primary);
}

.schedule-tag {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;

  &--doing {
    background: rgba(245, 158, 11, 0.18);
    color: var(--accent-amber);
  }

  &--todo {
    background: rgba(100, 116, 139, 0.18);
    color: var(--text-secondary);
  }

  &--done {
    background: rgba(13, 148, 136, 0.16);
    color: var(--accent-teal);
  }
}

/* 项目分类（饼图） */
.category-body {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  gap: 14px;
}

.category-pie-wrap {
  position: relative;
  flex: 0 0 auto;
  width: 96px;
  height: 96px;
}

.category-pie {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.category-pie__bg {
  fill: none;
  stroke: var(--track-bg);
  stroke-width: 6;
}

.category-pie__seg {
  fill: none;
  stroke-width: 6;
  stroke-linecap: butt;
  transition: stroke-dasharray 0.4s ease;

  &--model {
    stroke: var(--accent-teal);
  }

  &--guide {
    stroke: var(--accent-blue);
  }

  &--prosthesis {
    stroke: var(--accent-amber);
  }

  &--brace {
    stroke: var(--accent-red);
  }
}

.category-pie__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1.1;
  pointer-events: none;

  strong {
    font-size: 20px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }

  em {
    font-style: normal;
    font-size: 10px;
    color: var(--text-muted);
  }
}

.category-legend {
  flex: 1;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.category-legend__item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) 34px 38px;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}

.category-legend__name {
  color: var(--text-secondary);
  white-space: nowrap;
}

.category-legend__count {
  text-align: right;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.category-legend__pct {
  text-align: right;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.category-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;

  &--model {
    background: var(--accent-teal);
  }

  &--guide {
    background: var(--accent-blue);
  }

  &--prosthesis {
    background: var(--accent-amber);
  }

  &--brace {
    background: var(--accent-red);
  }
}

/* ==================== 底部轮播小窗 ==================== */
.ds-ticker {
  flex: 0 0 40px;
  margin: 0 14px 10px;
  padding: 0 14px;
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
}

.ticker-badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  background: rgba(13, 148, 136, 0.16);
  color: var(--accent-teal);

  &--regulation {
    background: rgba(239, 68, 68, 0.16);
    color: var(--accent-red);
  }

  &--training {
    background: rgba(16, 185, 129, 0.16);
    color: var(--accent-teal);
  }

  &--knowledge {
    background: rgba(37, 99, 235, 0.16);
    color: var(--accent-blue);
  }
}

.ticker-title {
  flex-shrink: 0;
  font-weight: 700;
  color: var(--text-primary);
}

.ticker-content {
  flex: 1;
  min-width: 0;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ticker-progress {
  width: 140px;
  height: 3px;
  border-radius: 2px;
  background: var(--track-bg);
  overflow: hidden;
  flex-shrink: 0;
}

.ticker-progress__bar {
  height: 100%;
  background: var(--accent-amber);
  animation: tickerProgress 8s linear forwards;
}

@keyframes tickerProgress {
  from {
    width: 0%;
  }

  to {
    width: 100%;
  }
}

.ticker-date {
  font-size: 11px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

/* ==================== 通用原子样式 ==================== */
.dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;

  &--blue {
    background: var(--accent-blue);
  }

  &--amber {
    background: var(--accent-amber);
  }

  &--teal {
    background: var(--accent-teal);
  }

  &--indigo {
    background: #818cf8;
  }

  &--red {
    background: var(--accent-red);
  }
}

.text-amber {
  color: var(--accent-amber);
}

.text-danger {
  color: var(--accent-red);
}

.text-teal {
  color: var(--accent-teal);
}

.strong-text {
  font-weight: 600;
}

.muted-dash,
.muted-num {
  color: var(--text-muted);
}

.mono-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ds-empty {
  height: 100%;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--text-muted);
}
</style>
