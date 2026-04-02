import $axios from "@/utils/http";

export interface DeptVO {
  id: number
  deptName: string
  deptCode: string
  orgId: number
  parentId: number
  status: number
  statusName: string
  createTime?: string
}

export interface DeptOptions {
  label: string
  value: number
}

/** 获取部门下拉选项列表 */
export function getDeptOptions(orgId?: number) {
  return $axios<DeptOptions[]>('/api/system/dept/options', {
    method: 'get',
    params: orgId !== undefined ? { orgId } : {}
  })
}
