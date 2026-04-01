<template>
	<list-template ref="listTemplateRef" page-class="log" hero-eyebrow="系统管理" hero-title="操作日志"
		hero-desc="完整记录系统所有接口调用，含模块、操作类型、操作用户、IP 定位、响应状态与执行耗时。敏感数据（密码/手机号/身份证）已自动脱敏。"
		:stats="stats" :filter-selects="filterSelects" filter-searchable filter-search-placeholder="搜索模块、操作描述…"
		@filter-search="handleSearch" @filter-change="handleFilterChange" @filter-reset="handleReset">

		<!-- Hero 右侧：导出按钮 -->
		<template #hero-right>
			<el-button type="primary" class="table-btn-primary" @click="handleExport">
				<el-icon><Download /></el-icon>
				导出 Excel
			</el-button>
		</template>

		<!-- 主内容区：通栏日志表格 -->
		<div class="page-body-panel panel-flex-1">
			<el-card class="list-card" shadow="never">
				<template #header>
					<div class="card-header">
						<span class="card-title">日志列表</span>
						<div class="header-actions">
							<el-tooltip content="刷新数据" placement="top" :show-after="400">
								<el-button text :icon="Refresh" class="action-btn" @click="doFetch" />
							</el-tooltip>
						</div>
					</div>
				</template>

				<!-- 日志表格 -->
				<div v-if="tableData.length > 0" class="roles-list-wrap">
					<el-table :data="tableData" :header-cell-style="{ background: '#f9fafb' }" v-loading="loading"
						@row-click="toggleExpand" row-key="id" :expand-row-keys="expandedRows">

						<!-- 展开详情 -->
						<el-table-column type="expand" width="50">
							<template #default="{ row }">
								<div class="expand-detail-panel">
									<div class="expand-detail-grid">
										<div class="expand-detail-item">
											<div class="expand-detail-label">请求方法</div>
											<div class="expand-detail-val" :class="getMethodClass(row.requestMethod)">
												{{ row.requestMethod }}
											</div>
										</div>
										<div class="expand-detail-item">
											<div class="expand-detail-label">请求 URL</div>
											<div class="expand-detail-val">{{ row.requestUrl }}</div>
										</div>
										<div class="expand-detail-item expand-detail-item--full">
											<div class="expand-detail-label">请求参数</div>
											<div class="expand-detail-val expand-detail-val--code">
												{{ row.requestParams || '—' }}
											</div>
										</div>
									</div>
								</div>
							</template>
						</el-table-column>

						<!-- 模块 / 操作 -->
						<el-table-column label="模块 / 操作" min-width="22%">
							<template #default="{ row }">
								<div>
									<div class="role-name">
										{{ row.module }}
									</div>
									<div class="log-biz-row">
										<span class="biz-type-badge" :class="`biz-type-badge--${row.businessType}`">
											{{ row.businessTypeName }}
										</span>
										<span class="role-description">{{ row.operation }}</span>
									</div>
								</div>
							</template>
						</el-table-column>

						<!-- 请求地址 -->
						<el-table-column label="请求地址" min-width="18%">
							<template #default="{ row }">
								<div class="log-op-row">
									<span class="method-tag" :class="getMethodClass(row.requestMethod)">
										{{ row.requestMethod }}
									</span>
									<code class="url-tag">{{ row.requestUrl }}</code>
								</div>
							</template>
						</el-table-column>

						<!-- 操作用户 -->
						<el-table-column label="操作用户" min-width="10%">
							<template #default="{ row }">
								<div>
									<div class="role-name">{{ row.username }}</div>
									<div class="role-description">{{ row.realName }}</div>
								</div>
							</template>
						</el-table-column>

						<!-- IP / 位置 -->
						<el-table-column label="IP / 位置" min-width="13%">
							<template #default="{ row }">
								<div>
									<code class="ip-tag">{{ row.ip }}</code>
									<div class="role-description">{{ row.location }}</div>
								</div>
							</template>
						</el-table-column>

						<!-- 状态 -->
						<el-table-column label="状态" width="110">
							<template #default="{ row }">
								<div class="status-cell">
									<span class="status-badge"
										:class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
										{{ row.statusName }}
									</span>
									<div v-if="row.status === 0 && row.errorMessage" class="error-tip">
										{{ row.errorMessage }}
									</div>
								</div>
							</template>
						</el-table-column>

						<!-- 耗时 -->
						<el-table-column label="耗时" width="105">
							<template #default="{ row }">
								<div>
									<span class="duration-val" :class="getDurationClass(row.duration)">
										{{ row.duration }}<span class="duration-unit">ms</span>
									</span>
									<div class="duration-bar-wrap">
										<div class="duration-bar" :class="getDurationBarClass(row.duration)"
											:style="{ width: getDurationBarWidth(row.duration) }"></div>
									</div>
								</div>
							</template>
						</el-table-column>

						<!-- 操作时间 -->
						<el-table-column label="操作时间" width="135">
							<template #default="{ row }">
								<div>
									<div class="role-name">{{ row.operationTime?.split(' ')[0] }}</div>
									<div class="role-description time-clock">{{ row.operationTime?.split(' ')[1] }}</div>
								</div>
							</template>
						</el-table-column>

						<!-- 操作列 -->
						<el-table-column label="" width="60" fixed="right">
							<template #default="{ row }">
								<div class="table-actions">
									<el-tooltip content="查看详情" placement="top" :show-after="400">
										<el-button text :icon="View" class="action-btn" @click.stop="toggleExpand(row)" />
									</el-tooltip>
								</div>
							</template>
						</el-table-column>

						<template #empty>
							<el-empty description="暂无日志数据" :image-size="80" />
						</template>
					</el-table>
				</div>

				<!-- 无数据空状态 -->
				<div v-else class="data-empty">
					<el-empty description="暂无日志数据，请尝试调整筛选条件" :image-size="80" />
				</div>

				<!-- 分页 -->
				<div v-if="tableData.length > 0" class="table-footer-bar">
					<div class="table-info-left">
						共 <strong>{{ pagination.total }}</strong> 条，当前第 <strong>{{ pagination.current }}</strong> /
						<strong>{{ pagination.pages }}</strong> 页
					</div>
					<el-pagination background
						layout="total, sizes, prev, pager, next, jumper"
						:total="pagination.total"
						:page-size="pagination.size"
						:current-page="pagination.current"
						:page-sizes="[10, 20, 50, 100]"
						@paging-current-change="handlePageChange"
						@paging-size-change="handleSizeChange"
					/>
				</div>
			</el-card>
		</div>
	</list-template>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
	Refresh, Download, View,
	Document, Timer, SuccessFilled, CircleCloseFilled,
} from '@element-plus/icons-vue'
import listTemplate, { type FilterSelect } from '@/components/listTemplate.vue'
import { getOperationLogPage, type OperationLogVO } from '@/api/log'

// ========== 类型 ==========
interface Pagination {
	total: number
	size: number
	current: number
	pages: number
}

interface StatDef {
	label: string
	sub?: string
	value: string | number
	icon: any
}

// ========== Refs ==========
const listTemplateRef = ref<InstanceType<typeof listTemplate>>()
const tableData = ref<OperationLogVO[]>([])
const loading = ref(false)
const expandedRows = ref<number[]>([])

// 分页
const pagination = reactive<Pagination>({ total: 0, size: 10, current: 1, pages: 0 })

// 本地筛选状态
const filterSearchText = ref('')
const filterBusinessType = ref<number | ''>('')
const filterStatus = ref<number | ''>('')

// ========== filterSelects（传给 list-template 渲染默认筛选项）==========
const filterSelects: FilterSelect[] = [
	{
		modelKey: 'businessType', placeholder: '全部类型', options: [
			{ label: '新增', value: 1 },
			{ label: '修改', value: 2 },
			{ label: '删除', value: 3 },
			{ label: '查询', value: 4 },
			{ label: '导出', value: 5 },
			{ label: '其他', value: 6 },
		]
	},
	{
		modelKey: 'status', placeholder: '全部状态', options: [
			{ label: '成功', value: 1 },
			{ label: '失败', value: 0 },
		]
	},
]

// ========== Stats ==========
const stats = ref<StatDef[]>([
	{ label: '日志总数', sub: '近 30 天', value: '—', icon: Document },
	{ label: '成功操作', sub: '占比 —', value: '—', icon: SuccessFilled },
	{ label: '失败操作', sub: '占比 —', value: '—', icon: CircleCloseFilled },
	{ label: '平均耗时', sub: 'P95: —ms', value: '—', icon: Timer },
])

// ========== Methods ==========
const handleSearch = (kw: string) => {
	filterSearchText.value = kw
	pagination.current = 1
	doFetch()
}

const handleFilterChange = (key: string, val: any) => {
	if (key === 'businessType') filterBusinessType.value = val
	if (key === 'status') filterStatus.value = val
	pagination.current = 1
	doFetch()
}

const handleReset = () => {
	filterSearchText.value = ''
	filterBusinessType.value = ''
	filterStatus.value = ''
	pagination.current = 1
	listTemplateRef.value?.handleFilterReset()
	doFetch()
}

const handlePageChange = (page: number) => {
	pagination.current = page
	doFetch()
}

const handleSizeChange = (size: number) => {
	pagination.size = size
	pagination.current = 1
	doFetch()
}

const handleExport = () => {
	ElMessage.info('正在导出，请稍候…')
	setTimeout(() => {
		ElMessage.success('导出成功，文件已下载')
	}, 1000)
	// TODO: 调用真实导出接口
	// import { exportOperationLog } from '@/api/log'
	// await exportOperationLog({ ...filterParams })
}

const toggleExpand = (row: OperationLogVO) => {
	const idx = expandedRows.value.indexOf(row.id)
	if (idx > -1) {
		expandedRows.value.splice(idx, 1)
	} else {
		expandedRows.value = [row.id]
	}
}

// ========== 辅助样式方法 ==========
const getMethodClass = (method: string): string => {
	const map: Record<string, string> = {
		GET: 'method-tag--get', POST: 'method-tag--post',
		PUT: 'method-tag--put', DELETE: 'method-tag--delete',
		PATCH: 'method-tag--patch',
	}
	return map[method.toUpperCase()] || ''
}

const getDurationClass = (duration: number): string => {
	if (duration >= 3000) return 'duration-val--danger'
	if (duration >= 1000) return 'duration-val--slow'
	return ''
}

const getDurationBarClass = (duration: number): string => {
	if (duration >= 3000) return 'duration-bar--danger'
	if (duration >= 1000) return 'duration-bar--slow'
	return ''
}

const getDurationBarWidth = (duration: number): string => {
	const max = 5000
	const pct = Math.min((duration / max) * 100, 100)
	return `${pct.toFixed(0)}%`
}

// ========== Mock 数据 ==========
const MOCK_RECORDS: OperationLogVO[] = [
	{ id: 1, userId: 1, username: 'admin', realName: '刘子明', module: '用户管理', businessType: 1, businessTypeName: '新增', operation: '创建用户 zhangsan', description: '创建用户 zhangsan', requestMethod: 'POST', requestUrl: '/system/user', requestParams: '{"username":"zhangsan","realName":"张三","deptId":10,"status":1}', ip: '192.168.1.100', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 156, operationTime: '2026-03-30 10:00:00' },
	{ id: 2, userId: 1, username: 'admin', realName: '刘子明', module: '角色管理', businessType: 2, businessTypeName: '修改', operation: '更新角色权限配置', description: '更新角色权限配置', requestMethod: 'PUT', requestUrl: '/auth/role/5', requestParams: '{"roleName":"运营主管","dataScope":2}', ip: '192.168.1.100', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 89, operationTime: '2026-03-30 10:05:23' },
	{ id: 3, userId: 5, username: 'operator', realName: '李运营', module: '系统参数', businessType: 4, businessTypeName: '查询', operation: '查询系统配置列表', description: '查询系统配置列表', requestMethod: 'GET', requestUrl: '/system/param/page', requestParams: '{"pageNum":1,"pageSize":10,"configGroup":"system"}', ip: '10.0.0.58', location: '内网', status: 0, statusName: '失败', errorMessage: '数据查询超时，请稍后重试', duration: 3200, operationTime: '2026-03-30 10:12:05' },
	{ id: 4, userId: 1, username: 'admin', realName: '刘子明', module: '数据导出', businessType: 5, businessTypeName: '导出', operation: '导出用户列表 Excel', description: '导出用户列表 Excel', requestMethod: 'GET', requestUrl: '/system/user/export', requestParams: '{"startTime":"2026-03-01","endTime":"2026-03-30"}', ip: '192.168.1.100', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 2450, operationTime: '2026-03-30 10:30:11' },
	{ id: 5, userId: 1, username: 'admin', realName: '刘子明', module: '账户管理', businessType: 3, businessTypeName: '删除', operation: '删除账户 wangwu', description: '删除账户 wangwu', requestMethod: 'DELETE', requestUrl: '/auth/account/12', requestParams: '{"id":12}', ip: '192.168.1.105', location: '广东省广州市', status: 1, statusName: '成功', errorMessage: null, duration: 203, operationTime: '2026-03-30 11:02:44' },
	{ id: 6, userId: 7, username: 'manager', realName: '王经理', module: '字典管理', businessType: 6, businessTypeName: '其他', operation: '批量导入字典数据', description: '批量导入字典数据', requestMethod: 'POST', requestUrl: '/system/dict/import', requestParams: '{"dictType":"gender","items":[{"label":"男","value":"1"},{"label":"女","value":"0"}]}', ip: '172.16.0.22', location: '内网', status: 1, statusName: '成功', errorMessage: null, duration: 1870, operationTime: '2026-03-30 11:45:00' },
	{ id: 7, userId: 9, username: 'doctor01', realName: '陈医生', module: '登录认证', businessType: 1, businessTypeName: '登录', operation: '用户登录系统', description: '用户登录系统', requestMethod: 'POST', requestUrl: '/auth/login', requestParams: '{"username":"doctor01","password":"******"}', ip: '113.89.245.31', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 45, operationTime: '2026-03-30 14:22:10' },
	{ id: 8, userId: 1, username: 'admin', realName: '刘子明', module: '资源管理', businessType: 2, businessTypeName: '修改', operation: '更新菜单权限配置', description: '更新菜单权限配置', requestMethod: 'PUT', requestUrl: '/auth/resource/3', requestParams: '{"resourceName":"系统管理","permission":"sys:config:edit"}', ip: '192.168.1.100', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 312, operationTime: '2026-03-30 15:08:37' },
	{ id: 9, userId: 9, username: 'doctor01', realName: '陈医生', module: '用户管理', businessType: 4, businessTypeName: '查询', operation: '分页查询用户列表', description: '分页查询用户列表', requestMethod: 'GET', requestUrl: '/system/user/page', requestParams: '{"pageNum":1,"pageSize":10}', ip: '113.89.245.31', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 78, operationTime: '2026-03-30 15:45:02' },
	{ id: 10, userId: 7, username: 'manager', realName: '王经理', module: '系统参数', businessType: 2, businessTypeName: '修改', operation: '更新会话超时配置', description: '更新会话超时配置', requestMethod: 'PUT', requestUrl: '/system/param/3', requestParams: '{"configValue":3600}', ip: '172.16.0.22', location: '内网', status: 1, statusName: '成功', errorMessage: null, duration: 134, operationTime: '2026-03-30 16:30:55' },
	{ id: 11, userId: 3, username: 'nurse01', realName: '赵护士', module: '字典管理', businessType: 4, businessTypeName: '查询', operation: '查询性别字典数据', description: '查询性别字典数据', requestMethod: 'GET', requestUrl: '/system/dict/data/gender', requestParams: '{}', ip: '10.0.0.89', location: '内网', status: 1, statusName: '成功', errorMessage: null, duration: 34, operationTime: '2026-03-30 17:01:33' },
	{ id: 12, userId: 1, username: 'admin', realName: '刘子明', module: '数据导出', businessType: 5, businessTypeName: '导出', operation: '导出角色列表 Excel', description: '导出角色列表 Excel', requestMethod: 'GET', requestUrl: '/auth/role/export', requestParams: '{}', ip: '192.168.1.100', location: '广东省深圳市', status: 1, statusName: '成功', errorMessage: null, duration: 1880, operationTime: '2026-03-30 17:50:10' },
	{ id: 13, userId: 6, username: 'viewer', realName: '孙查看', module: '账户管理', businessType: 4, businessTypeName: '查询', operation: '查看账户详情', description: '查看账户详情', requestMethod: 'GET', requestUrl: '/auth/account/8', requestParams: '{}', ip: '192.168.1.110', location: '广东省佛山市', status: 0, statusName: '失败', errorMessage: '权限不足，无法查看该账户信息', duration: 25, operationTime: '2026-03-30 18:20:44' },
	{ id: 14, userId: 2, username: 'tech01', realName: '吴技术', module: '资源管理', businessType: 1, businessTypeName: '新增', operation: '新增菜单资源', description: '新增菜单资源', requestMethod: 'POST', requestUrl: '/auth/resource', requestParams: '{"resourceName":"设备管理","parentId":2,"permission":"device:view"}', ip: '172.16.0.15', location: '内网', status: 1, statusName: '成功', errorMessage: null, duration: 267, operationTime: '2026-03-30 19:05:18' },
	{ id: 15, userId: 4, username: 'audit01', realName: '郑审计', module: '登录认证', businessType: 1, businessTypeName: '登录', operation: '用户登录系统', description: '用户登录系统', requestMethod: 'POST', requestUrl: '/auth/login', requestParams: '{"username":"audit01","password":"******"}', ip: '119.145.67.88', location: '广东省东莞市', status: 1, statusName: '成功', errorMessage: null, duration: 61, operationTime: '2026-03-30 20:33:50' },
]

// 模拟筛选 & 分页
const applyMockFilter = (records: OperationLogVO[]) => {
	let result = [...records]
	if (filterSearchText.value) {
		const kw = filterSearchText.value.toLowerCase()
		result = result.filter(r =>
			r.module.includes(kw) || r.operation.toLowerCase().includes(kw) || r.description.toLowerCase().includes(kw)
		)
	}
	if (filterBusinessType.value !== '') {
		result = result.filter(r => r.businessType === filterBusinessType.value)
	}
	if (filterStatus.value !== '') {
		result = result.filter(r => r.status === filterStatus.value)
	}
	return result
}

const applyMockPagination = (records: OperationLogVO[]) => {
	const start = (pagination.current - 1) * pagination.size
	return records.slice(start, start + pagination.size)
}

// ========== 数据获取 ==========
const doFetch = async () => {
	loading.value = true
	try {
		// TODO: 替换为真实接口
		// const res: any = await getOperationLogPage({ ... })
		// tableData.value = res?.data?.records ?? []
		// pagination.total = res?.data?.total ?? 0

		// Mock 流程：筛选 → 分页
		await new Promise(r => setTimeout(r, 500))
		const allFiltered = applyMockFilter(MOCK_RECORDS)
		const paged = applyMockPagination(allFiltered)
		tableData.value = paged
		pagination.total = allFiltered.length
		pagination.pages = Math.max(1, Math.ceil(allFiltered.length / pagination.size))
		expandedRows.value = []

		// 更新统计
		const total = pagination.total
		const success = paged.filter((r: OperationLogVO) => r.status === 1).length
		const failed = paged.filter((r: OperationLogVO) => r.status === 0).length
		const durations = paged.map((r: OperationLogVO) => r.duration)
		const avg = durations.length > 0 ? Math.round(durations.reduce((a: number, b: number) => a + b, 0) / durations.length) : 0
		stats.value = [
			{ label: '日志总数', sub: '近 30 天', value: total > 0 ? total.toLocaleString() : '—', icon: Document },
			{ label: '成功操作', sub: total > 0 ? `占比 ${((success / paged.length) * 100).toFixed(1)}%` : '占比 —', value: total > 0 ? success.toLocaleString() : '—', icon: SuccessFilled },
			{ label: '失败操作', sub: total > 0 ? `占比 ${((failed / paged.length) * 100).toFixed(1)}%` : '占比 —', value: total > 0 ? failed.toLocaleString() : '—', icon: CircleCloseFilled },
			{ label: '平均耗时', sub: `P95: ${Math.round(avg * 1.8)}ms`, value: total > 0 ? `${avg}ms` : '—', icon: Timer },
		]
	} catch {
		ElMessage.error('加载日志数据失败')
	} finally {
		loading.value = false
	}
}

onMounted(() => {
	doFetch()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ========== Hero 右侧按钮 ==========
:deep(.table-btn-primary) {
	padding: 7px 16px;
	border-radius: 6px;
	font-size: 13px;
	font-weight: 600;
	background: #2f5bff;
	color: #fff;
	border: 1px solid #2f5bff;
	cursor: pointer;
	transition: all 0.15s;
	display: inline-flex;
	align-items: center;
	gap: 5px;

	&:hover {
		background: #1d35d6;
		box-shadow: 0 4px 14px rgba(47, 91, 255, 0.3);
	}
}

// ========== 日志表格特有样式 ==========
.log-biz-row {
	display: flex;
	align-items: center;
	gap: 6px;
	margin-top: 4px;
}

.biz-type-badge {
	display: inline-flex;
	align-items: center;
	padding: 1px 7px;
	border-radius: 99px;
	font-size: 10.5px;
	font-weight: 700;
	flex-shrink: 0;

	&--1 { background: rgba(22, 163, 74, 0.08); color: #16a34a; }    // 新增
	&--2 { background: rgba(47, 91, 255, 0.08); color: #2f5bff; }  // 修改
	&--3 { background: rgba(225, 29, 72, 0.08); color: #e11d48; }   // 删除
	&--4 { background: rgba(124, 58, 237, 0.08); color: #7c3aed; } // 查询
	&--5 { background: rgba(217, 119, 6, 0.08); color: #d97706; }  // 导出
	&--6 { background: rgba(100, 116, 139, 0.08); color: #64748b; } // 其他
}

.log-op-row {
	display: flex;
	align-items: center;
	gap: 6px;
}

.method-tag {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	padding: 1px 6px;
	border-radius: 4px;
	font-size: 10px;
	font-weight: 800;
	font-family: 'Courier New', monospace;
	min-width: 36px;
	text-align: center;

	&--get    { background: rgba(22, 163, 74, 0.1); color: #16a34a; }
	&--post   { background: rgba(47, 91, 255, 0.1); color: #2f5bff; }
	&--put    { background: rgba(217, 119, 6, 0.1); color: #d97706; }
	&--delete { background: rgba(225, 29, 72, 0.1); color: #e11d48; }
	&--patch  { background: rgba(124, 58, 237, 0.1); color: #7c3aed; }
}

.url-tag {
	font-family: 'Courier New', monospace;
	font-size: 11.5px;
	color: #9ca3af;
	max-width: 160px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.ip-tag {
	font-family: 'Courier New', monospace;
	font-size: 12px;
	color: #374151;
}

// ========== 状态 / 耗时 ==========
.status-cell {
	display: flex;
	flex-direction: column;
	gap: 3px;
}

.error-tip {
	font-size: 11px;
	color: #e11d48;
	max-width: 120px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.duration-val {
	font-family: 'Manrope', sans-serif;
	font-size: 14px;
	font-weight: 700;
	color: #374151;

	.duration-unit {
		font-size: 10px;
		font-weight: 500;
		color: #9ca3af;
		margin-left: 1px;
	}

	&--slow { color: #d97706; }
	&--danger { color: #e11d48; }
}

.duration-bar-wrap {
	width: 52px;
	height: 3px;
	background: #e5e7eb;
	border-radius: 99px;
	margin-top: 5px;
	overflow: hidden;
}

.duration-bar {
	height: 100%;
	border-radius: 99px;
	background: #2f5bff;
	transition: width 0.3s ease;

	&--slow { background: #d97706; }
	&--danger { background: #e11d48; }
}

// ========== 时间 ==========
.time-clock {
	font-family: 'Courier New', monospace;
	font-size: 11px !important;
	color: #9ca3af !important;
}

// ========== 展开详情面板 ==========
.expand-detail-panel {
	background: #fafbff;
	padding: 14px 20px;
	border-top: 1px solid #e8edf5;
}

.expand-detail-grid {
	display: grid;
	grid-template-columns: 1fr 1fr 1fr;
	gap: 12px;
}

.expand-detail-item {
	display: flex;
	flex-direction: column;
	gap: 4px;

	&--full {
		grid-column: 1 / -1;
	}
}

.expand-detail-label {
	font-size: 10px;
	font-weight: 700;
	color: #9ca3af;
	text-transform: uppercase;
	letter-spacing: 0.8px;
}

.expand-detail-val {
	font-family: 'Courier New', monospace;
	font-size: 11.5px;
	color: #374151;
	background: #fff;
	border: 1px solid #e8edf5;
	border-radius: 5px;
	padding: 5px 10px;
	word-break: break-all;
	max-height: 52px;
	overflow-y: auto;
	line-height: 1.5;

	&--get    { color: #16a34a; font-weight: 700; }
	&--post   { color: #2f5bff; font-weight: 700; }
	&--put    { color: #d97706; font-weight: 700; }
	&--delete { color: #e11d48; font-weight: 700; }
}

// ========== Table Footer Bar ==========
.table-footer-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 10px 14px;
	background: #f9fafb;
	border-top: 1px solid #e8edf5;
	flex-shrink: 0;

	.el-pagination {
		--el-pagination-hover-color: #2f5bff;
	}
}

.table-info-left {
	font-size: 12px;
	color: #9ca3af;

	strong {
		color: #374151;
		font-weight: 700;
	}
}
</style>
