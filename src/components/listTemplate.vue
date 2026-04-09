<template>
  <div class="list-page" :class="`list-page--${pageClass}`">
    <!-- Slot: page-header-extra — 插在 Hero 右侧，可在外部传入操作按钮等 -->
    <slot name="page-header-extra" />
    <!-- Slot: page-hero-custom — 完全自定义 Hero（替代默认 Hero） -->
    <slot name="page-hero-custom">
      <!-- 默认 Page Hero -->
      <div class="page-hero" v-if="!hideHero">
        <div class="page-hero-text">
          <div class="page-eyebrow">{{ heroEyebrow }}</div>
          <h1 class="page-title">{{ heroTitle }}</h1>
          <p class="page-desc">{{ heroDesc }}</p>
        </div>
        <slot name="hero-right" />
      </div>
    </slot>
    <!-- Slot: stats-row-custom — 完全自定义统计行 -->
    <slot name="stats-row-custom">
      <!-- 默认 Stats Row -->
      <div class="stats-row" v-if="!hideStats && stats.length > 0">
        <div class="stat-card" v-for="(stat, idx) in stats" :key="stat.label" :class="`stat-card--${idx}`">
          <div>
            <div class="stat-label">{{ stat.label }}</div>
            <div class="stat-value">{{ stat.value }}</div>
          </div>
          <div class="stat-icon-wrap">
            <el-icon>
              <component :is="stat.icon" />
            </el-icon>
          </div>
        </div>
      </div>
    </slot>
    <!-- Slot: filter-bar-custom — 完全自定义筛选栏 -->
    <slot name="filter-bar-custom">
      <!-- 默认 Filter Bar -->
      <div class="filter-bar" v-if="!hideFilter" role="toolbar" aria-label="筛选工具栏">
        <!-- 搜索框（自动聚焦） -->
        <!-- 多输入框模式 -->
        <template v-if="filterInputs && filterInputs.length">
          <div v-for="f in filterInputs" :key="f.modelKey" class="filter-input">
            <el-icon class="filter-icon">
              <Search />
            </el-icon>
            <el-input v-model="filterInputsData[f.modelKey]" :placeholder="f.placeholder || '搜索...'" clearable />
          </div>
        </template>
        <!-- 单输入框兼容模式 -->
        <div class="filter-input" v-else-if="filterSearchable">
          <el-icon class="filter-icon">
            <Search />
          </el-icon>
          <el-input v-model="filterSearchText" :placeholder="filterSearchPlaceholder || '搜索...'" clearable
            @keyup.enter="$emit('filter-search', filterSearchText)" />
        </div>

        <!-- Select 型筛选项 -->
        <template v-if="filterSelects && filterSelects.length">
          <el-select v-for="f in filterSelects" :key="f.modelKey" v-model="(filterSelectsData as any)[f.modelKey]"
            :placeholder="f.placeholder" class="filter-select" clearable @change="onFilterSelectChange(f.modelKey)">
            <el-option v-for="opt in f.options" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </template>

        <!-- Date Range 筛选项 -->
        <div>
          <template v-if="filterDateRanges && filterDateRanges.length">
            <el-date-picker v-for="f in filterDateRanges" :key="f.modelKey" v-model="filterDateRangesData[f.modelKey]"
              type="daterange" range-separator="至" :start-placeholder="f.startPlaceholder || '开始日期'"
              :end-placeholder="f.endPlaceholder || '结束日期'" :value-format="f.valueFormat || 'YYYY-MM-DD'" clearable
              @change="onDateRangeChange(f.modelKey)" />
          </template>
        </div>


        <!-- Slot: filter-extra-actions — 筛选栏右侧扩展操作 -->
        <slot name="filter-extra-actions">
          <div class="filter-actions">
            <el-button class="filter-btn" @click="handleFilterReset" v-if="showFilterReset">
              重置
            </el-button>
            <!-- <el-button type="primary" @click="handleFilterReset" v-if="showFilterReset">
              <el-icon>
                <Search />
              </el-icon>
              查询
            </el-button> -->
            <slot name="filter-create-btn">
              <el-button type="primary" @click="$emit('filter-create')" class="table-btn-primary"
                v-if="showFilterCreate">
                <el-icon>
                  <Plus />
                </el-icon>
                {{ filterCreateLabel || '新建' }}
              </el-button>
            </slot>

          </div>
        </slot>
      </div>
    </slot>
    <!-- Slot: filter-bottom — 筛选栏下方额外内容（如 Tab 栏），无内容时不渲染容器 -->
    <div v-if="$slots['filter-bottom']" class="filter-bottom">
      <slot name="filter-bottom" />
    </div>
    <!-- 主内容区 -->
    <div class="page-main">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, provide, useSlots } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'

const slots = useSlots()

// ── Stat Item ──
export interface StatItem {
  label: string
  value: string | number
  icon: any
}

// ── Filter Select Item ──
export interface FilterSelect {
  /** v-model 绑定到的 key（必须唯一） */
  modelKey: string
  placeholder?: string
  options: Array<{ label: string; value: any }>
}

// ── Filter Input Item ──
export interface FilterInput {
  /** v-model 绑定到的 key（必须唯一），emit 时作为字段名 */
  modelKey: string
  placeholder?: string
}

// ── Filter Date Range Item ──
export interface FilterDateRange {
  /** v-model 绑定到的 key（必须唯一），emit 时作为字段名 */
  modelKey: string
  startPlaceholder?: string
  endPlaceholder?: string
  /** 日期格式，默认为 YYYY-MM-DD */
  valueFormat?: string
  /** 默认宽度 */
  width?: string
}

const props = withDefaults(defineProps<{
  /** 页面 Class（用于 BEM 变体） */
  pageClass?: string
  /** 是否隐藏 Hero */
  hideHero?: boolean
  /** 是否隐藏 Stats Row */
  hideStats?: boolean
  /** 是否隐藏 Filter Bar */
  hideFilter?: boolean

  // Hero
  heroEyebrow?: string
  heroTitle?: string
  heroDesc?: string

  // Stats
  stats?: StatItem[]

  // Filter
  /** 搜索框是否显示（单输入框兼容模式） */
  filterSearchable?: boolean
  filterSearchPlaceholder?: string
  /** 多输入框配置（优先级高于 filterSearchable） */
  filterInputs?: FilterInput[]
  /** Select 型筛选项 */
  filterSelects?: FilterSelect[]
  /** 日期范围筛选项 */
  filterDateRanges?: FilterDateRange[]
  showFilterReset?: boolean
  showFilterCreate?: boolean
  filterCreateLabel?: string
}>(), {
  pageClass: 'default',
  hideHero: false,
  hideStats: false,
  hideFilter: false,
  heroEyebrow: '',
  heroTitle: '',
  heroDesc: '',
  stats: () => [],
  filterSearchable: false,
  showFilterReset: true,
  showFilterCreate: true,
  filterCreateLabel: '新建',
})

const emit = defineEmits<{
  'filter-search': [keyword: string]
  'filter-reset': []
  'filter-create': []
  'filter-change': [key: string, value: any]
  /** 任意一个多输入框值变化时触发，payload 为 { modelKey, value } */
  'filter-input-change': [payload: { modelKey: string; value: string }]
}>()

// ── Filter Inputs (multi-input mode) ──
const filterInputsData = reactive<Record<string, string>>({})
if (props.filterInputs) {
  props.filterInputs.forEach(f => {
    filterInputsData[f.modelKey] = ''
  })
}

// ── Filter Search ──
const filterSearchText = ref('')
watch(filterSearchText, (val) => {
  emit('filter-search', val)
})

// ── Filter Inputs (multi) ──
if (props.filterInputs) {
  props.filterInputs.forEach(f => {
    watch(
      () => filterInputsData[f.modelKey],
      (val) => emit('filter-input-change', { modelKey: f.modelKey, value: val })
    )
  })
}

// ── Filter Selects ──
const filterSelectsData = reactive<Record<string, any>>({})
if (props.filterSelects) {
  props.filterSelects.forEach(f => {
    filterSelectsData[f.modelKey] = undefined
  })
}

const onFilterSelectChange = (key: string) => {
  emit('filter-change', key, filterSelectsData[key])
}

// ── Filter Date Ranges ──
const filterDateRangesData = reactive<Record<string, string[] | null>>({})
if (props.filterDateRanges) {
  props.filterDateRanges.forEach(f => {
    filterDateRangesData[f.modelKey] = null
  })
}

const onDateRangeChange = (key: string) => {
  emit('filter-change', key, filterDateRangesData[key])
}

// ── Filter Reset ──
const handleFilterReset = () => {
  filterSearchText.value = ''
  if (props.filterInputs) {
    props.filterInputs.forEach(f => {
      filterInputsData[f.modelKey] = ''
    })
  }
  if (props.filterSelects) {
    props.filterSelects.forEach(f => {
      filterSelectsData[f.modelKey] = undefined
    })
  }
  if (props.filterDateRanges) {
    props.filterDateRanges.forEach(f => {
      filterDateRangesData[f.modelKey] = null
    })
  }
  emit('filter-reset')
}

// 暴露给父组件获取当前筛选项状态
defineExpose({
  filterSearchText,
  filterSelectsData,
  filterInputsData,
  filterDateRangesData,
  handleFilterReset,
})
</script>

<style lang="scss" scoped>
// ── Page Layout ──
.list-page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 15px 20px;
  background: #f0f2f5;
}

// ── Page Hero ──
.page-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
  animation: fadeSlideUp 0.4s ease 0.08s both;
}

.page-eyebrow {
  font-size: 11px;
  font-weight: 700;
  color: #2f5bff;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 6px;

  &::before {
    content: '';
    width: 14px;
    height: 2px;
    background: #2f5bff;
    border-radius: 2px;
  }
}

.page-title {
  font-size: 26px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.3px;
  line-height: 1.2;
  margin: 0 0 5px;
}

.page-desc {
  font-size: 13.5px;
  color: #6b7280;
  margin: 0;
}

// ── Filter Bar ──
.filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  animation: fadeSlideUp 0.4s ease 0.15s both;
  flex-wrap: wrap;
}

.filter-input {
  display: flex;
  align-items: center;
  gap: 7px;
  padding-left: 10px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  flex: 1;
  max-width: 240px;
  transition: all 0.18s ease;

  &:focus-within {
    border-color: #93c5fd;
    box-shadow: 0 0 0 3px rgba(47, 91, 255, 0.08);
    background: #fff;
  }

  .filter-icon {
    color: #9ca3af;
    flex-shrink: 0;
    font-size: 13px;
  }

  :deep(.el-input__wrapper) {
    background: transparent;
    box-shadow: none;
    padding: 0;

    .el-input__inner {
      border: none;
      background: transparent;
      outline: none;
      font-size: 13px;
      font-family: inherit;
      color: #111827;
      width: 100%;
    }
  }
}

.filter-select {
  width: 140px;
  font-size: 13px;
}

.filter-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-btn {
  padding: 7px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    border-color: #93c5fd;
    color: #2f5bff;
    background: rgba(47, 91, 255, 0.08);
  }
}

.table-btn-primary {
  padding: 7px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  background: #2f5bff;
  color: #fff;
  border: 1px solid #2f5bff;
  cursor: pointer;
  transition: all 0.15s;
  display: inline-flex;
  align-items: center;
  gap: 5px;

  &:hover {
    background: #1d35d6;
    box-shadow: 0 4px 14px rgba(47, 91, 255, 0.3);
  }
}

// ── Stats Row ──
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
  animation: fadeSlideUp 0.4s ease 0.12s both;
}

.stat-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 18px 20px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  transition: all 0.2s;
  cursor: default;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    transform: translateY(-1px);
  }
}

.stat-icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;

  .el-icon {
    font-size: 18px;
  }

  .stat-card--0 & {
    background: rgba(47, 91, 255, 0.08);
    color: #2f5bff;
  }

  .stat-card--1 & {
    background: rgba(5, 150, 105, 0.1);
    color: #059669;
  }

  .stat-card--2 & {
    background: rgba(217, 119, 6, 0.1);
    color: #d97706;
  }

  .stat-card--3 & {
    background: rgba(225, 29, 72, 0.1);
    color: #e11d48;
  }
}

.stat-label {
  font-size: 11.5px;
  color: #9ca3af;
  font-weight: 600;
  letter-spacing: 0.3px;
  margin-bottom: 6px;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #111827;
  line-height: 1;
}

// ── Filter Bottom ──
.filter-bottom {
  display: flex;
  align-items: center;
  margin-bottom: 14px;
  animation: fadeSlideUp 0.4s ease 0.18s both;
}

// ── Page Main ──
.page-main {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  animation: fadeSlideUp 0.4s ease 0.2s both;
}

// ── Animations ──
@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
