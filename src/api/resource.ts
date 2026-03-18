import $axios from "@/utils/http";

export function resourceList(data: any) {
  return $axios('/v2/resources/list', { method: 'post', data })
}
export function addResource(data: any) {
  return $axios('/v2/resources/add', { method: 'post', data })
}
export function modifyResource(data: any){
  return $axios('/v2/resources/update', { method: 'post', data })
}
export function removeResource(id: string){
  return $axios(`/v2/resources/${id}`, { method: 'delete' })
}
export function getResourceItem(id: string){
  return $axios(`/v2/resources/${id}`,)
}
export function getResource(param?: number){
  return $axios(`/v2/resources/getResource/${param}`)
}
export function getRoleResource(id?: string){
  return $axios(`/v2/resources/selectRoleResource/${id}`)
}
