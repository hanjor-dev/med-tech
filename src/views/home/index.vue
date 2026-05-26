<template>
  <div class="screen">
    <!-- 背景网格 -->
    <div class="bg-grid" />
    <!-- 扫描线 -->
    <div class="scan-line" />

    <!-- 顶部标题栏 -->
    <header class="screen-header">
      <div class="header-side">
        <div class="status-dot" /><span class="header-time">{{ currentTime }}</span>
      </div>
      <div class="header-center">
        <div class="title-deco left" />
        <h1 class="header-title">医 工 宝 数 据 看 板</h1>
        <div class="title-deco right" />
      </div>
      <div class="header-side header-right">
        <el-radio-group v-model="timeRange" size="small" @change="load">
          <el-radio-button value="today">今日</el-radio-button>
          <el-radio-button value="week">本周</el-radio-button>
          <el-radio-button value="month">本月</el-radio-button>
          <el-radio-button value="quarter">本季度</el-radio-button>
          <el-radio-button value="year">本年</el-radio-button>
        </el-radio-group>
        <el-button :icon="Refresh" :loading="loading" circle size="small" class="refresh-btn" @click="load" />
        <el-button :icon="isFullscreen ? Aim : FullScreen" circle size="small" class="refresh-btn" @click="toggleFullscreen" />
      </div>
    </header>

    <!-- 数据卡片行 -->
    <div class="cards-row">
      <div v-for="card in data.cards" :key="card.key" class="stat-card" @click="card.link && $router.push(card.link)">
        <div class="corner tl" /><div class="corner tr" /><div class="corner bl" /><div class="corner br" />
        <div class="stat-label">{{ card.title }}</div>
        <div class="stat-value">
          {{ card.value }}<span v-if="card.unit" class="stat-unit">{{ card.unit }}</span>
        </div>
        <div v-if="card.change" class="stat-change" :class="card.trend">
          <el-icon v-if="card.trend === 'up'"><CaretTop /></el-icon>
          <el-icon v-else-if="card.trend === 'down'"><CaretBottom /></el-icon>
          {{ card.change }}
        </div>
        <div class="card-shine" />
      </div>
    </div>

    <!-- 图表 + 待办区 -->
    <div class="main-grid">
      <ChartContainer v-for="chart in data.charts" :key="chart.key" :chart="chart" class="chart-cell" />
      <div class="side-panel">
        <TodoList :todos="data.todos" />
        <div class="quick-panel">
          <div class="panel-title"><span class="title-icon">▶</span> 快捷操作</div>
          <div class="quick-btns">
            <button v-for="btn in quickActions" :key="btn.label" class="quick-btn" @click="btn.link && $router.push(btn.link)">
              {{ btn.label }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Refresh, CaretTop, CaretBottom, FullScreen, Aim } from '@element-plus/icons-vue'
import { useUserInfo } from '@/stores/userInfo'
import { type DashboardVO, type DashboardQuery } from '@/api/dashboard'
import { getMockDashboard } from './mock'
import ChartContainer from './components/ChartContainer.vue'
import TodoList from './components/TodoList.vue'

const userStore = useUserInfo()
const roleCode = computed(() => userStore.userInfos.roleCode ?? 'generic')
const timeRange = ref<DashboardQuery['timeRange']>('month')
const loading = ref(false)
const data = ref<DashboardVO>({ cards: [], charts: [], todos: [] })
const currentTime = ref('')

function updateTime() {
  currentTime.value = new Date().toLocaleString('zh-CN', { hour12: false })
}

const QUICK_ACTIONS: Record<string, { label: string; link?: string }[]> = {
  salesman:          [{ label: '新建订单', link: '/order/create' }, { label: '我的草稿', link: '/order/draft' }],
  area_manager:      [{ label: '审核订单', link: '/order/review' }, { label: '团队报表', link: '/report/team' }],
  designer:          [{ label: '开始设计', link: '/design' }, { label: '提交审核', link: '/design/submit' }],
  design_manager:    [{ label: '分配设计师', link: '/design/assign' }, { label: '审核工单', link: '/design/review' }],
  production:        [{ label: '开始生产', link: '/manufacture' }, { label: '提交质检', link: '/manufacture/submit' }],
  production_manager:[{ label: '分配生产员', link: '/manufacture/assign' }, { label: '质检审核', link: '/quality' }],
  quality:           [{ label: '开始质检', link: '/quality' }, { label: '质量报表', link: '/report/quality' }],
  warehouse:         [{ label: '入库登记', link: '/warehouse/in' }, { label: '出库登记', link: '/warehouse/out' }],
  finance:           [{ label: '收款登记', link: '/finance/payment' }, { label: '财务报表', link: '/report/finance' }],
  company_admin:     [{ label: '综合报表', link: '/report' }, { label: '异常订单', link: '/order/abnormal' }],
  super_admin:       [{ label: '系统配置', link: '/system/config' }, { label: '用户管理', link: '/system/user' }],
}
const quickActions = computed(() => QUICK_ACTIONS[roleCode.value] ?? [])

const isFullscreen = ref(false)

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

async function load() {
  loading.value = true
  try { data.value = getMockDashboard(roleCode.value, timeRange.value) }
  finally { loading.value = false }
}

let refreshTimer: ReturnType<typeof setInterval>
let clockTimer: ReturnType<typeof setInterval>
onMounted(() => {
  updateTime(); load()
  refreshTimer = setInterval(load, 300000)
  clockTimer = setInterval(updateTime, 1000)
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })
})
onUnmounted(() => { clearInterval(refreshTimer); clearInterval(clockTimer) })
</script>

<style scoped>
/* ── 基础容器 ── */
.screen {
  position: relative;
  width: 100%; height: 100%;
  background: #060d1f;
  display: flex; flex-direction: column;
  padding: 0 16px 14px;
  box-sizing: border-box;
  overflow: hidden;
  color: #c0d4f0;
  font-family: 'Courier New', monospace, sans-serif;
}

/* ── 背景网格 ── */
.bg-grid {
  position: absolute; inset: 0; pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(rgba(0,180,255,.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,180,255,.04) 1px, transparent 1px);
  background-size: 40px 40px;
}

/* ── 扫描线动画 ── */
.scan-line {
  position: absolute; left: 0; right: 0; height: 2px; z-index: 1; pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(0,200,255,.6), transparent);
  animation: scan 6s linear infinite;
}
@keyframes scan {
  0%   { top: 0; opacity: 0; }
  5%   { opacity: 1; }
  95%  { opacity: 1; }
  100% { top: 100%; opacity: 0; }
}

/* ── 所有内容在网格之上 ── */
.screen-header, .cards-row, .main-grid { position: relative; z-index: 2; }

/* ── 顶部标题栏 ── */
.screen-header {
  display: flex; align-items: center; justify-content: space-between;
  height: 56px; flex-shrink: 0;
  border-bottom: 1px solid rgba(0,180,255,.2);
  margin-bottom: 14px;
}
.header-center { display: flex; align-items: center; gap: 12px; }
.header-title {
  font-size: 20px; font-weight: 700; letter-spacing: 6px;
  background: linear-gradient(90deg, #00c8ff, #e0f0ff 40%, #00c8ff);
  background-size: 200%;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  animation: shimmer 4s linear infinite;
  white-space: nowrap;
}
@keyframes shimmer { 0% { background-position: 0% } 100% { background-position: 200% } }

.title-deco {
  width: 40px; height: 2px;
  background: linear-gradient(90deg, transparent, #00c8ff);
}
.title-deco.right { transform: scaleX(-1); }

.header-side { flex: 1; display: flex; align-items: center; gap: 8px; }
.header-right { justify-content: flex-end; gap: 10px; }
.status-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #00ff88;
  box-shadow: 0 0 8px #00ff88;
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: .3 } }
.header-time { font-size: 12px; color: #00c8ff; letter-spacing: 1px; }
.refresh-btn { background: transparent !important; border-color: rgba(0,200,255,.4) !important; color: #00c8ff !important; }

/* ── 数据卡片 ── */
.cards-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px; flex-shrink: 0; margin-bottom: 12px;
}
.stat-card {
  position: relative;
  background: linear-gradient(135deg, rgba(0,40,80,.8), rgba(0,20,50,.9));
  border: 1px solid rgba(0,180,255,.2);
  border-radius: 4px;
  padding: 14px 16px;
  cursor: pointer; overflow: hidden;
  transition: border-color .25s, box-shadow .25s;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
}
.stat-card:hover {
  border-color: rgba(0,200,255,.6);
  box-shadow: 0 0 20px rgba(0,180,255,.2), inset 0 0 20px rgba(0,180,255,.05);
}

/* 四角装饰 */
.corner {
  position: absolute; width: 8px; height: 8px;
  border-color: #00c8ff; border-style: solid; opacity: .8;
}
.corner.tl { top: 3px; left: 3px; border-width: 1px 0 0 1px; }
.corner.tr { top: 3px; right: 3px; border-width: 1px 1px 0 0; }
.corner.bl { bottom: 3px; left: 3px; border-width: 0 0 1px 1px; }
.corner.br { bottom: 3px; right: 3px; border-width: 0 1px 1px 0; }

.stat-label { font-size: 11px; color: #5a8ab0; margin-bottom: 8px; letter-spacing: 1px; text-transform: uppercase; }
.stat-value { font-size: 28px; font-weight: 700; color: #e0f4ff; line-height: 1; font-family: 'Courier New', monospace; }
.stat-unit { font-size: 13px; font-weight: 400; margin-left: 3px; color: #5a8ab0; }
.stat-change { font-size: 11px; margin-top: 6px; color: #5a8ab0; display: flex; align-items: center; gap: 2px; }
.stat-change.up { color: #ff6b6b; text-shadow: 0 0 8px rgba(255,107,107,.5); }
.stat-change.down { color: #00ff88; text-shadow: 0 0 8px rgba(0,255,136,.5); }

/* 卡片光晕扫过效果 */
.card-shine {
  position: absolute; top: 0; left: -100%; width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0,200,255,.06), transparent);
  animation: card-scan 4s ease-in-out infinite;
}
@keyframes card-scan { 0%,100% { left: -100% } 50% { left: 150% } }

/* ── 主内容网格 ── */
.main-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  grid-auto-rows: 1fr;
  gap: 10px; min-height: 0;
}
.chart-cell { min-height: 0; }

/* ── 右侧面板 ── */
.side-panel { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.quick-panel {
  background: linear-gradient(135deg, rgba(0,40,80,.8), rgba(0,20,50,.9));
  border: 1px solid rgba(0,180,255,.2);
  border-radius: 4px; padding: 14px;
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
}
.panel-title {
  font-size: 12px; color: #00c8ff; letter-spacing: 2px;
  margin-bottom: 10px; padding-bottom: 8px;
  border-bottom: 1px solid rgba(0,180,255,.15);
  display: flex; align-items: center; gap: 6px;
}
.title-icon { font-size: 8px; color: #00c8ff; }
.quick-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.quick-btn {
  padding: 5px 14px; font-size: 11px; letter-spacing: 1px;
  color: #00c8ff;
  background: rgba(0,180,255,.08);
  border: 1px solid rgba(0,180,255,.3);
  border-radius: 2px; cursor: pointer; transition: all .2s;
  clip-path: polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px));
}
.quick-btn:hover {
  background: rgba(0,180,255,.2);
  color: #e0f4ff;
  border-color: rgba(0,200,255,.7);
  box-shadow: 0 0 10px rgba(0,180,255,.3);
}

/* ── Element Plus 覆盖 ── */
:deep(.el-radio-button__inner) {
  background: transparent !important;
  border-color: rgba(0,180,255,.25) !important;
  color: #5a8ab0 !important;
  padding: 4px 10px;
  font-size: 12px;
  letter-spacing: 1px;
}
:deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: rgba(0,180,255,.2) !important;
  color: #00c8ff !important;
  box-shadow: 0 0 10px rgba(0,180,255,.3) !important;
  border-color: rgba(0,200,255,.5) !important;
}
</style>
