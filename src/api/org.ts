import $axios from "@/utils/http";

export interface OrgVO {
  id: number
  orgName: string
  orgCode: string
  orgType: number
  orgTypeName: string
  status: number
  statusName: string
  remark?: string
  createTime?: string
}

export interface OrgOptions {
  label: string
  value: number
}

/** 获取机构下拉选项列表 */
export function getOrgOptions() {
  return $axios<OrgOptions[]>('/api/system/org/options', { method: 'get' })
}
