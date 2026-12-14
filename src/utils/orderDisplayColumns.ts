interface DisplayColumn {
  field: string
  label: string
  visible: boolean
}

export function mergeOrderDisplayColumns<T extends DisplayColumn>(
  columns: T[], field: 'orderCode' | 'orderNo', fallbackLabel: string,
): T[] {
  const matches = columns.filter(col => col.field === field || col.field === 'publicOrderCode'
    || col.field === 'orderNo' || col.field === 'orderCode')
  if (!matches.length) return columns
  const keep = matches.find(col => col.field === field)
    ?? matches.find(col => col.field !== 'publicOrderCode') ?? matches[0]!
  return columns.flatMap(col => {
    if (col === keep) return [{ ...col, field,
      label: keep.field === 'publicOrderCode' || !keep.label?.trim() || keep.label.trim() === '虚拟单号'
        ? fallbackLabel : keep.label,
      visible: matches.some(candidate => candidate.visible) }]
    return matches.includes(col) ? [] : [col]
  })
}

/** Reuse the visible columns' sort numbers, keeping hidden columns in their saved slots. */
export function reorderVisibleColumns<T extends { field: string; visible: boolean; sort?: number }>(
  all: T[], reordered: T[],
): T[] {
  let next = Math.max(0, ...all.map(col => col.sort ?? 0))
  const occupied = new Set<number>()
  const normalized = all.map(col => {
    const sort = col.sort && col.sort > 0 && !occupied.has(col.sort) ? col.sort : ++next
    occupied.add(sort)
    return { ...col, sort }
  })
  const slots = normalized.filter(col => col.visible).map(col => col.sort).sort((a, b) => a - b)
  const positions = new Map(reordered.map((col, i) => [col.field, slots[i]]))
  return normalized.map(col => ({ ...col, sort: positions.get(col.field) ?? col.sort }))
}
