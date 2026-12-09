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

    <!-- ==================== 主体上半区（三栏） ==================== -->
    <main class="ds-body">
      <section class="ds-top-grid">
        <!-- 左栏：订单流转总览 + 设计师负载与延期预警 -->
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

          <!-- 设计师负载与延期预警 -->
          <div class="ds-card ds-workload-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--teal" />
                <span>设计师负载与延期预警</span>
                <span class="ds-card__en">DESIGNER WORKLOAD</span>
              </div>
              <div class="ds-card__meta">
                {{ onlineStats.totalCount }} 名设计师 · 延期预警
                <strong class="text-danger">{{ onlineStats.totalOverdueWarningCount }}</strong> 例
              </div>
            </div>

            <div class="wl-table-head">
              <span class="wl-col-name">设计师</span>
              <span class="wl-col-num">正在设计</span>
              <span class="wl-col-num">待设计</span>
              <span class="wl-col-warn">延期预警</span>
              <span class="wl-col-bar">负载分布</span>
            </div>

            <div
              ref="workloadScrollRef"
              class="wl-table-body"
              @mouseenter="pauseWorkloadScroll = true"
              @mouseleave="pauseWorkloadScroll = false"
            >
              <div v-if="designerTasks.length === 0" class="ds-empty">暂无设计师数据</div>
              <div v-for="(d, idx) in designerTasks" :key="d.designerId" class="wl-row">
                <div class="wl-col-name wl-user">
                  <div class="wl-avatar" :style="{ background: avatarColor(idx) }">
                    {{ (d.designerName || '?').slice(0, 1) }}
                    <span class="online-dot" :class="d.online ? 'is-on' : 'is-off'" :title="d.online ? '在线' : '离线'" />
                  </div>
                  <div class="wl-user-meta">
                    <div class="wl-user-name">{{ d.designerName }}</div>
                    <div class="wl-user-sub">{{ d.specialtyNames || '设计工程师' }}</div>
                  </div>
                </div>
                <div class="wl-col-num wl-num-teal">{{ d.designingCount }}</div>
                <div class="wl-col-num wl-num-plain">{{ d.pendingDesignCount || '—' }}</div>
                <div class="wl-col-warn">
                  <span v-if="d.overdueWarningCount > 0" class="warn-chip">
                    <i class="dot dot--red" />{{ d.overdueWarningCount }} 例超时
                  </span>
                  <span v-else class="muted-dash">—</span>
                </div>
                <div class="wl-col-bar">
                  <div class="wl-bar-track">
                    <div
                      v-if="normalDesigningCount(d) > 0"
                      class="wl-seg wl-seg--teal"
                      :style="{ width: barPercent(normalDesigningCount(d)) }"
                    />
                    <div
                      v-if="d.pendingDesignCount > 0"
                      class="wl-seg wl-seg--amber"
                      :style="{ width: barPercent(d.pendingDesignCount) }"
                    />
                    <div
                      v-if="d.overdueWarningCount > 0"
                      class="wl-seg wl-seg--red"
                      :style="{ width: barPercent(d.overdueWarningCount) }"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 中栏：今日订单流入 + 订单优先级 -->
        <div class="ds-col-mid">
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

          <!-- 订单优先级 -->
          <div class="ds-card ds-priority-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--red" />
                <span>订单优先级</span>
                <span class="ds-card__en">PRIORITY QUEUE</span>
              </div>
              <div class="ds-card__meta">加急优先 · 提交早者优先</div>
            </div>
            <div
              ref="priorityScrollRef"
              class="priority-list"
              @mouseenter="pausePriorityScroll = true"
              @mouseleave="pausePriorityScroll = false"
            >
              <div v-if="priorityOrders.length === 0" class="ds-empty">当前无待处理设计订单</div>
              <div
                v-for="order in priorityOrders"
                :key="order.orderId"
                class="priority-item"
                :class="{
                  'is-urgent': order.isUrgent === 1,
                  'is-overdue': order.isOverdue,
                }"
              >
                <div class="priority-rank">{{ String(order.priorityRank).padStart(2, '0') }}</div>
                <div class="priority-main">
                  <div class="priority-top">
                    <span class="priority-code">{{ order.orderCode }}</span>
                    <span v-if="order.isUrgent === 1" class="p-badge p-badge--red">加急</span>
                    <span class="p-badge" :class="statusBadgeClass(order.status)">{{ order.statusName }}</span>
                    <span v-if="order.isOverdue" class="p-badge p-badge--amber">超80%</span>
                  </div>
                  <div class="priority-sub">
                    患者 {{ order.patientName || '—' }} · 设计师 {{ order.designerName }} · 项目 {{ order.itemCount }} 项 · 耗时 {{ formatHours(order.estimatedHours) }}h
                  </div>
                </div>
                <div class="priority-time">{{ formatShortDateTime(order.createTime) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右栏：设计师压力分布 + 教学视频投放 -->
        <div class="ds-col-right">
          <!-- 设计师压力分布 -->
          <div class="ds-card ds-pressure-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--teal" />
                <span>设计师压力分布</span>
                <span class="ds-card__en">WORKLOAD PRESSURE</span>
              </div>
              <div class="ds-card__meta">
                在线 {{ onlineStats.onlineCount }}/{{ onlineStats.totalCount }}
                <template v-if="pressureChart.highestPressureDesignerName">
                  · 负载 <strong>{{ pressureChart.highestPressureDesignerName }}</strong> 最高
                </template>
              </div>
            </div>

            <div class="pressure-online-row">
              <span class="pressure-online-num">{{ onlineStats.onlineCount }}</span>
              <div class="pressure-online-label">
                <div>设计师在线</div>
                <div class="pressure-online-total">共 {{ onlineStats.totalCount }} 人</div>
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

            <div class="pressure-legend">
              <span><i class="lg-box lg-box--teal" />设计中</span>
              <span><i class="lg-box lg-box--amber" />待设计</span>
            </div>
          </div>

          <!-- 16:9 教学视频投放 -->
          <div class="ds-card ds-video-card">
            <div class="ds-card__head">
              <div class="ds-card__title">
                <span class="accent-bar accent-bar--amber" />
                <span>教学视频投放</span>
                <span class="ds-card__en">TRAINING VIDEO</span>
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
                <video
                  ref="videoElRef"
                  :key="currentVideo.id"
                  :src="currentVideo.videoUrl"
                  :poster="currentVideo.coverUrl || undefined"
                  :muted="videoMuted"
                  autoplay
                  playsinline
                  class="video-player"
                  @ended="nextVideo"
                  @error="nextVideo"
                />
                <div class="video-caption">{{ currentVideo.title }}</div>
              </template>
              <div v-else class="video-placeholder">
                <div class="play-circle">▶</div>
                <div class="placeholder-text">教学视频待投放</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== 下半区：本月设计师出错记录 ==================== -->
      <section class="ds-card ds-error-card">
        <div class="ds-card__head">
          <div class="ds-card__title">
            <span class="accent-bar accent-bar--amber" />
            <span>本月设计师出错记录</span>
            <span class="ds-card__en">DESIGNER ERROR LOG</span>
          </div>
          <div class="ds-card__meta">
            {{ errorSummary.totalCount }} 条记录 · 累计扣分
            <strong class="text-danger">{{ formatPoints(errorSummary.totalDeductPoints) }}</strong> 分
          </div>
        </div>

        <div class="err-table-head">
          <span class="ec-seq">序号</span>
          <span class="ec-time">发生时间</span>
          <span class="ec-name">姓名</span>
          <span class="ec-proj">项目</span>
          <span class="ec-code">订单号</span>
          <span class="ec-pat">患者</span>
          <span class="ec-type">错误类型</span>
          <span class="ec-desc">犯错情况描述</span>
          <span class="ec-lvl">错误等级</span>
          <span class="ec-pts">扣分</span>
          <span class="ec-handle">处理方式</span>
          <span class="ec-rec">记录人</span>
          <span class="ec-imp">影响评估</span>
        </div>

        <div
          ref="errorScrollRef"
          class="err-table-body"
          @mouseenter="pauseErrorScroll = true"
          @mouseleave="pauseErrorScroll = false"
        >
          <div v-if="errorRecords.length === 0" class="ds-empty">本月暂无设计师出错记录</div>
          <div v-for="item in errorRecords" :key="item.id" class="err-row">
            <span class="ec-seq muted-num">{{ String(item.seqNo).padStart(2, '0') }}</span>
            <span class="ec-time">{{ formatShortDateTime(item.occurTime) }}</span>
            <span class="ec-name strong-text">{{ item.designerName }}</span>
            <span class="ec-proj ellipsis" :title="item.projectName">{{ item.projectName || '—' }}</span>
            <span class="ec-code mono-text ellipsis" :title="item.orderCode">{{ item.orderCode || '—' }}</span>
            <span class="ec-pat ellipsis">{{ item.patientName || '—' }}</span>
            <span class="ec-type ellipsis">{{ item.errorType }}</span>
            <span class="ec-desc ellipsis" :title="item.errorDesc">{{ item.errorDesc }}</span>
            <span class="ec-lvl">
              <span class="lvl-tag" :class="errorLevelClass(item.errorLevel)">{{ item.errorLevel }}</span>
            </span>
            <span class="ec-pts text-danger strong-text">-{{ formatPoints(item.deductPoints) }}</span>
            <span class="ec-handle ellipsis" :title="item.handleMethod">{{ item.handleMethod || '—' }}</span>
            <span class="ec-rec ellipsis">{{ item.recorderName }}</span>
            <span class="ec-imp ellipsis" :title="item.impactAssessment">{{ item.impactAssessment || '—' }}</span>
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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import {
  getDesignScreenContent,
  getDesignScreenOverview,
  type DesignScreenContentVO,
  type DesignScreenOverviewVO,
} from '@/api/designScreen'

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
    document.documentElement.requestFullscreen?.().catch(() => {})
  } else {
    document.exitFullscreen?.().catch(() => {})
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
})

const content = ref<DesignScreenContentVO>({
  errorMonth: dayjs().format('YYYY-MM'),
  errorSummary: { totalCount: 0, totalDeductPoints: 0 },
  errorRecords: [],
  notices: [],
  videos: [],
})

const mainStats = computed(() => overview.value.mainStats)
const todayStats = computed(() => overview.value.todayStats)
const onlineStats = computed(() => overview.value.onlineStats)
const designerTasks = computed(() => overview.value.designerTasks || [])
const pressureChart = computed(() => overview.value.pressureChart)
const priorityOrders = computed(() => overview.value.priorityOrders || [])

const errorSummary = computed(() => content.value.errorSummary)
const errorRecords = computed(() => content.value.errorRecords || [])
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

// 设计师负载条最大基准
const maxDesignerTotal = computed(() => {
  let max = 1
  for (const d of designerTasks.value) {
    const sum = (d.designingCount || 0) + (d.pendingDesignCount || 0)
    if (sum > max) max = sum
  }
  return max
})

function normalDesigningCount(d: DesignScreenOverviewVO['designerTasks'][number]) {
  return Math.max(0, (d.designingCount || 0) - (d.overdueWarningCount || 0))
}

function barPercent(count: number) {
  return `${Math.min(100, Math.round((count / maxDesignerTotal.value) * 100))}%`
}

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
      videoElRef.value.play?.().catch(() => {})
    }
    return
  }
  currentVideoIndex.value = (currentVideoIndex.value + 1) % videos.value.length
}

function toggleVideoMute() {
  videoMuted.value = !videoMuted.value
}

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

// ==================== 自动平滑滚动 ====================

const workloadScrollRef = ref<HTMLElement | null>(null)
const priorityScrollRef = ref<HTMLElement | null>(null)
const errorScrollRef = ref<HTMLElement | null>(null)
const pauseWorkloadScroll = ref(false)
const pausePriorityScroll = ref(false)
const pauseErrorScroll = ref(false)

function tickAutoScroll(el: HTMLElement | null, paused: boolean) {
  if (!el || paused) return
  if (el.scrollHeight <= el.clientHeight + 2) return
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
    el.scrollTop = 0
  } else {
    el.scrollTop += 1
  }
}

// ==================== 数据拉取与定时轮询 ====================

let overviewTimer: number | null = null
let contentTimer: number | null = null
let clockTimer: number | null = null
let noticeTimer: number | null = null
let scrollTimer: number | null = null

async function fetchOverview() {
  try {
    const res = await getDesignScreenOverview({ priorityLimit: 30, pressureChartLimit: 8 })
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

function avatarColor(idx: number) {
  return AVATAR_COLORS[idx % AVATAR_COLORS.length]
}

function formatHours(val?: number | null) {
  if (val == null || Number.isNaN(Number(val))) return '0.0'
  return Number(val).toFixed(1)
}

function formatPoints(val?: number | null) {
  if (val == null || Number.isNaN(Number(val))) return '0'
  const num = Number(val)
  return Number.isInteger(num) ? String(num) : num.toFixed(1)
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

function errorLevelClass(level: string) {
  if (level === '严重' || level === '重大') return 'lvl-tag--danger'
  if (level === '一般') return 'lvl-tag--warn'
  return 'lvl-tag--mild'
}

onMounted(() => {
  updateClock()
  fetchOverview()
  fetchContent()

  clockTimer = window.setInterval(updateClock, 1000)
  restartOverviewTimer()
  contentTimer = window.setInterval(fetchContent, 60_000)
  noticeTimer = window.setInterval(advanceNotice, 8000)
  scrollTimer = window.setInterval(() => {
    tickAutoScroll(workloadScrollRef.value, pauseWorkloadScroll.value)
    tickAutoScroll(priorityScrollRef.value, pausePriorityScroll.value)
    tickAutoScroll(errorScrollRef.value, pauseErrorScroll.value)
  }, 60)

  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  if (clockTimer) window.clearInterval(clockTimer)
  if (overviewTimer) window.clearInterval(overviewTimer)
  if (contentTimer) window.clearInterval(contentTimer)
  if (noticeTimer) window.clearInterval(noticeTimer)
  if (scrollTimer) window.clearInterval(scrollTimer)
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
  grid-template-columns: 1.52fr 0.72fr 0.86fr;
  gap: 10px;
}

.ds-col-left,
.ds-col-mid,
.ds-col-right {
  min-height: 0;
  display: flex;
  flex-direction: column;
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

.ds-pressure-card .ds-card__en {
  display: none;
}

.accent-bar {
  width: 3px;
  height: 13px;
  border-radius: 2px;
  &--amber { background: var(--accent-amber); }
  &--teal { background: var(--accent-teal); }
  &--red { background: var(--accent-red); }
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
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
}

.mini-bars {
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
    &:nth-child(1) { height: 5px; }
    &:nth-child(2) { height: 9px; }
    &:nth-child(3) { height: 7px; }
    &:nth-child(4) { height: 13px; }
    &:nth-child(5) { height: 10px; }
  }
}

/* ==================== 左下：设计师负载与延期预警 ==================== */
.ds-workload-card {
  flex: 1;
}

.wl-table-head,
.wl-row {
  display: grid;
  grid-template-columns: 155px 76px 76px 110px 1fr;
  align-items: center;
  gap: 8px;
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
  &::-webkit-scrollbar { display: none; }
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

  &.is-on { background: #22c55e; }
  &.is-off { background: #64748b; }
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
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-red);
}

.wl-bar-track {
  height: 6px;
  width: 100%;
  border-radius: 99px;
  background: var(--track-bg);
  display: flex;
  overflow: hidden;
  gap: 2px;
}

.wl-seg {
  height: 100%;
  border-radius: 99px;
  &--teal { background: var(--accent-teal); }
  &--amber { background: var(--accent-amber); }
  &--red { background: var(--accent-red); }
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

.fill-amber { background: var(--accent-amber); }
.fill-red { background: var(--accent-red); }
.fill-teal { background: var(--accent-teal); }

/* ==================== 中下：订单优先级 ==================== */
.ds-priority-card {
  flex: 1;
}

.priority-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 7px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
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
  &--red { background: rgba(239, 68, 68, 0.18); color: var(--accent-red); }
  &--amber { background: rgba(245, 158, 11, 0.18); color: var(--accent-amber); }
  &--teal { background: rgba(13, 148, 136, 0.16); color: var(--accent-teal); }
  &--blue { background: rgba(37, 99, 235, 0.16); color: var(--accent-blue); }
  &--slate { background: rgba(100, 116, 139, 0.18); color: var(--text-secondary); }
}

/* ==================== 右上：设计师压力分布 ==================== */
.ds-pressure-card {
  flex: 1.05;
}

.pressure-online-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.pressure-online-num {
  font-size: 28px;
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

.pressure-bars {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 5px;
}

.pbar-row {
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
  &--teal { background: var(--accent-teal); }
  &--amber { background: var(--accent-amber); }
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
  &--teal { background: var(--accent-teal); }
  &--amber { background: var(--accent-amber); }
}

/* ==================== 右下：16:9 教学视频 ==================== */
.ds-video-card {
  flex: 0.95;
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
  aspect-ratio: 16 / 9;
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
  object-fit: cover;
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

/* ==================== 下半区：本月设计师出错记录 ==================== */
.ds-error-card {
  flex: 0.88;
}

.err-table-head,
.err-row {
  display: grid;
  grid-template-columns: 42px 96px 68px 110px 135px 68px 86px 1.6fr 68px 52px 96px 68px 1.1fr;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
}

.err-table-head {
  flex: 0 0 28px;
  font-size: 11px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
}

.err-table-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}

.err-row {
  min-height: 30px;
  font-size: 12px;
  border-bottom: 1px solid var(--border-subtle);

  &:hover {
    background: var(--bg-card-hover);
  }
}

.lvl-tag {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  &--mild { background: rgba(16, 185, 129, 0.16); color: var(--accent-teal); }
  &--warn { background: rgba(245, 158, 11, 0.16); color: var(--accent-amber); }
  &--danger { background: rgba(239, 68, 68, 0.18); color: var(--accent-red); }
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

  &--regulation { background: rgba(239, 68, 68, 0.16); color: var(--accent-red); }
  &--training { background: rgba(16, 185, 129, 0.16); color: var(--accent-teal); }
  &--knowledge { background: rgba(37, 99, 235, 0.16); color: var(--accent-blue); }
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
  from { width: 0%; }
  to { width: 100%; }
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
  &--blue { background: var(--accent-blue); }
  &--amber { background: var(--accent-amber); }
  &--teal { background: var(--accent-teal); }
  &--indigo { background: #818cf8; }
  &--red { background: var(--accent-red); }
}

.text-amber { color: var(--accent-amber); }
.text-danger { color: var(--accent-red); }
.text-teal { color: var(--accent-teal); }
.strong-text { font-weight: 600; }
.muted-dash, .muted-num { color: var(--text-muted); }
.mono-text { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }
.ellipsis { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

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
