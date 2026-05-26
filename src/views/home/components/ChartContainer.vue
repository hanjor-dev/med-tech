<template>
  <div class="chart-wrap">
    <div class="chart-title">
      <span class="title-bar" />
      {{ chart.title }}
    </div>
    <div ref="el" class="chart-body" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import type { ChartVO } from '@/api/dashboard'

const props = defineProps<{ chart: ChartVO }>()
const el = ref<HTMLElement>()
let instance: echarts.ECharts | null = null

const COLORS = ['#00c8ff', '#00ff88', '#ff9f43', '#ff6b6b', '#a29bfe', '#fd79a8']
const AXIS = {
  axisLine: { lineStyle: { color: 'rgba(0,180,255,.15)' } },
  axisLabel: { color: '#5a8ab0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(0,180,255,.07)', type: 'dashed' as const } }
}

function buildOption(chart: ChartVO) {
  const { type, data } = chart
  const base = {
    backgroundColor: 'transparent',
    textStyle: { color: '#5a8ab0' },
    tooltip: { backgroundColor: 'rgba(0,15,40,.95)', borderColor: 'rgba(0,180,255,.3)', textStyle: { color: '#c0d4f0' } },
  }
  if (type === 'line') return {
    ...base,
    tooltip: { ...base.tooltip, trigger: 'axis' },
    legend: { bottom: 0, textStyle: { color: '#5a8ab0' } },
    xAxis: { type: 'category', data: data.xAxis, ...AXIS, splitLine: { show: false } },
    yAxis: { type: 'value', ...AXIS },
    series: data.series?.map((s: any, i: number) => ({
      ...s, type: 'line', smooth: true,
      lineStyle: { color: COLORS[i], width: 2 },
      itemStyle: { color: COLORS[i] },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: COLORS[i] + '30' }, { offset: 1, color: COLORS[i] + '00' }]) },
      symbol: 'circle', symbolSize: 4,
    })) ?? []
  }
  if (type === 'bar') return {
    ...base,
    tooltip: { ...base.tooltip, trigger: 'axis' },
    legend: { bottom: 0, textStyle: { color: '#5a8ab0' } },
    grid: { top: 10, bottom: 40, left: 50, right: 16 },
    xAxis: { type: 'category', data: data.xAxis, ...AXIS, splitLine: { show: false } },
    yAxis: { type: 'value', ...AXIS },
    series: data.series?.map((s: any, i: number) => ({
      ...s, type: 'bar', barMaxWidth: 40,
      itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: COLORS[i] }, { offset: 1, color: COLORS[i] + '80' }]), borderRadius: [3, 3, 0, 0] },
    })) ?? []
  }
  if (type === 'pie' || type === 'ring') return {
    ...base,
    tooltip: { ...base.tooltip, trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, textStyle: { color: '#5a8ab0' } },
    series: [{
      type: 'pie',
      radius: type === 'ring' ? ['42%', '65%'] : '60%',
      center: ['50%', '44%'],
      data: (data.items ?? []).map((item: any, i: number) => ({ ...item, itemStyle: { color: COLORS[i % COLORS.length] } })),
      label: { color: '#5a8ab0', fontSize: 11 },
      labelLine: { lineStyle: { color: 'rgba(0,180,255,.3)' } },
    }]
  }
  if (type === 'funnel') return {
    ...base,
    tooltip: { ...base.tooltip, trigger: 'item', formatter: '{b}: {c}' },
    series: [{
      type: 'funnel', left: '8%', width: '84%', top: 10, bottom: 30,
      data: (data.items ?? []).map((item: any, i: number) => ({ ...item, itemStyle: { color: COLORS[i % COLORS.length] }, label: { color: '#cdd8f0' } })),
      label: { position: 'inside', color: '#fff', fontSize: 12 },
      borderColor: 'transparent',
    }]
  }
  return {}
}

let ro: ResizeObserver
onMounted(() => {
  if (!el.value) return
  instance = echarts.init(el.value, undefined, { renderer: 'canvas' })
  instance.setOption(buildOption(props.chart))
  ro = new ResizeObserver(() => instance?.resize())
  ro.observe(el.value)
})
watch(() => props.chart.data, () => instance?.setOption(buildOption(props.chart), true), { deep: true })
onBeforeUnmount(() => { ro?.disconnect(); instance?.dispose() })
</script>

<style scoped>
.chart-wrap {
  background: linear-gradient(135deg, rgba(0,40,80,.8), rgba(0,20,50,.9));
  border: 1px solid rgba(0,180,255,.2);
  border-radius: 4px;
  padding: 14px;
  display: flex; flex-direction: column;
  height: 100%; box-sizing: border-box;
  position: relative;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
}
.chart-wrap:hover { border-color: rgba(0,200,255,.45); }
.chart-title {
  font-size: 12px; letter-spacing: 2px;
  color: #00c8ff;
  margin-bottom: 8px;
  display: flex; align-items: center; gap: 8px;
  flex-shrink: 0;
}
.title-bar {
  display: inline-block; width: 3px; height: 13px;
  background: linear-gradient(180deg, #00c8ff, #0050a0);
  border-radius: 1px;
}
.chart-body { flex: 1; min-height: 0; }
</style>
