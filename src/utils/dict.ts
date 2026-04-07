import dictData from './dict.json'

// ============================================================
// 数据结构
// ============================================================
export interface DictItem {
  id: number
  parentId: number
  dictCode: string
  dictName: string
  dictValue?: string
  level: number
  sort: number
  status: number
  createTime: string
  updateTime: string
  children?: DictItem[]
}

export interface DictOption {
  label: string
  value: string
}

// ============================================================
// 构建字典数据
// ============================================================
const allItems: DictItem[] = (dictData as any).data || []

// 所有顶级字典（parentId === 0），以 dictCode 为键构建映射
const dictMap: Record<string, DictItem> = {}
allItems.forEach(item => {
  if (item.parentId === 0) {
    dictMap[item.dictCode] = item
  }
})

/**
 * 根据 dictCode 获取字典父级项（含 children）
 */
export const getDictByCode = (dictCode: string): DictItem | undefined => {
  return dictMap[dictCode]
}

/**
 * 获取字典子选项列表（用于下拉框）
 * value 为子项的 dictCode（如 "1.1"、"3.1"），label 为 dictName
 */
export const getDictOptions = (dictCode: string): DictOption[] => {
  const dict = dictMap[dictCode]
  if (!dict?.children) return []
  return dict.children
    .filter(item => item.status === 1)
    .sort((a, b) => a.sort - b.sort)
    .map(item => ({
      label: item.dictName,
      // value 使用 dictCode（子项的编码），而非 dictValue
      value: item.dictCode,
    }))
}

/**
 * 根据 dictCode 和子项 dictCode 获取字典项的显示名称
 */
export const getDictLabel = (dictCode: string, childDictCode: string | undefined): string => {
  if (!childDictCode) return '-'
  const dict = dictMap[dictCode]
  if (!dict?.children) return '-'
  const item = dict.children.find(c => c.dictCode === childDictCode)
  return item?.dictName ?? '-'
}

// ============================================================
// 常用字典快捷引用
// ============================================================

/** 机构类型 dictCode="1" */
export const ORG_TYPE_OPTIONS = getDictOptions('1')

/** 医院等级 dictCode="3" */
export const HOSPITAL_LEVEL_OPTIONS = getDictOptions('3')

/** 医院类型 dictCode="4" */
export const HOSPITAL_TYPE_OPTIONS = getDictOptions('4')

/** 代理产品线 dictCode="5" */
export const AGENT_PRODUCT_LINE_OPTIONS = getDictOptions('5')

/** 重建项目分类 dictCode="6" */
export const REBUILD_CATEGORY_OPTIONS = getDictOptions('6')
