import $axios from "@/utils/http";

export function roleList(data: any) {
  return $axios('/v2/roles/list', { method: 'post', data })
}