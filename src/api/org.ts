import $axios from "@/utils/http";

// ========== 数据结构 ==========

/** 机构查询参数 */
export interface OrgQuery {
  pageNum?: number
  pageSize?: number
  orgName?: string
  orgType?: string
  areaId?: number
  status?: number
}

/** 机构列表响应 */
export interface OrgPageVO {
  records: OrgVO[]
  total: number
  size: number
  current: number
  pages: number
}

/** 机构视图对象 */
export interface OrgVO {
  id: number
  orgName: string
  orgCode: string
  orgType: string
  orgTypeName: string
  status: number
  statusName: string
  remark?: string
  areaId?: number
  areaName?: string
  address?: string
  contact?: string
  phone?: string
  email?: string
  creditCode?: string
  businessLicense?: string
  agentArea?: string
  agentProductLine?: string
  agentProductLineNames?: string
  hospitalLevel?: string
  hospitalLevelName?: string
  hospitalType?: string
  hospitalTypeName?: string
  createTime?: string
  updateTime?: string
}

export interface OrgOptions {
  label: string
  value: number
}

/** 获取机构下拉选项列表 */
export function getOrgOptions() {
  return $axios<OrgOptions[]>('/api/system/org/options', { method: 'get' })
}

/** 创建机构请求 */
export interface CreateOrgDTO {
  orgName: string
  orgType?: string
  areaId?: number
  address?: string
  contact?: string
  phone?: string
  email?: string
  creditCode?: string
  businessLicense?: string
  agentArea?: string
  agentProductLine?: string
  hospitalLevel?: string
  hospitalType?: string
  remark?: string
}

/** 更新机构请求 */
export interface UpdateOrgDTO extends Partial<CreateOrgDTO> {
  status?: number
}

// ========== API ==========

/**
 * 分页查询机构列表
 * GET /system/org/list
 */
export async function orgList(params: OrgQuery): Promise<OrgPageVO> {
  const res: any = await $axios('/system/org/list', { method: 'post', data: params })
  return res as OrgPageVO
}

/**
 * 根据ID查询机构详情
 * GET /system/org/{id}
 */
export async function orgDetail(id: number): Promise<OrgVO> {
  const res: any = await $axios(`/system/org/${id}`, { method: 'get' })
  return res as OrgVO
}

/**
 * 创建机构
 * POST /system/org
 */
export function orgCreate(data: CreateOrgDTO) {
  return $axios('/system/org', { method: 'post', data })
}

/**
 * 更新机构
 * PUT /system/org/{id}
 */
export function orgUpdate(id: number, data: UpdateOrgDTO) {
  return $axios(`/system/org/${id}`, { method: 'put', data })
}

/**
 * 删除机构
 * DELETE /system/org/{id}
 */
export function orgDelete(id: number) {
  return $axios(`/system/org/${id}`, { method: 'delete' })
}

/**
 * 修改机构状态
 * PUT /system/org/{id}/status?status=0|1
 */
export function orgChangeStatus(id: number, status: number) {
  return $axios(`/system/org/${id}/status?status=${status}`, { method: 'put' })
}
