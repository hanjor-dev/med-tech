import $axios from '@/utils/http'

// ============================================================
// 类型定义
// ============================================================

/** 设计工单列表查询参数 */
export interface DesignWorkorderQuery {
  pageNum?: number
  pageSize?: number
  orderCode?: string
  patientName?: string
  status?: number
  isUrgent?: number
  hospitalId?: number
  businessType?: string
  createTimeStart?: string
  createTimeEnd?: string
  sortField?: string
  sortOrder?: 'ASC' | 'DESC'
}

/** 设计工单列表项 VO */
export interface DesignWorkorderVO {
  id: number
  orderCode: string
  status: number
  statusName: string
  businessType: string
  businessTypeName: string
  orderType: number
  orderTypeName: string
  needsPhysicalDelivery: number
  needsPhysicalDeliveryName: string
  patientName: string
  hospitalId: number
  hospitalName: string
  hospitalDeptName: string
  doctorName: string
  areaName: string
  rebuildProjectSummary: string
  rebuildProjectList: Array<{
    projectName: string
    bodyPartName: string
    categoryCode: string
    categoryName: string
    count: number
    projectDesc: string
    formingRequirement: string
    otherRequirement: string
  }>
  designerId: number
  designerName: string
  packageCount: number
  designStartTime: string
  expectedDeliveryDate: string
  createTime: string
  orgName: string
  operatorName: string
  operatorPhone: string
  rejectReason: string | null
}

/** 设计工单分页响应 */
export interface DesignWorkorderPageVO {
  records: DesignWorkorderVO[]
  total: number
  size: number
  current: number
  pages: number
}

/** 列配置项 */
export interface DesignColumnItem {
  field: string
  label: string
  visible: boolean
  sort: number
  width?: number | null
  fixed?: string | null
}

/** 列配置响应 */
export interface DesignColumnConfigVO {
  module: string
  columns: DesignColumnItem[]
}

/** 保存列配置请求 */
export interface DesignColumnConfigSaveDTO {
  columns: DesignColumnItem[]
}

/** 工单详情 - 重建项目项 */
export interface DesignRebuildProjectItem {
  projectName: string
  bodyPartName: string
  categoryCode: string
  categoryName: string
  count: number
  projectDesc: string
  formingRequirement: string
  otherRequirement: string
}

/** 工单详情 - 提交校验 */
export interface DesignSubmitCheckVO {
  hasPackage: boolean
  hasPrintInfo: boolean
  hasInstruction: boolean
  hasDrawing: boolean
  hasModel: boolean
  hasReport: boolean
  canSubmit: boolean
  blockReason: string | null
}

/** 工单详情 VO */
export interface DesignWorkorderDetailVO {
  id: number
  orderCode: string
  status: number
  statusName: string
  phase: number
  phaseName: string
  designMode: number | null
  rejectReason: string | null
  orderType: number
  orderTypeName: string
  needsPhysicalDelivery: number
  needsPhysicalDeliveryName: string
  businessType: string
  businessTypeName: string
  orgId: number
  orgName: string
  operatorId: number
  operatorName: string
  operatorPhone: string
  hospitalId: number
  hospitalName: string
  hospitalDeptName: string
  areaName: string
  fullAreaName: string
  doctorName: string
  doctorPhone: string
  patientName: string
  patientAge: number
  patientGender: string
  patientGenderName: string
  isUrgent: number
  isPostal: number
  postalAddress: string | null
  expectedDeliveryDate: string
  designerId: number
  designerName: string
  designStartTime: string
  designSubmitTime: string | null
  rebuildProjectList: DesignRebuildProjectItem[]
  submitCheck: DesignSubmitCheckVO
}

// ============================================================
// API 接口
// ============================================================

/** 分页查询设计工单列表 */
export const designWorkorderPage = (params: DesignWorkorderQuery) =>
  $axios.post('/design/workorder/list', params)

/** 获取设计工单详情 */
export async function designWorkorderDetail(orderId: number): Promise<DesignWorkorderDetailVO> {
  const res: any = await $axios(`/design/workorder/${orderId}`)
  return (res?.data || res) as DesignWorkorderDetailVO
}

/** 获取当前用户列配置 */
export async function designColumnConfigGet(): Promise<DesignColumnConfigVO> {
  const res: any = await $axios('/design/column-config', { method: 'get' })
  return (res?.data || res) as DesignColumnConfigVO
}

/** 保存用户列配置 */
export const designColumnConfigSave = (data: DesignColumnConfigSaveDTO) =>
  $axios.post('/design/column-config', data)
