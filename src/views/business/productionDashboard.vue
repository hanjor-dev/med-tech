<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  getProductionScreenOverview,
  type ProductionScreenOverviewVO,
  type ProductionTimeRange,
} from '@/api/production'

/* ── Time tabs ─────────────────────────────────────────────── */
const activeTab = ref<ProductionTimeRange>('today')
const timeTabs: Array<{ key: ProductionTimeRange; label: string }> = [
  { key: 'today', label: '今日' },
  { key: 'week', label: '本周' },
  { key: 'month', label: '本月' },
  { key: 'year', label: '本年' },
]

/* ── Clock ─────────────────────────────────────────────────── */
const currentTime = ref('')
const currentDate = ref('')

const updateClock = () => {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  currentTime.value = `${hours}:${minutes}:${seconds}`

  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = now.getDate()
  currentDate.value = `${year}年${month}月${day}日`
}

let clockTimer: ReturnType<typeof setInterval> | null = null

/* ── 接口数据 ──────────────────────────────────────────────── */
const emptyOverview = (): ProductionScreenOverviewVO => ({
  serverTime: '',
  refreshIntervalSeconds: 30,
  stats: {
    totalOrders: 0,
    urgentOrders: 0,
    totalProducts: 0,
    completionRate: 0,
    changes: {},
  },
  todayStats: {
    todayOrders: 0,
    completed: 0,
    inProgress: 0,
    urgent: 0,
    changes: {},
  },
  processSteps: [],
  dayCapacity: [],
  deviceSummary: { online: 0, running: 0, offline: 0 },
  centers: [],
  orderDistribution: { total: 0, medicalCount: 0, nonMedicalCount: 0, medical: 0, nonMedical: 0 },
  coreMetrics: [],
  workOrders: [],
})

const overview = ref<ProductionScreenOverviewVO>(emptyOverview())
const refreshSeconds = ref(30)
const loading = ref(false)

const stats = computed(() => overview.value.stats)
const todayStats = computed(() => overview.value.todayStats)
const processSteps = computed(() => overview.value.processSteps)
const dayCapacity = computed(() => overview.value.dayCapacity)
const deviceSummary = computed(() => overview.value.deviceSummary)
const centers = computed(() => overview.value.centers)
const orderDistribution = computed(() => overview.value.orderDistribution)
const coreMetrics = computed(() => overview.value.coreMetrics)
const workOrders = computed(() => overview.value.workOrders)

/** 环比变化：正数向上、负数向下 */
const changeDirection = (value?: number) => {
  if (!value) return 'flat'
  return value > 0 ? 'up' : 'down'
}

const changeArrow = (value?: number) => {
  if (!value) return '−'
  return value > 0 ? '↑' : '↓'
}

const changeText = (value?: number, withPercent = true) => {
  const abs = Math.abs(value ?? 0)
  return withPercent ? `${abs}%` : `${abs}`
}

/* ── 订单类型环形图 ────────────────────────────────────────── */
// r = 70，周长约 439.8
const DONUT_CIRCUMFERENCE = 2 * Math.PI * 70

const medicalDash = computed(() => {
  const pct = Math.max(0, Math.min(100, orderDistribution.value.medical || 0))
  const len = (DONUT_CIRCUMFERENCE * pct) / 100
  return `${len} ${DONUT_CIRCUMFERENCE - len}`
})

const nonMedicalOffset = computed(() => {
  const pct = Math.max(0, Math.min(100, orderDistribution.value.medical || 0))
  return -(DONUT_CIRCUMFERENCE * pct) / 100
})

const nonMedicalDash = computed(() => {
  const pct = Math.max(0, Math.min(100, orderDistribution.value.nonMedical || 0))
  const len = (DONUT_CIRCUMFERENCE * pct) / 100
  return `${len} ${DONUT_CIRCUMFERENCE - len}`
})

/* ── 数据请求、轮询与后台配置驱动自动切换 ──────────────────── */
let refreshTimer: ReturnType<typeof setInterval> | null = null
let autoSwitchTimer: ReturnType<typeof setInterval> | null = null
const autoSwitchEnabled = ref(false)
const autoSwitchIntervalSeconds = ref(30)
let initializedFromServerConfig = false
let lastServerDefaultRange: ProductionTimeRange | null = null

function syncAutoSwitchTimer() {
  if (autoSwitchTimer) {
    clearInterval(autoSwitchTimer)
    autoSwitchTimer = null
  }
  if (!autoSwitchEnabled.value) return
  const intervalMs = Math.max(5, autoSwitchIntervalSeconds.value) * 1000
  autoSwitchTimer = setInterval(() => {
    const idx = timeTabs.findIndex(t => t.key === activeTab.value)
    const nextTab = timeTabs[(idx + 1) % timeTabs.length]
    activeTab.value = nextTab.key
    fetchOverview(true)
  }, intervalMs)
}

async function fetchOverview(useExplicitTab = false) {
  if (loading.value) return
  loading.value = true
  try {
    const res = await getProductionScreenOverview({
      timeRange: useExplicitTab || initializedFromServerConfig ? activeTab.value : undefined,
      workOrderLimit: 10,
    })
    if (res) {
      overview.value = res
      const interval = res.refreshIntervalSeconds
      if (interval && interval >= 5 && interval !== refreshSeconds.value) {
        refreshSeconds.value = interval
        restartRefreshTimer()
      }

      const serverDefault = res.defaultTimeRange
      const serverAutoSwitch = Boolean(res.autoSwitchEnabled)
      const serverSwitchInterval = res.autoSwitchIntervalSeconds && res.autoSwitchIntervalSeconds >= 5
        ? res.autoSwitchIntervalSeconds
        : 30

      if (!initializedFromServerConfig) {
        initializedFromServerConfig = true
        if (serverDefault) {
          activeTab.value = serverDefault
          lastServerDefaultRange = serverDefault
        }
        autoSwitchEnabled.value = serverAutoSwitch
        autoSwitchIntervalSeconds.value = serverSwitchInterval
        syncAutoSwitchTimer()
      } else {
        const autoConfigChanged =
          serverAutoSwitch !== autoSwitchEnabled.value ||
          serverSwitchInterval !== autoSwitchIntervalSeconds.value
        if (autoConfigChanged) {
          autoSwitchEnabled.value = serverAutoSwitch
          autoSwitchIntervalSeconds.value = serverSwitchInterval
          syncAutoSwitchTimer()
        }
        // 后台修改了默认维度且未开启自动切换时，自动跟随后台配置重新查询
        if (!serverAutoSwitch && serverDefault && serverDefault !== lastServerDefaultRange) {
          lastServerDefaultRange = serverDefault
          if (activeTab.value !== serverDefault) {
            activeTab.value = serverDefault
            loading.value = false
            await fetchOverview(true)
            return
          }
        }
      }
    }
  } catch {
    // 大屏常亮，静默重试不弹窗
  } finally {
    loading.value = false
  }
}

function restartRefreshTimer() {
  if (refreshTimer) clearInterval(refreshTimer)
  refreshTimer = setInterval(() => fetchOverview(true), refreshSeconds.value * 1000)
}

/* ── 无缝平滑滚动（rAF + GPU translate3d，零掉帧） ────────────── */
function createSeamlessScroller(gapPx: number, speedPxPerSec = 22) {
  const viewportRef = ref<HTMLElement | null>(null)
  const trackRef = ref<HTMLElement | null>(null)
  const primaryRef = ref<HTMLElement | null>(null)
  const shouldScroll = ref(false)
  let paused = false
  let offsetY = 0
  let cycleHeight = 0
  let observer: ResizeObserver | null = null

  const applyTransform = () => {
    const el = trackRef.value
    if (el) el.style.transform = `translate3d(0, -${offsetY.toFixed(2)}px, 0)`
  }

  const measure = () => {
    const viewport = viewportRef.value
    const primary = primaryRef.value
    if (!viewport || !primary) {
      shouldScroll.value = false
      cycleHeight = 0
      offsetY = 0
      applyTransform()
      return
    }
    const canScroll = primary.offsetHeight > viewport.clientHeight + 4
    shouldScroll.value = canScroll
    if (canScroll) {
      cycleHeight = primary.offsetHeight + gapPx
      if (offsetY >= cycleHeight) offsetY = offsetY % cycleHeight
    } else {
      cycleHeight = 0
      offsetY = 0
    }
    applyTransform()
  }

  const step = (dtMs: number) => {
    if (!shouldScroll.value || paused || cycleHeight <= 0) return
    offsetY += (speedPxPerSec * dtMs) / 1000
    if (offsetY >= cycleHeight) offsetY -= cycleHeight
    applyTransform()
  }

  const onWheel = (e: WheelEvent) => {
    if (!shouldScroll.value || cycleHeight <= 0) return
    offsetY = (offsetY + e.deltaY) % cycleHeight
    if (offsetY < 0) offsetY += cycleHeight
    applyTransform()
  }

  const setPaused = (val: boolean) => {
    paused = val
  }

  const attachObserver = () => {
    if (typeof ResizeObserver === 'undefined') return
    if (!observer) observer = new ResizeObserver(() => measure())
    if (viewportRef.value) observer.observe(viewportRef.value)
    if (primaryRef.value) observer.observe(primaryRef.value)
  }

  const dispose = () => {
    observer?.disconnect()
    observer = null
  }

  return { viewportRef, trackRef, primaryRef, shouldScroll, measure, step, onWheel, setPaused, attachObserver, dispose }
}

const deviceScroller = createSeamlessScroller(10, 22)
const workOrderScroller = createSeamlessScroller(8, 22)
let scrollRafId: number | null = null
let lastFrameTs = 0

function tickScrollers(ts: number) {
  if (lastFrameTs > 0) {
    const dt = Math.min(ts - lastFrameTs, 50)
    deviceScroller.step(dt)
    workOrderScroller.step(dt)
  }
  lastFrameTs = ts
  scrollRafId = window.requestAnimationFrame(tickScrollers)
}

watch(centers, () => {
  nextTick(() => {
    deviceScroller.measure()
    deviceScroller.attachObserver()
  })
})

watch(workOrders, () => {
  nextTick(() => {
    workOrderScroller.measure()
    workOrderScroller.attachObserver()
  })
})

/* ── 全屏切换 ──────────────────────────────────────────────── */
const isFullscreen = ref(false)

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {})
  } else {
    document.exitFullscreen?.().catch(() => {})
  }
}

const onFullscreenChange = () => {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

/* ── Lifecycle ─────────────────────────────────────────────── */
onMounted(() => {
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
  fetchOverview()
  restartRefreshTimer()
  nextTick(() => {
    deviceScroller.measure()
    deviceScroller.attachObserver()
    workOrderScroller.measure()
    workOrderScroller.attachObserver()
  })
  lastFrameTs = 0
  scrollRafId = window.requestAnimationFrame(tickScrollers)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
  if (refreshTimer) clearInterval(refreshTimer)
  if (autoSwitchTimer) clearInterval(autoSwitchTimer)
  if (scrollRafId != null) window.cancelAnimationFrame(scrollRafId)
  deviceScroller.dispose()
  workOrderScroller.dispose()
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})

/* ── Tab handler ────────────────────────────────────────────── */
const selectTab = (key: ProductionTimeRange) => {
  if (activeTab.value === key) return
  activeTab.value = key
  if (autoSwitchEnabled.value) {
    syncAutoSwitchTimer()
  }
  fetchOverview(true)
}
</script>

<template>
  <div class="dashboard-page">
    <div class="dashboard-bg" />
    <div class="grid-lines" />

    <div class="dashboard-container">
      <!-- Header -->
      <header class="header">
        <div class="header-left">
          <div class="logo">CT</div>
          <div class="header-title">
            <h1>生产监控中心</h1>
            <p>CTSS PRODUCTION MONITORING CENTER</p>
          </div>
        </div>

        <div class="header-center">
          <button v-for="tab in timeTabs" :key="tab.key" class="time-tab" :class="{ active: activeTab === tab.key }"
            @click="selectTab(tab.key)">
            {{ tab.label }}
          </button>
        </div>

        <div class="header-right">
          <div class="live-indicator">
            <span class="live-dot" />
            <span class="live-text">实时监控 · {{ refreshSeconds }}s</span>
          </div>
          <button
            type="button"
            class="fullscreen-btn"
            :title="isFullscreen ? '退出全屏' : '全屏展示'"
            @click="toggleFullscreen"
          >
            {{ isFullscreen ? '退出全屏' : '全屏' }}
          </button>
          <div class="time-display">
            <div class="current-time">{{ currentTime }}</div>
            <div class="current-date">{{ currentDate }}</div>
          </div>
        </div>
      </header>

      <!-- Main content -->
      <div class="main-content">
        <!-- Left panel -->
        <div class="left-panel">
          <!-- Production overview -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">
                生产概览
              </div>
              <span class="card-badge">实时</span>
            </div>
            <div class="stat-grid">
              <div class="stat-item">
                <div class="stat-value">{{ stats.totalOrders.toLocaleString() }}</div>
                <div class="stat-label">工单总数</div>
                <div class="stat-change" :class="changeDirection(stats.changes.totalOrders)">
                  <span>{{ changeArrow(stats.changes.totalOrders) }}</span>
                  {{ changeText(stats.changes.totalOrders) }}
                </div>
              </div>
              <div class="stat-item urgent">
                <div class="stat-value">{{ stats.urgentOrders }}</div>
                <div class="stat-label">紧急工单</div>
                <div class="stat-change" :class="changeDirection(stats.changes.urgentOrders)">
                  <span>{{ changeArrow(stats.changes.urgentOrders) }}</span>
                  {{ changeText(stats.changes.urgentOrders) }}
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ stats.totalProducts.toLocaleString() }}</div>
                <div class="stat-label">产品总数</div>
                <div class="stat-change" :class="changeDirection(stats.changes.totalProducts)">
                  <span>{{ changeArrow(stats.changes.totalProducts) }}</span>
                  {{ changeText(stats.changes.totalProducts) }}
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ stats.completionRate }}%</div>
                <div class="stat-label">完成率</div>
                <div class="stat-change" :class="changeDirection(stats.changes.completionRate)">
                  <span>{{ changeArrow(stats.changes.completionRate) }}</span>
                  {{ changeText(stats.changes.completionRate) }}
                </div>
              </div>
            </div>
          </div>

          <!-- National device status -->
          <div class="card device-card">
            <div class="card-header">
              <div class="card-title">全国设备状态</div>
              <div class="device-summary">
                <span class="summary-item online">在线 {{ deviceSummary.online }}</span>
                <span class="summary-item running">运行 {{ deviceSummary.running }}</span>
                <span class="summary-item offline">离线 {{ deviceSummary.offline }}</span>
              </div>
            </div>

            <div
              :ref="el => (deviceScroller.viewportRef.value = el as HTMLElement | null)"
              class="device-center-grid"
              @mouseenter="deviceScroller.setPaused(true)"
              @mouseleave="deviceScroller.setPaused(false)"
              @wheel.prevent="deviceScroller.onWheel"
            >
              <div
                :ref="el => (deviceScroller.trackRef.value = el as HTMLElement | null)"
                class="scroll-track scroll-track--device"
              >
                <div
                  :ref="el => (deviceScroller.primaryRef.value = el as HTMLElement | null)"
                  class="scroll-group scroll-group--device"
                >
                  <div v-for="center in centers" :key="center.centerId" class="device-center-card">
                    <div class="device-center-header">
                      <span class="device-center-name">{{ center.name }}</span>
                    </div>
                    <div class="device-center-devices">
                      <div v-for="device in center.devices" :key="device.deviceId" class="device-row">
                        <span class="device-row-status" :class="device.status" />
                        <span class="device-row-name">{{ device.name }}</span>
                        <span class="device-row-task">{{ device.task }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  v-if="deviceScroller.shouldScroll.value"
                  class="scroll-group scroll-group--device"
                  aria-hidden="true"
                >
                  <div v-for="center in centers" :key="`dup-${center.centerId}`" class="device-center-card">
                    <div class="device-center-header">
                      <span class="device-center-name">{{ center.name }}</span>
                    </div>
                    <div class="device-center-devices">
                      <div v-for="device in center.devices" :key="`dup-${device.deviceId}`" class="device-row">
                        <span class="device-row-status" :class="device.status" />
                        <span class="device-row-name">{{ device.name }}</span>
                        <span class="device-row-task">{{ device.task }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Center panel -->
        <div class="center-panel">
          <!-- Chart row -->
          <div class="chart-row">
            <!-- Today overview -->
            <div class="card chart-card">
              <div class="card-header">
                <div class="card-title">

                  今日概况
                </div>
                <span class="card-badge">实时</span>
              </div>
              <div class="stat-grid">
                <div class="stat-item">
                  <div class="stat-value">{{ todayStats.todayOrders }}</div>
                  <div class="stat-label">今日工单</div>
                  <div class="stat-change" :class="changeDirection(todayStats.changes.todayOrders)">
                    <span>{{ changeArrow(todayStats.changes.todayOrders) }}</span>
                    {{ changeText(todayStats.changes.todayOrders) }}
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ todayStats.completed }}</div>
                  <div class="stat-label">已完成</div>
                  <div class="stat-change" :class="changeDirection(todayStats.changes.completed)">
                    <span>{{ changeArrow(todayStats.changes.completed) }}</span>
                    {{ changeText(todayStats.changes.completed) }}
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ todayStats.inProgress }}</div>
                  <div class="stat-label">进行中</div>
                  <div class="stat-change" :class="changeDirection(todayStats.changes.inProgress)">
                    <span>{{ changeArrow(todayStats.changes.inProgress) }}</span>
                    {{ changeText(todayStats.changes.inProgress, false) }}
                  </div>
                </div>
                <div class="stat-item urgent">
                  <div class="stat-value">{{ todayStats.urgent }}</div>
                  <div class="stat-label">紧急工单</div>
                  <div class="stat-change" :class="changeDirection(todayStats.changes.urgent)">
                    <span>{{ changeArrow(todayStats.changes.urgent) }}</span>
                    {{ changeText(todayStats.changes.urgent, false) }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Daily capacity -->
            <div class="card chart-card">
              <div class="card-header">
                <div class="card-title">

                  每日产能趋势
                </div>
              </div>
              <div class="chart-container">
                <div class="bar-chart">
                  <div v-for="day in dayCapacity" :key="day.label" class="bar-item">
                    <div class="bar" :class="day.gradient" :style="{ height: day.height + 'px' }"
                      :data-value="day.value" />
                    <span class="bar-label">{{ day.label }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Process distribution -->
          <div class="card process-card">
            <div class="card-header">
              <div class="card-title">工序分布</div>
            </div>
            <div class="process-flow">
              <div v-for="step in processSteps" :key="step.name" class="process-step">
                <div class="process-icon-wrap" :class="step.iconClass">{{ step.icon }}</div>
                <div class="process-info">
                  <div class="process-name">{{ step.name }}</div>
                  <div class="process-count">{{ step.count }} 工单</div>
                  <div class="process-bar-wrap">
                    <div class="process-bar" :class="step.barClass" :style="{ width: step.percentage + '%' }" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right panel -->
        <div class="right-panel">
          <!-- Order type distribution -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">

                订单类型分布
              </div>
            </div>
            <div class="chart-container">
              <div class="donut-chart">
                <svg width="150" height="150" viewBox="0 0 180 180" class="donut-svg">
                  <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(59,130,246,0.08)" stroke-width="20" />
                  <circle cx="90" cy="90" r="70" fill="none" stroke="url(#grad1)" stroke-width="20"
                    :stroke-dasharray="medicalDash" stroke-linecap="round" />
                  <circle cx="90" cy="90" r="70" fill="none" stroke="url(#grad2)" stroke-width="20"
                    :stroke-dasharray="nonMedicalDash" :stroke-dashoffset="nonMedicalOffset" stroke-linecap="round" />
                  <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" style="stop-color:#3b82f6" />
                      <stop offset="100%" style="stop-color:#06b6d4" />
                    </linearGradient>
                    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" style="stop-color:#8b5cf6" />
                      <stop offset="100%" style="stop-color:#a78bfa" />
                    </linearGradient>
                  </defs>
                </svg>
                <div class="donut-center">
                  <div class="donut-value">{{ orderDistribution.total.toLocaleString() }}</div>
                  <div class="donut-label">总订单</div>
                </div>
              </div>
              <div class="donut-legend">
                <div class="legend-item">
                  <span class="legend-dot medical" />
                  <span class="legend-text">医疗器械 {{ orderDistribution.medical }}%</span>
                </div>
                <div class="legend-item">
                  <span class="legend-dot non-medical" />
                  <span class="legend-text">非医疗器械 {{ orderDistribution.nonMedical }}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Core metrics -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">

                核心指标
              </div>
            </div>
            <div class="metrics-grid">
              <div v-for="metric in coreMetrics" :key="metric.label" class="metric-item">
                <div class="metric-value" :class="metric.color">{{ metric.value }}</div>
                <div class="metric-label">{{ metric.label }}</div>
              </div>
            </div>
          </div>

          <!-- Real-time work orders -->
          <div class="card workorder-card">
            <div class="card-header">
              <div class="card-title">

                实时工单
              </div>
              <span class="card-badge">最新{{ workOrders.length }}条</span>
            </div>
            <div
              :ref="el => (workOrderScroller.viewportRef.value = el as HTMLElement | null)"
              class="workorder-list"
              @mouseenter="workOrderScroller.setPaused(true)"
              @mouseleave="workOrderScroller.setPaused(false)"
              @wheel.prevent="workOrderScroller.onWheel"
            >
              <div
                :ref="el => (workOrderScroller.trackRef.value = el as HTMLElement | null)"
                class="scroll-track scroll-track--workorder"
              >
                <div
                  :ref="el => (workOrderScroller.primaryRef.value = el as HTMLElement | null)"
                  class="scroll-group scroll-group--workorder"
                >
                  <div v-for="order in workOrders" :key="order.id" class="workorder-item" :class="{ urgent: order.urgent }">
                    <span v-if="order.urgent" class="urgent-tag">加急</span>
                    <div class="workorder-main">
                      <span class="workorder-id">{{ order.id }}</span>
                      <span class="workorder-meta">
                        <template v-if="order.productName">{{ order.productName }}</template>
                        <template v-if="order.productName && order.centerName"> · </template>
                        <template v-if="order.centerName">{{ order.centerName }}</template>
                      </span>
                    </div>
                    <span class="workorder-status" :class="order.statusClass">{{ order.status }}</span>
                  </div>
                </div>
                <div
                  v-if="workOrderScroller.shouldScroll.value"
                  class="scroll-group scroll-group--workorder"
                  aria-hidden="true"
                >
                  <div v-for="order in workOrders" :key="`dup-${order.id}`" class="workorder-item" :class="{ urgent: order.urgent }">
                    <span v-if="order.urgent" class="urgent-tag">加急</span>
                    <div class="workorder-main">
                      <span class="workorder-id">{{ order.id }}</span>
                      <span class="workorder-meta">
                        <template v-if="order.productName">{{ order.productName }}</template>
                        <template v-if="order.productName && order.centerName"> · </template>
                        <template v-if="order.centerName">{{ order.centerName }}</template>
                      </span>
                    </div>
                    <span class="workorder-status" :class="order.statusClass">{{ order.status }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 内网环境无法访问 Google Fonts，回退到本地字体 */

/* Variables */
.dashboard-page {
  --bg-primary: #f0f4f8;
  --bg-secondary: #e2e8f0;
  --bg-card: rgba(255, 255, 255, 0.95);
  --border-color: rgba(59, 130, 246, 0.2);
  --accent-blue: #2563eb;
  --accent-cyan: #0891b2;
  --accent-purple: #7c3aed;
  --accent-green: #059669;
  --accent-yellow: #d97706;
  --accent-orange: #ea580c;
  --accent-red: #dc2626;
  --text-primary: #1e293b;
  --text-secondary: #475569;
  --text-muted: #64748b;
  --glow-blue: rgba(59, 130, 246, 0.2);
  --glow-cyan: rgba(6, 182, 212, 0.2);
}

/* Background */
.dashboard-page {
  width: 100%;
  max-height: 100vh;
  font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
}

.dashboard-bg {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(ellipse at 15% 15%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 85% 85%, rgba(6, 182, 212, 0.06) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(139, 92, 246, 0.04) 0%, transparent 60%),
    linear-gradient(180deg, #f0f4f8 0%, #e2e8f0 100%);
  z-index: -1;
}

.dashboard-bg::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at 1px 1px, rgba(0, 0, 0, 0.02) 1px, transparent 0);
  background-size: 40px 40px;
}

.grid-lines {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(59, 130, 246, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(59, 130, 246, 0.03) 1px, transparent 1px);
  background-size: 80px 80px;
  pointer-events: none;
  z-index: -1;
}

/* Container */
.dashboard-container {
  padding: 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 100vh;
}

/* Header */
.header {
  height: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  backdrop-filter: blur(20px);
  position: relative;
  flex-shrink: 0;
}

.header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--accent-blue), var(--accent-cyan), var(--accent-purple));
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-weight: 700;
  font-size: 18px;
  box-shadow: 0 0 20px var(--glow-blue);
}

.header-title h1 {
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: linear-gradient(90deg, var(--accent-blue), var(--accent-cyan));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-title p {
  font-size: 13px;
  color: var(--text-muted);
  letter-spacing: 0.15em;
}

.header-center {
  display: flex;
  gap: 8px;
}

.time-tab {
  padding: 8px 22px;
  background: rgba(59, 130, 246, 0.08);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.time-tab.active {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
  border-color: transparent;
  color: white;
  box-shadow: 0 0 15px var(--glow-blue);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.fullscreen-btn {
  padding: 6px 14px;
  background: rgba(59, 130, 246, 0.08);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
}

.fullscreen-btn:hover {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
  border-color: transparent;
  color: #fff;
  box-shadow: 0 0 12px var(--glow-blue);
}

.live-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.25);
  border-radius: 16px;
}

.live-dot {
  width: 7px;
  height: 7px;
  background: var(--accent-red);
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {

  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: 0.5;
    transform: scale(1.2);
  }
}

.live-text {
  font-size: 11px;
  color: var(--accent-red);
  font-weight: 500;
}

.time-display {
  text-align: right;
}

.current-time {
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
}

.current-date {
  font-size: 11px;
  color: var(--text-muted);
}

/* Main content */
.main-content {
  flex: 1;
  display: grid;
  grid-template-columns: 400px 2fr 1fr;
  gap: 16px;
  min-height: 0;
}

/* Left panel */
.left-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

/* Card */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.card-title {
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: 0.08em;
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-title-icon {
  width: 4px;
  height: 16px;
  background: linear-gradient(180deg, var(--accent-blue), var(--accent-cyan));
  border-radius: 2px;
}

.card-badge {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(59, 130, 246, 0.12);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--accent-blue);
}

/* Stat grid */
.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.stat-item {
  background: rgba(59, 130, 246, 0.06);
  border: 1px solid rgba(59, 130, 246, 0.15);
  border-radius: 10px;
  padding: 16px 12px;
  text-align: center;
  transition: all 0.3s;
  cursor: pointer;
}

.stat-item:hover {
  background: rgba(59, 130, 246, 0.1);
  border-color: var(--accent-blue);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.12);
}

.stat-item.urgent {
  background: rgba(239, 68, 68, 0.06);
  border-color: rgba(239, 68, 68, 0.2);
}

.stat-item.urgent:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: var(--accent-red);
  box-shadow: 0 6px 16px rgba(239, 68, 68, 0.15);
}

.stat-value {
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 36px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
}

.stat-item.urgent .stat-value {
  background: linear-gradient(135deg, var(--accent-red), var(--accent-orange));
  -webkit-background-clip: text;
  background-clip: text;
}

.stat-label {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 4px;
}

.stat-change {
  font-size: 12px;
  margin-top: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
}

.stat-change.up {
  color: var(--accent-green);
}

.stat-change.down {
  color: var(--accent-red);
}

/* Process flow */
.process-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-color: rgba(59, 130, 246, 0.35);
  box-shadow: 0 6px 26px rgba(59, 130, 246, 0.12);
}

.process-card .card-title {
  font-size: 18px;
}

.process-flow {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px 24px;
  flex: 1;
  align-content: center;
}

.process-step {
  display: flex;
  align-items: center;
  gap: 12px;
}

.process-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.process-icon-wrap.printing {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(59, 130, 246, 0.08));
  border: 1px solid rgba(59, 130, 246, 0.25);
  color: var(--accent-blue);
}

.process-icon-wrap.post {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.08));
  border: 1px solid rgba(245, 158, 11, 0.25);
  color: var(--accent-yellow);
}

.process-icon-wrap.qc {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.08));
  border: 1px solid rgba(139, 92, 246, 0.25);
  color: var(--accent-purple);
}

.process-icon-wrap.pack {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(16, 185, 129, 0.08));
  border: 1px solid rgba(16, 185, 129, 0.25);
  color: var(--accent-green);
}

.process-icon-wrap.storage {
  background: linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(6, 182, 212, 0.08));
  border: 1px solid rgba(6, 182, 212, 0.25);
  color: var(--accent-cyan);
}

.process-info {
  flex: 1;
  min-width: 0;
}

.process-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary);
}

.process-count {
  font-size: 11px;
  color: var(--text-muted);
}

.process-bar-wrap {
  flex: 1;
  height: 5px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 6px;
}

.process-bar {
  height: 100%;
  border-radius: 2px;
  transition: width 1s ease;
  position: relative;
}

.process-bar::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 15px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25));
}

.process-bar.blue {
  background: linear-gradient(90deg, var(--accent-blue), var(--accent-cyan));
}

.process-bar.yellow {
  background: linear-gradient(90deg, var(--accent-yellow), var(--accent-orange));
}

.process-bar.purple {
  background: linear-gradient(90deg, var(--accent-purple), #a78bfa);
}

.process-bar.green {
  background: linear-gradient(90deg, var(--accent-green), #34d399);
}

.process-bar.cyan {
  background: linear-gradient(90deg, var(--accent-cyan), #22d3ee);
}

/* Center panel */
.center-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  flex-shrink: 0;
}

.chart-card {
  height: 315px;
}

.chart-container {
  height: calc(100% - 50px);
  position: relative;
}

/* Bar chart */
.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 100%;
  padding: 10px 20px;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.bar {
  width: 28px;
  border-radius: 3px 3px 0 0;
  position: relative;
}

.bar::before {
  content: attr(data-value);
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
}

.bar.blue {
  background: linear-gradient(180deg, #3b82f6, #1d4ed8);
}

.bar.cyan {
  background: linear-gradient(180deg, #06b6d4, #0891b2);
}

.bar.purple {
  background: linear-gradient(180deg, #8b5cf6, #7c3aed);
}

.bar-label {
  font-size: 11px;
  color: var(--text-muted);
}

/* Device card */
.device-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.device-summary {
  display: flex;
  gap: 10px;
}

.summary-item {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 8px;
  font-weight: 500;
}

.summary-item.online {
  background: rgba(16, 185, 129, 0.1);
  color: var(--accent-green);
}

.summary-item.running {
  background: rgba(245, 158, 11, 0.1);
  color: var(--accent-yellow);
}

.summary-item.offline {
  background: rgba(239, 68, 68, 0.1);
  color: var(--accent-red);
}

.device-center-grid {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.scroll-track {
  display: flex;
  flex-direction: column;
  will-change: transform;
  backface-visibility: hidden;
}

.scroll-track--device,
.scroll-group--device {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.scroll-track--workorder,
.scroll-group--workorder {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.device-center-card {
  background: rgba(59, 130, 246, 0.03);
  border: 1px solid rgba(59, 130, 246, 0.08);
  border-radius: 8px;
  padding: 12px;
}

.device-center-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.device-center-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
}

.device-center-badge {
  font-size: 9px;
  padding: 2px 6px;
  border-radius: 8px;
  font-weight: 500;
}

.device-center-badge.online {
  background: rgba(16, 185, 129, 0.12);
  color: var(--accent-green);
}

.device-center-badge.warning {
  background: rgba(245, 158, 11, 0.12);
  color: var(--accent-yellow);
}

.device-center-badge.error {
  background: rgba(239, 68, 68, 0.12);
  color: var(--accent-red);
}

.device-center-devices {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.device-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.device-row-status {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.device-row-status.online {
  background: var(--accent-green);
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.5);
}

.device-row-status.busy {
  background: var(--accent-yellow);
  box-shadow: 0 0 6px rgba(245, 158, 11, 0.5);
  animation: pulse 1.5s infinite;
}

.device-row-status.offline {
  background: var(--accent-red);
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.5);
}

.device-row-status.idle {
  background: var(--text-muted);
}

.device-row-name {
  flex: 1;
  color: var(--text-secondary);
}

.device-row-task {
  color: var(--text-muted);
  font-size: 10px;
}

.center-alerts {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(59, 130, 246, 0.1);
}

.center-alert-title {
  font-size: 11px;
  font-weight: 500;
  color: var(--accent-red);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.center-alert-title::before {
  content: '!';
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  background: rgba(239, 68, 68, 0.15);
  border-radius: 3px;
  font-size: 10px;
}

.center-alert-item {
  font-size: 10px;
  color: var(--text-muted);
  padding: 4px 0;
  display: flex;
  gap: 6px;
}

.center-alert-item span:first-child {
  color: var(--accent-yellow);
}

/* Right panel */
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

/* Donut chart */
.donut-chart {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.donut-svg {
  transform: rotate(-90deg);
}

.donut-center {
  position: absolute;
  text-align: center;
}

.donut-value {
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
}

.donut-label {
  font-size: 11px;
  color: var(--text-muted);
}

.donut-legend {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.legend-dot.medical {
  background: linear-gradient(135deg, #3b82f6, #06b6d4);
}

.legend-dot.non-medical {
  background: linear-gradient(135deg, #8b5cf6, #a78bfa);
}

.legend-text {
  font-size: 11px;
  color: var(--text-muted);
}

/* Metrics grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.metric-item {
  text-align: center;
  padding: 10px 6px;
  background: rgba(59, 130, 246, 0.04);
  border-radius: 8px;
}

.metric-value {
  font-family: 'Rajdhani', 'Segoe UI', 'Arial', sans-serif;
  font-size: 24px;
  font-weight: 700;
}

.metric-value.blue {
  color: var(--accent-blue);
}

.metric-value.cyan {
  color: var(--accent-cyan);
}

.metric-value.green {
  color: var(--accent-green);
}

.metric-value.purple {
  color: var(--accent-purple);
}

.metric-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 3px;
}

/* Workorder card */
.workorder-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.workorder-list {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.workorder-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: rgba(59, 130, 246, 0.06);
  border: 1px solid rgba(59, 130, 246, 0.12);
  border-radius: 8px;
}

.workorder-item.urgent {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.2);
}

.urgent-tag {
  font-size: 11px;
  padding: 3px 6px;
  background: rgba(239, 68, 68, 0.15);
  border-radius: 4px;
  color: var(--accent-red);
  font-weight: 600;
}

.workorder-id {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}

.workorder-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.workorder-meta {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.workorder-status {
  font-size: 12px;
  font-weight: 500;
}

.workorder-status.blue {
  color: var(--accent-blue);
}

.workorder-status.yellow {
  color: var(--accent-yellow);
}

.workorder-status.purple {
  color: var(--accent-purple);
}

.workorder-status.green {
  color: var(--accent-green);
}

.workorder-status.cyan {
  color: var(--accent-cyan);
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 3px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 2px;
}

::-webkit-scrollbar-thumb {
  background: rgba(59, 130, 246, 0.25);
  border-radius: 2px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(59, 130, 246, 0.4);
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card {
  animation: fadeInUp 0.6s ease forwards;
}

.left-panel .card:nth-child(1) {
  animation-delay: 0.1s;
}

.left-panel .card:nth-child(2) {
  animation-delay: 0.2s;
}

.center-panel .card:nth-child(1) {
  animation-delay: 0.3s;
}

.center-panel .card:nth-child(2) {
  animation-delay: 0.4s;
}

.right-panel .card:nth-child(1) {
  animation-delay: 0.2s;
}

.right-panel .card:nth-child(2) {
  animation-delay: 0.3s;
}

.right-panel .card:nth-child(3) {
  animation-delay: 0.4s;
}
</style>
