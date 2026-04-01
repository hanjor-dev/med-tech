import $axios from "@/utils/http";

// ========== 类型定义 ==========

/** 业务类型 */
export type BusinessType = 1 | 2 | 3 | 4 | 5 | 6

/** 操作日志查询参数 */
export interface OperationLogQueryDTO {
	pageNum?: number
	pageSize?: number
	module?: string
	businessType?: BusinessType
	operation?: string
	username?: string
	ip?: string
	status?: 0 | 1
	startTime?: string
	endTime?: string
}

/** 操作日志视图对象 */
export interface OperationLogVO {
	id: number
	userId: number
	username: string
	realName: string
	module: string
	businessType: BusinessType
	businessTypeName: string
	operation: string
	description: string
	requestMethod: string
	requestUrl: string
	requestParams: string
	ip: string
	location: string
	status: 0 | 1
	statusName: string
	errorMessage: string | null
	duration: number
	operationTime: string
}

// ========== 接口函数 ==========

/** 18.1 分页查询操作日志 */
export function getOperationLogPage(params: OperationLogQueryDTO) {
	return $axios('/api/basic/operation-log/page', { method: 'get', params })
}

/** 18.2 导出操作日志 */
export function exportOperationLog(params?: Omit<OperationLogQueryDTO, 'pageNum' | 'pageSize'>) {
	return $axios('/api/basic/operation-log/export', {
		method: 'get',
		params,
		responseType: 'blob',
	})
}
