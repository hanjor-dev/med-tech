<template>
  <section class="impact" aria-label="取消本地打印">
    <header>
      <h3><el-icon aria-hidden="true"><Printer /></el-icon>取消本地打印</h3>
      <span v-if="rows.length > 1" class="comparison" :class="{ changed: cardsChanged || countsChanged }">
        {{ cardsChanged ? '卡号有变化' : countsChanged ? '数量有变化' : '卡号与数量一致' }}
      </span>
    </header>
    <table aria-label="取消本地打印影响对比">
      <thead>
        <tr>
          <th scope="col">阶段</th>
          <th scope="col">流转卡</th>
          <th scope="col">待生产件</th>
          <th scope="col">工序</th>
          <th scope="col" class="records">流转卡号</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="({ label, summary }, index) in rows" :key="label">
          <th scope="row">{{ label }}</th>
          <td :class="{ changed: summary.cards.length !== initial.cards.length }">{{ summary.cards.length }}<small>张</small></td>
          <td :class="{ changed: summary.pieceCount !== initial.pieceCount }">{{ summary.pieceCount }}<small>件</small></td>
          <td :class="{ changed: summary.processCount !== initial.processCount }">{{ summary.processCount }}<small>道</small></td>
          <td v-if="cardsChanged || index === 0" class="records" :rowspan="cardsChanged ? 1 : rows.length">
            <div v-if="summary.cards.length" class="numbers">
              <code v-for="card in summary.cards" :key="card.id">{{ card.recordNo }}</code>
            </div>
            <span v-else>—</span>
          </td>
        </tr>
      </tbody>
    </table>
    <template v-for="{ label, summary } in rows" :key="label">
      <p v-if="summary.blockingReason" role="alert" :aria-label="label">
        <el-icon aria-hidden="true"><WarningFilled /></el-icon>{{ summary.blockingReason }}
      </p>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Printer, WarningFilled } from '@element-plus/icons-vue'
import type { PrintCancellationSummary } from '@/api/order'

const props = defineProps<{ rows: { label: string; summary: PrintCancellationSummary }[] }>()
const initial = computed(() => props.rows[0].summary)
const cardsChanged = computed(() => {
  const original = new Map(initial.value.cards.map(card => [card.id, card.recordNo]))
  return props.rows.some(({ summary }) => summary.cards.length !== original.size
    || summary.cards.some(card => original.get(card.id) !== card.recordNo))
})
const countsChanged = computed(() => props.rows.some(({ summary }) =>
  summary.pieceCount !== initial.value.pieceCount || summary.processCount !== initial.value.processCount))
</script>

<style scoped lang="scss">
.impact {
  color: #263955;
  border: 1px solid #dce5f1;
  border-radius: 10px;
  overflow: hidden;
  font-size: 13px;
  line-height: 1.5;
}
header, h3, p {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}
header {
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 11px 16px;
  background: #eff5ff;
  border-bottom: 1px solid #dce5f1;
}
h3 {
  font-size: 14px;
  font-weight: 600;
  color: #183d76;
  .el-icon { color: #2866cc; font-size: 17px; }
}
.comparison { color: #526984; font-size: 12px; }
.changed { color: #ae5008; font-weight: 600; }
table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
th, td {
  text-align: center;
  padding: 9px 4px;
  font-weight: 500;
}
th:first-child { width: 19%; text-align: left; padding-left: 16px; }
.records { width: 36%; text-align: left; padding: 9px 12px; }
thead { font-size: 12px; color: #62738b; background: #f8fafd; }
tbody tr { border-top: 1px solid #e8edf4; }
tbody tr + tr th { color: #205fc0; font-weight: 600; }
td { font-size: 15px; font-weight: 600; }
small { color: #687990; font-size: 12px; font-weight: 400; margin-left: 4px; }
.numbers { display: flex; flex-wrap: wrap; gap: 5px; }
code {
  background: #f0f4fa;
  color: #365273;
  font: 500 12px/1.6 Consolas, monospace;
  padding: 2px 7px;
  border-radius: 4px;
  overflow-wrap: anywhere;
}
p {
  padding: 10px 16px;
  background: #fff5ed;
  color: #9a4408;
  overflow-wrap: anywhere;
}
@media (max-width: 600px) {
  th:first-child { width: 21%; padding-left: 6px; }
  .records { width: 28%; padding-inline: 4px; }
  th, td { font-size: 12px; padding-inline: 2px; }
  small { margin-left: 1px; }
  code { padding-inline: 3px; font-size: 11px; }
}
</style>
