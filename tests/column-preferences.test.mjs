import assert from 'node:assert/strict'
import test from 'node:test'
import { useColumnPreferences } from '../src/utils/useColumnPreferences.ts'
import { mergeOrderDisplayColumns, reorderVisibleColumns } from '../src/utils/orderDisplayColumns.ts'

test('拖拽可见列保留隐藏列与自定义属性', () => {
  const columns = [
    { field: 'first', sort: 1, visible: true, width: 222 },
    { field: 'hidden', sort: 2, visible: false },
    { field: 'last', sort: 3, visible: true },
  ]
  const result = reorderVisibleColumns(columns, [columns[2], columns[0]])
  assert.deepEqual(result.map(c => c.sort), [3, 2, 1])
  assert.equal(result[0].width, 222)
})

test('个人旧编号列保留原位置并合并可见性', () => {
  const result = mergeOrderDisplayColumns([
    { field: 'publicOrderCode', label: '虚拟单号', visible: true },
    { field: 'patientName', label: '患者', visible: true },
    { field: 'orderNo', label: '  虚拟单号 ', visible: false, width: 177 },
  ], 'orderCode', '订单编号')
  assert.deepEqual(result, [
    { field: 'patientName', label: '患者', visible: true },
    { field: 'orderCode', label: '订单编号', visible: true, width: 177 },
  ])
})


test('恢复默认等待已经开始的保存，并重新读取系统设置', async () => {
  const operations = []
  let finish
  const write = new Promise(resolve => { finish = resolve })
  const controls = useColumnPreferences(
    async () => { operations.push('delete') },
    async () => { operations.push('get') },
  )
  controls.saveColumnOrder(async () => { operations.push('save'); await write })
  const reset = controls.restoreColumns()
  await Promise.resolve()
  assert.deepEqual(operations, ['save'])
  assert.equal(controls.resettingColumns.value, true)
  finish()
  await reset
  assert.deepEqual(operations, ['save', 'delete', 'get'])
  assert.equal(controls.resettingColumns.value, false)
})
