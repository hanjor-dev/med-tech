<template>
	<list-template ref="listTemplateRef" page-class="param" hero-eyebrow="系统管理" hero-title="系统参数配置"
		hero-desc="集中管理运行时可动态调整的配置参数，支持分组、类型筛选与敏感值保护。修改立即生效，无需重启服务。" filter-searchable filter-search-placeholder="搜索配置键或名称…"
		:stats="stats" :filter-selects="filterSelects" filter-create-label="新建配置" @filter-search="handleSearch"
		@filter-change="handleFilterChange" @filter-create="handleCreate">
		<div class="page-body-panel panel-flex-1">
			<el-card class="list-card" shadow="never">
				<template #header>
					<div class="card-header">
						<span class="card-title">配置分组</span>
					</div>
				</template>
				<div class="type-list" style="padding:0;">
					<div v-for="group in filteredGroups" :key="group.value" class="type-item"
						:class="{ 'is-active': activeGroup === group.value }" @click="handleSelectGroup(group.value)">
						<div class="type-item__icon">
							<el-icon>
								<component :is="group.icon" />
							</el-icon>
						</div>
						<div class="type-item__info">
							<div class="type-item__name">{{ group.label }}</div>
							<div class="type-item__count">{{ getGroupCount(group.value) }} 项</div>
						</div>
						<span class="type-item__badge">{{ getGroupCount(group.value) }}</span>
					</div>
				</div>
			</el-card>
		</div>
		<div class="page-body-panel panel-flex-4 ml-10">
			<el-card class="list-card" shadow="never">
				<template #header>
					<div class="card-header">
						<span class="card-title">配置列表</span>
					</div>
				</template>
				<!-- 有选中类型：显示数据表格 -->
				<div v-if="activeGroup" class="roles-list-wrap">
					<el-table :data="tableData" :header-cell-style="{ background: '#f9fafb' }" v-loading="loading">
						<el-table-column label="配置项" min-width="28%">
							<template #default="{ row }">
								<div>
									<div class="role-name">
										{{ row.configName }}
										<span v-if="row.isSystem === 1" class="system-badge">
											<el-icon>
												<Lock />
											</el-icon>
											内置
										</span>
									</div>
									<div class="role-description">{{ row.configDesc || '—' }}</div>
								</div>
							</template>
						</el-table-column>

						<el-table-column label="配置键" min-width="18%">
							<template #default="{ row }">
								<code class="role-code-tag">{{ row.configKey }}</code>
							</template>
						</el-table-column>

						<el-table-column label="配置值" min-width="20%">
							<template #default="{ row }">
								<!-- JSON 类型 -->
								<div v-if="row.configType === 'json'" class="config-value-preview">
									<span class="json-bracket">{</span>
									<span class="json-toggle" @click.stop="toggleJsonView(row)">
										{{ row._jsonExpanded ? '收起' : '查看 JSON' }}
									</span>
									<div v-if="row._jsonExpanded" class="json-preview">
										<pre>{{ formatJson(row.configValue) }}</pre>
									</div>
								</div>
								<!-- 其他类型 -->
								<div v-else class="config-value-preview">
									<span :class="{ 'is-masked': !row._valueVisible }">
										{{ row._valueVisible ? row.configValue : maskValue(row.configValue) }}
									</span>
									<span v-if="isSensitive(row)" class="value-toggle" @click.stop="toggleValueVisible(row)">
										{{ row._valueVisible ? '隐藏' : '显示' }}
									</span>
								</div>
							</template>
						</el-table-column>

						<el-table-column label="类型" width="90">
							<template #default="{ row }">
								<span class="type-badge" :class="`type-badge--${row.configType}`">
									{{ configTypeNameMap[row.configType] }}
								</span>
							</template>
						</el-table-column>

						<el-table-column label="属性" width="90">
							<template #default="{ row }">
								<span class="public-badge">
									<el-icon>
										<component :is="row.isPublic === 1 ? Hide : View" />
									</el-icon>
									{{ row.isPublic === 1 ? '私密' : '公开' }}
								</span>
							</template>
						</el-table-column>

						<el-table-column label="状态" width="80">
							<template #default="{ row }">
								<span class="status-badge"
									:class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
									{{ row.status === 1 ? '正常' : '禁用' }}
								</span>
							</template>
						</el-table-column>

						<el-table-column label="操作" width="100" fixed="right">
							<template #default="{ row }">
								<div class="table-actions">
									<el-tooltip :content="row.isSystem === 1 ? '系统内置，不可编辑' : '编辑'" placement="top" :show-after="400">
										<el-button text class="action-btn" :class="{ 'is-disabled': row.isSystem === 1 }"
											:disabled="row.isSystem === 1" @click="handleEdit(row)"><span class="iconfont icon-bianji"></span></el-button>
									</el-tooltip>
									<el-tooltip :content="row.isSystem === 1 ? '系统内置，不可删除' : '删除'" placement="top" :show-after="400">
										<el-button text class="action-btn action-btn--danger"
											:class="{ 'is-disabled': row.isSystem === 1 }" :disabled="row.isSystem === 1"
											@click="handleDelete(row)"><span class="iconfont icon-shanchu"></span></el-button>
									</el-tooltip>
								</div>
							</template>
						</el-table-column>

						<template #empty>
							<el-empty description="暂无配置数据" :image-size="80" />
						</template>
					</el-table>
					<page-box :currentPage="pagination.current" :pageSize="pagination.size" :totalCount="pagination.total"
          @current-change="handlePageChange" @size-change="handleSizeChange" />
				</div>

				<!-- 未选中类型：空状态 -->
				<div v-else class="dict-data-empty">
					<el-empty description="请从左侧选择一个字典类型" :image-size="80" />
				</div>
			</el-card>
		</div>
	</list-template>

	<!-- Config Dialog: Create / Edit -->
	<dialog-modal v-model="dialogVisible" :title="editingConfig ? '编辑配置' : '新建配置'"
		:subtitle="editingConfig ? '修改配置值将立即生效' : '新增自定义配置参数'" width="560px" @modal-close="dialogVisible = false"
		@modal-confirm="handleSave">
		<div class="dialog-shell">
			<el-form ref="formRef" :model="form" :rules="rules" label-position="top">
				<el-row :gutter="16">
					<el-col :span="12">
						<el-form-item label="配置键" prop="configKey">
							<el-input v-model="form.configKey" placeholder="如：session.timeout" clearable />
							<div class="form-hint">{{ editingConfig ? '系统内置标识，无法修改' : '全局唯一标识，支持英文"."分层级' }}</div>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="配置分组" prop="configGroup">
							<el-select v-model="form.configGroup" placeholder="请选择" style="width: 100%">
								<el-option label="系统配置" value="system" />
								<el-option label="安全配置" value="security" />
								<el-option label="上传配置" value="upload" />
								<el-option label="其他配置" value="other" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="配置类型" prop="configType">
							<el-select v-model="form.configType" placeholder="请选择" style="width: 100%">
								<el-option label="字符串" value="string" />
								<el-option label="数值" value="number" />
								<el-option label="布尔" value="boolean" />
								<el-option label="JSON" value="json" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="配置名称" prop="configName">
							<el-input v-model="form.configName" placeholder="如：会话超时时间" clearable />
						</el-form-item>
					</el-col>
					<el-col :span="24">
						<el-form-item label="配置值" prop="configValue">
							<el-input v-if="form.configType !== 'boolean'" v-model="form.configValue" :placeholder="valuePlaceholder"
								clearable />
							<div v-if="form.configType === 'boolean'">
								<el-switch v-model="form.configValue" active-value="true" inactive-value="false" active-text="启用"
									inactive-text="禁用" />
							</div>
							<div v-if="valueHint" class="form-hint">{{ valueHint }}</div>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="排序值">
							<el-input-number v-model="form.sort" :min="0" :max="9999" controls-position="right" style="width: 100%" />
							<div class="form-hint">升序排列，数值越小越靠前</div>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="状态">
							<el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="正常"
								inactive-text="禁用" />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item>
							<template #label>
								<span>是否公开
									<span class="form-hint">(公开配置无需登录即可查询)</span>	
								</span>
							</template>
							<el-switch v-model="form.isPublic" :active-value="1" :inactive-value="0" />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item>
							<template #label>
								<span>系统内置
									<span class="form-hint">(系统内置配置不可删除)</span>	
								</span>
							</template>
							<el-switch v-model="form.isSystem" :active-value="1" :inactive-value="0"/>
						</el-form-item>
					</el-col>
					<el-col :span="24">
						<el-form-item label="配置说明">
							<el-input v-model="form.configDesc" type="textarea" :rows="3" placeholder="请输入配置说明或备注信息（可选）…"
								maxlength="256" show-word-limit />
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
		</div>
	</dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
	Plus, Lock, View, Hide, Refresh, Download,
	Setting, FolderOpened, Grid, Key,
} from '@element-plus/icons-vue'
import listTemplate, { type FilterSelect } from '@/components/listTemplate.vue'
import dialogModal from '@/components/dialogModal.vue'
import {
	getConfigList, createConfig, updateConfig, deleteConfig,
	type ConfigVO,
} from '@/api/param'
import PageBox from '@/components/pageBox.vue'

// ── Types ─────────────────────────────────────────────────────────────────────
type ConfigType = 'string' | 'number' | 'boolean' | 'json'
type ConfigGroup = 'system' | 'security' | 'upload' | 'other'

interface ConfigRow extends ConfigVO {
	_valueVisible?: boolean
	_jsonExpanded?: boolean
}

interface Pagination {
	total: number
	size: number
	current: number
	pages: number
}

interface GroupDef {
	label: string
	value: ConfigGroup
	icon: any
}

interface StatDef {
	label: string
	sub?: string
	value: number | string
	icon: any
}

// ── Refs ─────────────────────────────────────────────────────────────────────
const listTemplateRef = ref<InstanceType<typeof listTemplate>>()
const tableData = ref<ConfigRow[]>([])
const allData = ref<ConfigRow[]>([])
const loading = ref(false)

// Group sidebar
const activeGroup = ref<ConfigGroup>('system')

// Local filter state (mirrors listTemplate's filterSelects)
const filterSearchText = ref('')
const filterConfigType = ref('')
const filterStatus = ref<number | ''>('')

// Pagination
const pagination = reactive<Pagination>({ total: 0, size: 10, current: 1, pages: 1 })

// Stats
const stats = ref<StatDef[]>([])

// Dialog
const dialogVisible = ref(false)
const editingConfig = ref<ConfigRow | null>(null)
const formRef = ref<FormInstance>()

const form = ref({
	configKey: '',
	configName: '',
	configValue: '',
	configType: 'string' as ConfigType,
	configGroup: 'system' as ConfigGroup,
	configDesc: '',
	isSystem: 0 as 0 | 1,
	isPublic: 1 as 0 | 1,
	sort: 0,
	status: 1 as 0 | 1,
})

const rules: FormRules = {
	configKey: [
		{ required: true, message: '请输入配置键', trigger: 'blur' },
		{ pattern: /^[a-zA-Z][a-zA-Z0-9._-]{0,63}$/, message: '配置键格式不正确（英文开头，最多64字符）', trigger: 'blur' },
	],
	configName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
	configGroup: [{ required: true, message: '请选择配置分组', trigger: 'change' }],
	configType: [{ required: true, message: '请选择配置类型', trigger: 'change' }],
}

// ── Constants ────────────────────────────────────────────────────────────────
const configTypeNameMap: Record<string, string> = {
	string: '字符串', number: '数值', boolean: '布尔', json: 'JSON',
}

const ALL_GROUPS: GroupDef[] = [
	{ label: '系统配置', value: 'system', icon: Setting },
	{ label: '安全配置', value: 'security', icon: Key },
	{ label: '上传配置', value: 'upload', icon: Grid },
	{ label: '其他配置', value: 'other', icon: FolderOpened },
]

// filterSelects: used by listTemplate for rendering default filter bar
// (we hide default filter bar via slot, but pass it so the search input is wired up)
const filterSelects: FilterSelect[] = [
	{
		modelKey: 'configType', placeholder: '全部类型', options: [
			{ label: '字符串', value: 'string' },
			{ label: '数值', value: 'number' },
			{ label: '布尔', value: 'boolean' },
			{ label: 'JSON', value: 'json' },
		]
	},
	{
		modelKey: 'status', placeholder: '全部状态', options: [
			{ label: '正常', value: 1 },
			{ label: '禁用', value: 0 },
		]
	},
]

// ── Computed ─────────────────────────────────────────────────────────────────
const filteredGroups = computed(() => ALL_GROUPS)

const valuePlaceholder = computed(() => ({
	string: '请输入配置值…',
	number: '请输入数字，如：7200',
	json: '{ "key": "value" }',
} as Record<string, string>)[form.value.configType] ?? '请输入配置值…')

const valueHint = computed(() => ({
	number: '数值类型，请输入整数或小数',
	boolean: '布尔类型，通过下方开关选择 true / false',
	json: 'JSON 类型，请确保输入合法的 JSON 字符串',
} as Record<string, string>)[form.value.configType] ?? '')

// ── Methods ──────────────────────────────────────────────────────────────────
const getGroupCount = (group: ConfigGroup) =>
	allData.value.filter(d => d.configGroup === group).length

const handleSelectGroup = (group: ConfigGroup) => {
	activeGroup.value = group
	pagination.current = 1
	doFetch()
}

const handleSearch = (kw: string) => {
	filterSearchText.value = kw
	pagination.current = 1
	doFetch()
}

const handleFilterChange = (_key: string, _val: any) => {
	if (_key === 'configType') filterConfigType.value = _val
	if (_key === 'status') filterStatus.value = _val
	pagination.current = 1
	doFetch()
}

const handleReset = () => {
	filterSearchText.value = ''
	filterConfigType.value = ''
	filterStatus.value = ''
	activeGroup.value = 'system'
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

const maskValue = (value: string): string =>
	!value ? '—' : '••••••••'

const isSensitive = (row: ConfigRow): boolean =>
	!!row.configValue && row.configValue.length > 0

const toggleValueVisible = (row: ConfigRow) => {
	row._valueVisible = !row._valueVisible
}

const toggleJsonView = (row: ConfigRow) => {
	row._jsonExpanded = !row._jsonExpanded
}

const formatJson = (value: string): string => {
	try { return JSON.stringify(JSON.parse(value), null, 2) }
	catch { return value }
}

const updateStats = () => {
	const data = allData.value
	stats.value = [
		{ label: '配置总数', value: data.length, sub: '系统配置', icon: Setting },
		{ label: '系统内置', value: data.filter(d => d.isSystem === 1).length, sub: '不可修改', icon: Lock },
		{ label: '已启用', value: data.filter(d => d.status === 1).length, sub: '正常运行', icon: Setting },
		{ label: '已禁用', value: data.filter(d => d.status === 0).length, sub: '已停用', icon: Setting },
	]
}

// ── Fetch ─────────────────────────────────────────────────────────────────────
const buildParams = () => ({
	pageNum: pagination.current,
	pageSize: pagination.size,
	configKey: filterSearchText.value || undefined,
	configName: filterSearchText.value || undefined,
	configGroup: activeGroup.value || undefined,
	configType: (filterConfigType.value as ConfigType) || undefined,
	status: (filterStatus.value !== '' ? filterStatus.value : undefined) as 0 | 1 | undefined,
})

const doFetch = async () => {
	loading.value = true
	try {
		const res = await getConfigList(buildParams())
		if (res?.records) {
			allData.value = (res.records as ConfigVO[]).map((d: ConfigVO) => ({
				...d,
				_valueVisible: false,
				_jsonExpanded: false,
			}))
			console.log(allData.value, 'allData.value')
			tableData.value = allData.value
			pagination.total = res.total
			pagination.pages = res.pages
		}
		updateStats()
	} finally {
		loading.value = false
	}
}

// ── Dialog ────────────────────────────────────────────────────────────────────
const handleCreate = () => {
	editingConfig.value = null
	form.value = {
		configKey: '', configName: '', configValue: '',
		configType: 'string',
		configGroup: (activeGroup.value as ConfigGroup) || 'system',
		configDesc: '', isSystem: 0, isPublic: 1, sort: 0, status: 1,
	}
	dialogVisible.value = true
}

const handleEdit = (row: ConfigRow) => {
	if (row.isSystem === 1) return
	editingConfig.value = row
	form.value = {
		configKey: row.configKey, configName: row.configName,
		configValue: row.configValue,
		configType: row.configType as ConfigType,
		configGroup: row.configGroup as ConfigGroup,
		configDesc: row.configDesc || '',
		isSystem: row.isSystem, isPublic: row.isPublic,
		sort: row.sort, status: row.status,
	}
	dialogVisible.value = true
}

const handleSave = async () => {
	if (!formRef.value) return
	await formRef.value.validate(async (valid) => {
		if (!valid) return
		try {
			if (editingConfig.value) {
				const payload = {
					configName: form.value.configName,
					configValue: form.value.configValue,
					configType: form.value.configType,
					configGroup: form.value.configGroup,
					configDesc: form.value.configDesc,
					isPublic: form.value.isPublic,
					sort: form.value.sort,
					status: form.value.status,
				}
				await updateConfig(editingConfig.value.id, payload)
				ElMessage.success('修改成功')
				dialogVisible.value = false
				doFetch()
			} else {
				const payload = {
					configKey: form.value.configKey,
					configName: form.value.configName,
					configValue: form.value.configValue || undefined,
					configType: form.value.configType,
					configGroup: form.value.configGroup,
					configDesc: form.value.configDesc || undefined,
					isPublic: form.value.isPublic,
					sort: form.value.sort,
					status: form.value.status,
				}
				await createConfig(payload)
				ElMessage.success('创建成功')
				dialogVisible.value = false
				doFetch()
			}
		} catch {
			// handled by interceptor
		}
	})
}

const handleDelete = async (row: ConfigRow) => {
	if (row.isSystem === 1) return
	try {
		await ElMessageBox.confirm(
			`确定要删除配置「${row.configName}」吗？删除后不可恢复。`,
			'删除确认',
			{ type: 'error', confirmButtonText: '删除', cancelButtonText: '取消', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
		)
		await deleteConfig(row.id)
		ElMessage.success('删除成功')
		doFetch()
	} catch {
		// user cancelled
	}
}

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(() => { doFetch() })
</script>

<style lang="scss" scoped>

.config-value-preview {
	display: flex;
	align-items: center;
	gap: 5px;

	.is-masked {
		filter: blur(3px);
		user-select: none;
		letter-spacing: 2px;
	}
}

.value-toggle {
	font-family: inherit;
	font-style: italic;
	font-size: 11px;
	color: #2f5bff;
	cursor: pointer;
	transition: color 0.15s;
	white-space: nowrap;

	&:hover {
		color: #1d35d6;
	}
}

.json-bracket {
	color: #7c3aed;
	font-weight: 700;
}

.json-toggle {
	font-family: inherit;
	font-style: italic;
	font-size: 11px;
	color: #7c3aed;
	cursor: pointer;

	&:hover {
		color: #5b21b6;
	}
}

.json-preview {
	position: absolute;
	z-index: 100;
	background: #1c1917;
	border-radius: 10px;
	padding: 12px 14px;
	min-width: 260px;
	max-width: 380px;
	box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
	border: 1px solid rgba(255, 255, 255, 0.06);

	pre {
		font-family: 'SF Mono', 'Cascadia Code', Consolas, monospace;
		font-size: 11.5px;
		line-height: 1.7;
		color: #a5f3fc;
		margin: 0;
		white-space: pre-wrap;
		word-break: break-all;
	}
}
</style>
