<template>
  <dialog-modal ref="dialogRef" v-model="visible" :title="dialogTitle" :subtitle="dialogSubtitle" width="960px"
    :show-footer="true" @modal-close="visible = false">
    <div class="ocd-root">
      <!-- 01 基础信息 -->
      <div class="ocd-section" :class="{ 'ocd-section--disabled': !canEditBasicInfo }">
        <div class="ocd-section-header">
          <span class="ocd-section-num">01</span>
          <span class="ocd-section-title">基础信息</span>
          <span v-if="!canEditBasicInfo" class="ocd-section-tip">（仅查看）</span>
          <span class="ocd-section-line"></span>
        </div>
        <div class="ocd-fields-grid">
          <div class="ocd-field ocd-field--required">
            <label class="ocd-field-label">订单类型</label>
            <el-select v-model="form.orderType" placeholder="请选择订单类型" style="width: 100%" :disabled="!canEditBasicInfo">
              <el-option label="医疗器械" :value="1" />
              <el-option label="非医疗器械" :value="2" />
            </el-select>
          </div>
          <div class="ocd-field ocd-field--required">
            <label class="ocd-field-label">是否需要实体交付</label>
            <el-select v-model="form.needsPhysicalDelivery" placeholder="请选择" style="width: 100%"
              :disabled="!canEditBasicInfo">
              <el-option label="是（需要实体交付）" :value="1" />
              <el-option label="否（仅设计服务）" :value="0" />
            </el-select>
          </div>
          <div class="ocd-field ocd-field--required">
            <label class="ocd-field-label">业务类型</label>
            <el-select v-model="form.businessType" placeholder="请选择业务类型" style="width: 100%"
              :disabled="!canEditBasicInfo">
              <el-option v-for="item in businessTypeOptions" :key="item.value" :label="item.label"
                :value="item.value" />
            </el-select>
          </div>
          <div class="ocd-field ocd-field--required">
            <label class="ocd-field-label">医院</label>
            <el-select v-model="form.hospitalId" placeholder="请选择医院" filterable clearable style="width: 100%"
              @change="onHospitalChange" :disabled="!canEditBasicInfo">
              <el-option v-for="item in hospitalOptions" :key="item.id" :label="item.hospitalName" :value="item.id" />
            </el-select>
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">医生姓名</label>
            <el-autocomplete v-model="form.doctorName" :fetch-suggestions="queryDoctorSuggestions" placeholder="支持智能联想"
              clearable :disabled="!canEditPatientInfo" :debounce="300" value-key="doctorName" @select="onDoctorSelect"
              @change="(val: string) => { if (!val) { form.doctorId = undefined; form.doctorPhone = ''; form.hospitalDeptId = undefined; form.hospitalDeptName = '' } }">
              <template #default="{ item }">
                <div class="doctor-suggestion-item">
                  <span class="doctor-suggestion-name">{{ item.doctorName }}</span>
                  <span class="doctor-suggestion-dept">{{ item.hospitalDeptName || '未分配科室' }}</span>
                  <span class="doctor-suggestion-phone" v-if="item.doctorPhone">{{ item.doctorPhone }}</span>
                </div>
              </template>
            </el-autocomplete>
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">医生电话</label>
            <el-input v-model="form.doctorPhone" placeholder="请输入医生电话" clearable :disabled="!canEditPatientInfo" />
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">科室</label>
            <el-select v-model="form.hospitalDeptId" placeholder="请选择科室" filterable clearable style="width: 100%"
              :disabled="!canEditBasicInfo">
              <el-option v-for="item in deptOptions" :key="item.id" :label="item.hospitalDeptName" :value="item.id" />
            </el-select>
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">是否加急</label>
            <el-select v-model="form.isUrgent" placeholder="是否加急" style="width: 100%" :disabled="!canEditBasicInfo">
              <el-option label="否" :value="0" />
              <el-option label="是（加急处理）" :value="1" />
            </el-select>
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">是否邮寄</label>
            <el-select v-model="form.isPostal" placeholder="是否邮寄" style="width: 100%" @change="onPostalChange"
              :disabled="!canEditBasicInfo">
              <el-option label="否" :value="0" />
              <el-option label="是" :value="1" />
            </el-select>
          </div>
          <div class="ocd-field" v-if="form.isPostal === 1">
            <label class="ocd-field-label">邮寄地址</label>
            <el-input v-model="form.postalAddress" placeholder="请输入邮寄地址" clearable :disabled="!canEditBasicInfo" />
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">期望交付时间</label>
            <el-date-picker v-model="form.expectedDeliveryDate" type="datetime" placeholder="选择期望交付时间"
              format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%"
              :disabled="!canEditBasicInfo" />
          </div>
        </div>
      </div>

      <!-- 02 患者信息 -->
      <div class="ocd-section" :class="{ 'ocd-section--disabled': !canEditPatientInfo }">
        <div class="ocd-section-header">
          <span class="ocd-section-num">02</span>
          <span class="ocd-section-title">患者信息</span>
          <span v-if="!canEditPatientInfo" class="ocd-section-tip">（仅查看）</span>
          <span class="ocd-section-line"></span>
        </div>
        <div class="ocd-fields-grid">
          <div class="ocd-field ocd-field--required">
            <label class="ocd-field-label">患者姓名</label>
            <el-input v-model="form.patientName" placeholder="请输入患者姓名" clearable :disabled="!canEditPatientInfo" />
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">患者性别</label>
            <el-select v-model="form.patientGender" placeholder="请选择性别" clearable style="width: 100%"
              :disabled="!canEditPatientInfo">
              <el-option v-for="item in genderOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
          <div class="ocd-field">
            <label class="ocd-field-label">患者年龄</label>
            <el-input-number v-model="form.patientAge" :min="0" :max="150" placeholder="年龄" style="width: 100%"
              controls-position="right" :disabled="!canEditPatientInfo" />
          </div>
        </div>
      </div>

      <!-- 04 重建项目 -->
      <div class="ocd-section" :class="{ 'ocd-section--disabled': !canEditRebuildItems }">
        <div class="ocd-section-header">
          <span class="ocd-section-num">03</span>
          <span class="ocd-section-title">重建项目</span>
          <span v-if="!canEditRebuildItems" class="ocd-section-tip">（仅查看）</span>
          <span class="ocd-section-badge">{{ form.items.length }}</span>
          <span class="ocd-section-line"></span>
        </div>

        <!-- 已添加的项目卡片 -->
        <div class="rebuild-items-list" v-if="form.items.length > 0">
          <div v-for="(item, idx) in form.items" :key="idx" class="rebuild-item-card">
            <div class="rebuild-item-card__header">
              <span class="rebuild-item-badge">{{ String(idx + 1).padStart(2, '0') }}</span>
              <span class="rebuild-item-name">{{ item.bodyPartName }} / {{ item.projectName }}</span>
              <span class="rebuild-item-hours" v-if="item.projectEstimatedHours">{{ item.projectEstimatedHours
              }}h</span>
              <el-button v-if="canEditRebuildItems" link type="danger" size="small"
                @click="removeRebuildItem(idx)">删除</el-button>
            </div>
            <div class="rebuild-item-form-row" v-if="item.projectDesc">
              <span class="rebuild-item-label">项目说明：</span>{{ item.projectDesc }}
            </div>
            <div class="rebuild-item-form-row" v-if="item.formingRequirement">
              <span class="rebuild-item-label">成形需求：</span>{{ item.formingRequirement }}
            </div>
            <div class="rebuild-item-form-row" v-if="item.otherRequirement">
              <span class="rebuild-item-label">其他要求：</span>{{ item.otherRequirement }}
            </div>
          </div>
        </div>
        <!-- 添加项目表单 -->
        <div class="rebuild-add-form" v-if="canEditRebuildItems">
          <div class="rebuild-add-row">
            <el-select v-model="addForm.bodyPartId" placeholder="选择部位" size="default" style="width:130px" clearable
              @change="onAddBodyPartChange">
              <el-option v-for="bp in bodyPartOptionsFlat" :key="bp.value" :label="bp.label"
                :value="Number(bp.value)" />
            </el-select>
            <el-select v-model="addForm.categoryCode" placeholder="选择分类" size="default" style="width:130px" clearable
              @change="onAddCategoryChange">
              <el-option v-for="c in categoryOptions" :key="c.value" :label="c.label" :value="c.value" />
            </el-select>
            <el-select v-model="addForm.projectId" placeholder="选择项目" size="default" style="flex:1" clearable filterable
              :disabled="!addForm.categoryCode || !addForm.bodyPartId" @change="onAddProjectChange">
              <el-option v-for="p in getProjectOptionsForAdd()" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
            <el-button type="primary" :disabled="!addForm.projectId" @click="addRebuildItem">添加</el-button>
          </div>
          <div class="rebuild-add-detail" v-if="addForm.projectId">
            <div class="rebuild-add-info-row" v-if="addForm.estimatedHours">
              <span class="rebuild-item-label">预计耗时：</span>
              <span>{{ addForm.estimatedHours }}h</span>
            </div>
            <el-space fill="true" wrap>
              <el-input type="textarea" v-model="addForm.projectDesc" placeholder="填写项目说明（可选）" clearable />
              <el-input type="textarea" v-model="addForm.formingRequirement" placeholder="填写成形需求（可选）" clearable />
              <el-input type="textarea" v-model="addForm.otherRequirement" placeholder="填写其他要求（可选）" clearable />
            </el-space>
          </div>
        </div>
      </div>
    </div>

    <template #footer-btn>
      <el-button class="btn btn-ghost" @click="visible = false">取消</el-button>
      <el-button class="btn btn-ghost" v-if="!isModifyMode" @click="handleSaveDraft" :loading="savingDraft">保存为草稿</el-button>
      <el-button class="btn btn-primary" v-if="!isModifyMode" type="primary" @click="handleSaveAndUpload" :loading="saving">
        下一步，上传附件
      </el-button>
      <el-button class="btn btn-primary" v-else type="primary" @click="handleSaveModified" :loading="saving">
        确认修改
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed, nextTick } from 'vue'
import type { DialogInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import dialogModal from '@/components/dialogModal.vue'
import { useUserInfo } from '@/stores/userInfo'
import { draftSave, draftSubmit, orderCreate, modifyExecute, type DraftDTO, type DraftDetailVO, type ModifyApplyDetailVO, type OrderVO } from '@/api/order'
import { doctorList, type DoctorVO } from '@/api/doctor'
import { hospitalOptions as fetchHospitalOptions, type HospitalOptionVO } from '@/api/hospital'
import { hospitalDeptList } from '@/api/hospitalDept'
import { bodyPartOptions, type BodyPartOptionVO } from '@/api/bodyPart'
import { rebuildProjectByBodyPart, type RebuildProjectVO } from '@/api/rebuildProject'
import { getDictOptions, type DictOption } from '@/utils/dict'

// ============================================================
// Props / Emits
// ============================================================
const props = defineProps<{
  modelValue: boolean
  draft?: DraftDetailVO | null
  orderData?: OrderVO | null
  applyTypeCodes?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
  (e: 'saveAndUpload', draftId: number | null, formData: DraftDTO): void
}>()

// ============================================================
// 弹框控制
// ============================================================
const dialogRef = ref<DialogInstance>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

// ============================================================
// 对话框标题
// ============================================================
const isModifyMode = computed(() => !!props.orderData)
const dialogTitle = computed(() => {
  if (isModifyMode.value) return '修改订单'
  return props.draft ? '编辑草稿' : '新建订单'
})
const dialogSubtitle = computed(() => {
  if (isModifyMode.value) return `订单 #${props.orderData?.orderCode || ''}`
  return props.draft ? `草稿 #${props.draft.id}` : ''
})

// ============================================================
// 修改模式 - 可编辑区域判断
// ============================================================
const canEditBasicInfo = computed(() => {
  if (!isModifyMode.value) return true
  const codes = props.applyTypeCodes || ''
  return codes.includes('14.1')
})

const canEditPatientInfo = computed(() => {
  if (!isModifyMode.value) return true
  const codes = props.applyTypeCodes || ''
  return codes.includes('14.1')
})

const canEditRebuildItems = computed(() => {
  if (!isModifyMode.value) return true
  const codes = props.applyTypeCodes || ''
  return codes.includes('14.3')
})

// ============================================================
// 表单数据
// ============================================================
interface OrderItemForm {
  id?: number
  bodyPartId: number
  bodyPartName: string
  projectId: number
  projectName: string
  projectEstimatedHours: number
  categoryCode: string
  categoryName: string
  projectDesc: string
  formingRequirement: string
  otherRequirement: string
  sortOrder?: number
}

interface OrderFormData {
  orderType: number
  needsPhysicalDelivery: number
  businessType?: string
  orgId: number
  orgName?: string
  operatorName?: string
  operatorPhone?: string
  hospitalId?: number
  hospitalName?: string
  hospitalDeptId?: number
  hospitalDeptName?: string
  doctorId?: number
  doctorName?: string
  doctorPhone?: string
  patientName: string
  patientAge?: number
  patientGender?: string
  isUrgent?: number
  isPostal?: number
  postalAddress?: string
  expectedDeliveryDate?: string
  items: OrderItemForm[]
}

const userInfo = useUserInfo()

const getDefaultForm = (): OrderFormData => ({
  orderType: 1,
  needsPhysicalDelivery: 1,
  businessType: undefined,
  orgId: (userInfo.userInfos.orgId as number) || 0,
  operatorName: userInfo.userInfos.username || '',
  operatorPhone: userInfo.userInfos.phone || '',
  hospitalId: undefined,
  hospitalName: '',
  hospitalDeptId: undefined,
  hospitalDeptName: '',
  doctorId: undefined,
  doctorName: '',
  doctorPhone: '',
  patientName: '',
  patientAge: undefined as unknown as number,
  patientGender: '',
  isUrgent: 0,
  isPostal: 0,
  postalAddress: '',
  expectedDeliveryDate: '',
  items: [],
})

const form = reactive<OrderFormData>(getDefaultForm())

// ============================================================
// 添加项目表单
// ============================================================
const addForm = reactive({
  bodyPartId: undefined as number | undefined,
  bodyPartName: '',
  categoryCode: '',
  projectId: undefined as number | undefined,
  projectName: '',
  estimatedHours: 0,
  formingRequirement: '',
  projectDesc: '',
  otherRequirement: '',
  categoryName: '',
  projectOptions: [] as RebuildProjectVO[],
})

const resetAddForm = () => {
  addForm.bodyPartId = undefined
  addForm.bodyPartName = ''
  addForm.categoryCode = ''
  addForm.projectId = undefined
  addForm.projectName = ''
  addForm.estimatedHours = 0
  addForm.formingRequirement = ''
  addForm.projectDesc = ''
  addForm.otherRequirement = ''
  addForm.categoryName = ''
  addForm.projectOptions = []
}

// ── 医生联想 ──────────────────────────────────────────────────────
const doctorSuggestions = ref<DoctorVO[]>([])

const queryDoctorSuggestions = async (query: string): Promise<DoctorVO[]> => {
  if (!form.hospitalId) return []
  if (!query.trim()) return []
  try {
    const res: any = await doctorList({ doctorName: query.trim(), hospitalId: form.hospitalId })
    doctorSuggestions.value = res || []
    return doctorSuggestions.value
  } catch {
    return []
  }
}

const onDoctorSelect = (item: DoctorVO) => {
  form.doctorName = item.doctorName
  form.doctorPhone = item.doctorPhone || ''
  form.doctorId = item.id
  if (item.hospitalDeptId) {
    form.hospitalDeptId = item.hospitalDeptId
    form.hospitalDeptName = item.hospitalDeptName || ''
  }
}

// ============================================================
// 重建项目操作
// ============================================================
const newOrderItem = (
  bodyPartId: number,
  bodyPartName: string,
  projectId: number,
  projectName: string,
  estimatedHours: number,
  formingReq: string,
  categoryCode = '',
  categoryName = '',
  projectDesc = '',
  otherRequirement = '',
): OrderItemForm => ({
  bodyPartId,
  bodyPartName,
  projectId,
  projectName,
  projectEstimatedHours: estimatedHours,
  formingRequirement: formingReq,
  categoryCode,
  categoryName,
  projectDesc,
  otherRequirement,
})

const addRebuildItem = () => {
  if (!addForm.bodyPartId || !addForm.projectId) return

  form.items.push(newOrderItem(
    addForm.bodyPartId,
    addForm.bodyPartName,
    addForm.projectId,
    addForm.projectName,
    addForm.estimatedHours,
    addForm.formingRequirement,
    addForm.categoryCode,
    addForm.categoryName,
    addForm.projectDesc,
    addForm.otherRequirement,
  ))
  resetAddForm()
}

const removeRebuildItem = (idx: number) => {
  form.items.splice(idx, 1)
}

const onAddBodyPartChange = (bodyPartId: number) => {
  addForm.bodyPartId = bodyPartId
  const bp = bodyPartOptionsFlat.value.find(b => Number(b.value) === bodyPartId)
  addForm.bodyPartName = bp?.label || ''
  addForm.projectId = undefined
  addForm.projectName = ''
  addForm.estimatedHours = 0
  addForm.formingRequirement = ''
  addForm.projectDesc = ''
  addForm.otherRequirement = ''
  addForm.categoryCode = ''
  addForm.projectOptions = []
}

const onAddCategoryChange = (categoryCode: string) => {
  const cat = categoryOptions.value.find(c => c.value === categoryCode)
  addForm.categoryCode = categoryCode
  addForm.categoryName = cat?.label || ''
  addForm.projectId = undefined
  addForm.projectName = ''
  addForm.projectDesc = ''
  addForm.otherRequirement = ''
  if (categoryCode && addForm.bodyPartId) {
    loadProjects(categoryCode, addForm.bodyPartId)
  }
}

const onAddProjectChange = (projectId: number) => {
  if (!projectId) {
    addForm.projectId = undefined
    addForm.projectName = ''
    addForm.estimatedHours = 0
    addForm.formingRequirement = ''
    addForm.projectDesc = ''
    addForm.otherRequirement = ''
    return
  }
  const key = `${addForm.categoryCode}-${addForm.bodyPartId}`
  const pj = projectOptionsMap.value[key]?.find(p => p.id === projectId)
  if (pj) {
    addForm.projectId = pj.id
    addForm.projectName = pj.name
    addForm.estimatedHours = pj.estimatedHours || 0
    addForm.formingRequirement = pj.formingRequirements || ''
    addForm.projectDesc = pj.description || ''
    addForm.otherRequirement = ''
  }
}

const getProjectOptionsForAdd = (): RebuildProjectVO[] => {
  if (!addForm.categoryCode || !addForm.bodyPartId) return []
  return projectOptionsMap.value[`${addForm.categoryCode}-${addForm.bodyPartId}`] || []
}

// ============================================================
// 字典 & 下拉数据
// ============================================================
const businessTypeOptions = ref<DictOption[]>([])
const genderOptions = ref<DictOption[]>([
  { label: '男', value: '12.1' },
  { label: '女', value: '12.2' },
])
const hospitalOptions = ref<HospitalOptionVO[]>([])
const deptOptions = ref<any[]>([])
const bodyPartOptionsFlat = ref<DictOption[]>([])
const categoryOptions = ref<DictOption[]>([])
const projectOptionsMap = ref<Record<string, RebuildProjectVO[]>>({})

// ============================================================
// 数据加载
// ============================================================
const loadDictData = async () => {
  const [bizType, bodyParts, categories] = await Promise.all([
    getDictOptions('11'),
    bodyPartOptions(),
    getDictOptions('13'),
  ])
  businessTypeOptions.value = bizType
  categoryOptions.value = categories
  bodyPartOptionsFlat.value = (bodyParts || []).map(bp => ({
    label: bp.name,
    value: String(bp.id),
  }))
}

const loadHospitals = async () => {
  try {
    const res: any = await fetchHospitalOptions(1)
    hospitalOptions.value = (res?.data || res || []) as HospitalOptionVO[]
  } catch {
    hospitalOptions.value = []
  }
}

const onHospitalChange = async (hospitalId: number) => {
  if (!hospitalId) {
    deptOptions.value = []
    return
  }
  try {
    const res: any = await hospitalDeptList({ status: 1 })
    deptOptions.value = (res?.data || res || []).filter(
      (d: any) => d.status === 1
    )
  } catch {
    deptOptions.value = []
  }
}

const loadProjects = async (categoryCode: string, bodyPartId: number) => {
  const key = `${categoryCode}-${bodyPartId}`
  if (projectOptionsMap.value[key]) return
  try {
    const res = await rebuildProjectByBodyPart(bodyPartId, categoryCode)
    projectOptionsMap.value[key] = res || []
  } catch {
    projectOptionsMap.value[key] = []
  }
}

const onPostalChange = (val: number) => {
  if (val === 0) {
    form.postalAddress = ''
  }
}

// ============================================================
// 保存逻辑
// ============================================================
const savingDraft = ref(false)
const saving = ref(false)

const buildSubmitData = (): DraftDTO => {
  const hospital = hospitalOptions.value.find(h => h.id === form.hospitalId)
  if (hospital) {
    form.hospitalName = hospital.hospitalName
  }
  const dept = deptOptions.value.find(d => d.id === form.hospitalDeptId)
  if (dept) {
    form.hospitalDeptName = dept.hospitalDeptName
  }
  console.log(form, 'form')
  const copy = JSON.parse(JSON.stringify(form)) as DraftDTO
  return copy
}

const handleSaveDraft = async () => {
  if (!validateForm()) return
  try {
    savingDraft.value = true
    const data = buildSubmitData()
    await draftSave(data)
    emit('success')
    ElMessage.success('保存草稿成功')
    emit('update:modelValue', false)
  } catch {
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    savingDraft.value = false
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return
  try {
    saving.value = true
    const data = buildSubmitData()
    const id = await draftSave(data)
    if (id) {
      await draftSubmit(id)
    }
    emit('success')
    ElMessage.success('订单创建成功')
    emit('update:modelValue', false)
  } catch {
    ElMessage.error('提交失败，请重试')
  } finally {
    saving.value = false
  }
}

// ── 保存并上传附件 ─────────────────────────────────────────────
const handleSaveAndUpload = () => {
  if (!validateForm()) return
  saving.value = true
  const data = buildSubmitData()
  // 暂存数据不调用接口，等附件上传完后再一起提交
  console.log(data, 'data')
  emit('saveAndUpload', null, data)
  emit('update:modelValue', false)
  saving.value = false
}

// 修改模式：保存修改
const handleSaveModified = async () => {
  if (!validateForm()) return
  if (!props.orderData) return
  saving.value = true
  try {
    const data = buildSubmitData()
    const applyId = (props.orderData as any).id || (props.orderData as any).pendingModifyApplyId

    // 根据 applyTypeCodes 构建需要提交的数据
    const codes = props.applyTypeCodes || ''
    const executeData: Record<string, any> = {}

    // 14.1 基础信息修改（差量，只传修改的字段）
    if (codes.includes('14.1')) {
      const infoFields: { field: string; value: any }[] = []
      // 医院
      if (data.hospitalId) infoFields.push({ field: 'hospitalId', value: data.hospitalId })
      // 科室
      if (data.hospitalDeptId) infoFields.push({ field: 'hospitalDeptId', value: data.hospitalDeptId })
      // 医生
      if (data.doctorName) infoFields.push({ field: 'doctorName', value: data.doctorName })
      if (data.doctorPhone) infoFields.push({ field: 'doctorPhone', value: data.doctorPhone })
      // 患者信息
      if (data.patientName !== undefined) infoFields.push({ field: 'patientName', value: data.patientName })
      if (data.patientAge !== undefined) infoFields.push({ field: 'patientAge', value: data.patientAge })
      if (data.patientGender) infoFields.push({ field: 'patientGender', value: data.patientGender })
      // 订单属性
      if (data.isUrgent !== undefined) infoFields.push({ field: 'isUrgent', value: data.isUrgent })
      if (data.isPostal !== undefined) infoFields.push({ field: 'isPostal', value: data.isPostal })
      if (data.postalAddress) infoFields.push({ field: 'postalAddress', value: data.postalAddress })
      if (data.expectedDeliveryDate) infoFields.push({ field: 'expectedDeliveryDate', value: data.expectedDeliveryDate })

      if (infoFields.length > 0) {
        executeData.infoFields = infoFields
      }
    }

    // 14.3 重建项目修改（全量替换）
    if (codes.includes('14.3') && data.items && data.items.length > 0) {
      executeData.items = data.items.map((item: any) => ({
        orderItemId: item.id || null, // 有 ID 为更新，null 为新增
        fields: [
          { field: 'bodyPartId', value: item.bodyPartId },
          { field: 'projectId', value: item.projectId },
          ...(item.projectDesc ? [{ field: 'projectDesc', value: item.projectDesc }] : []),
          ...(item.formingRequirement ? [{ field: 'formingRequirement', value: item.formingRequirement }] : []),
          ...(item.otherRequirement ? [{ field: 'otherRequirement', value: item.otherRequirement }] : []),
        ].filter(f => f.value !== undefined && f.value !== null),
      }))
    }

    await modifyExecute(applyId, executeData)
    ElMessage.success('修改成功')
    emit('success')
    emit('update:modelValue', false)
  } catch {
    ElMessage.error('修改失败')
  } finally {
    saving.value = false
  }
}

// ============================================================
// 校验
// ============================================================
const validateForm = (): boolean => {
  if (!form.orderType) {
    ElMessage.warning('请选择订单类型')
    return false
  }
  if (form.needsPhysicalDelivery === undefined) {
    ElMessage.warning('请选择是否需要实体交付')
    return false
  }
  if (!form.businessType) {
    ElMessage.warning('请选择订单业务类型')
    return false
  }
  if (!form.hospitalId) {
    ElMessage.warning('请选择医院')
    return false
  }
  if (!form.patientName?.trim()) {
    ElMessage.warning('请输入患者姓名')
    return false
  }
  return true
}

// ============================================================
// 关闭
// ============================================================
const handleClose = () => {
  emit('update:modelValue', false)
}

// ============================================================
// 表单初始化
// ============================================================
const initFormFromDraft = (draft: DraftDetailVO) => {
  getDefaultForm(),
    form.orderType = draft.orderType
  form.needsPhysicalDelivery = draft.needsPhysicalDelivery
  form.businessType = draft.businessType
  form.hospitalId = draft.hospitalId
  form.hospitalDeptId = draft.hospitalDeptId ?? undefined
  form.hospitalDeptName = draft.hospitalDeptName || ''
  form.patientName = draft.patientName
  form.patientAge = draft.patientAge
  form.patientGender = draft.patientGender
  form.doctorName = draft.doctorName || ''
  form.doctorPhone = draft.doctorPhone || ''
  form.isUrgent = draft.isUrgent || 0
  form.isPostal = draft.isPostal || 0
  form.postalAddress = draft.postalAddress || ''
  form.expectedDeliveryDate = draft.expectedDeliveryDate || ''
  form.items = (draft.items || []).map(item =>
    newOrderItem(
      item.bodyPartId,
      item.bodyPartName,
      item.projectId,
      item.projectName,
      item.projectEstimatedHours,
      item.formingRequirement,
      item.categoryCode,
      item.categoryName,
      item.projectDesc,
      item.otherRequirement,
    )
  )

  // 加载医院后设置科室
  if (draft.hospitalId) {
    onHospitalChange(draft.hospitalId)
  }
}

// 修改模式：从订单详情初始化
const initFormFromOrder = (order: any) => {
  getDefaultForm(),
    form.orderType = order.orderType
  form.needsPhysicalDelivery = order.needsPhysicalDelivery
  form.businessType = order.businessType
  form.hospitalId = order.hospitalId
  form.hospitalDeptId = order.deptId ?? undefined
  form.hospitalDeptName = order.deptName || ''
  form.patientName = order.patientName
  form.patientAge = order.patientAge
  form.patientGender = order.patientGender
  form.doctorName = order.doctorName || ''
  form.doctorPhone = order.doctorPhone || ''
  form.isUrgent = order.isUrgent || 0
  form.isPostal = order.isPostal || 0
  form.postalAddress = order.postalAddress || ''
  form.expectedDeliveryDate = order.expectedDeliveryDate || ''

  // 初始化重建项目
  form.items = (order.items || []).map((item: any) =>
    newOrderItem(
      item.bodyPartId,
      item.bodyPartName,
      item.projectId,
      item.projectName,
      item.projectEstimatedHours,
      item.formingRequirement,
      item.categoryCode,
      item.categoryName,
      item.projectDesc,
      item.otherRequirement,
    )
  )

  // 加载医院后设置科室
  if (order.hospitalId) {
    onHospitalChange(order.hospitalId)
  }
}

const resetForm = () => {
  Object.assign(form, getDefaultForm())
  deptOptions.value = []
  resetAddForm()
}

// ============================================================
// 监听
// ============================================================
watch(visible, async (val) => {
  if (val) {
    if (isModifyMode.value && props.orderData) {
      // 修改模式：先加载字典和医院，再初始化表单
      await Promise.all([loadDictData(), loadHospitals()])
      // props.orderData 在修改模式下包含申请详情，需要获取完整订单数据
      // 这里我们假设 orderData 已经在父组件中处理好了完整的订单信息
      // 如果需要从申请详情中获取订单ID再调用 orderDetail，需要额外处理
      initFormFromOrder(props.orderData as any)
    } else if (props.draft) {
      console.log(props.draft, 'props.draft')
      initFormFromDraft(props.draft)
      await Promise.all([loadDictData(), loadHospitals()])
    } else {
      resetForm()
      await Promise.all([loadDictData(), loadHospitals()])
    }
  }
})

watch(() => props.draft, (newDraft) => {
  if (visible.value && newDraft && !isModifyMode.value) {
    initFormFromDraft(newDraft)
  }
})
</script>

<style scoped lang="scss">
@keyframes sectionSlideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ocd-root {
  padding: 10px 15px;
}

.ocd-section {
  padding: 15px 5px;
  animation: sectionSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;

  &.ocd-section--disabled {
    opacity: 0.7;
  }

  &:nth-child(1) {
    animation-delay: 0.04s;
  }

  &:nth-child(2) {
    animation-delay: 0.10s;
  }

  &:nth-child(3) {
    animation-delay: 0.16s;
  }

  &:nth-child(4) {
    animation-delay: 0.22s;
  }

  &:nth-child(5) {
    animation-delay: 0.28s;
  }

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
}

.ocd-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.ocd-section-num {
  font-family: 'DM Mono', 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  color: #818cf8;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.ocd-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.ocd-section-tip {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 400;
}

.ocd-section-badge {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  padding: 2px 8px;
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
}

.ocd-section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
}

.ocd-fields-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.ocd-field {
  display: flex;
  flex-direction: column;
  gap: 5px;

  &--required .ocd-field-label::after {
    content: '*';
    color: #ef4444;
    margin-left: 2px;
    font-size: 12px;
  }
}

.ocd-field-label {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

// ============================================================
// 重建项目卡片
// ============================================================
.rebuild-items-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.rebuild-item-card {
  background: #ffffff;
  border: 1px solid #e8ecf2;
  border-radius: 10px;
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover {
    border-color: #818cf8;
    box-shadow: 0 2px 10px rgba(99, 102, 241, 0.1);
  }
}

.rebuild-item-card__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: linear-gradient(135deg, #f8faff, #f0f4ff);
  border-bottom: 1px solid #e2e8f0;
}

.rebuild-item-badge {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #818cf8;
  background: rgba(99, 102, 241, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.rebuild-item-name {
  flex: 1;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rebuild-item-hours {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
}

.rebuild-item-form-row {
  padding: 8px 14px;
  font-size: 12px;
  color: #64748b;
  background: #fafbfd;
}

.rebuild-item-label {
  color: #94a3b8;
  font-weight: 600;
}

// 空状态
.rebuild-items-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px;
  border: 2px dashed #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  margin-bottom: 16px;
}

.rebuild-items-empty__icon {
  font-size: 28px;
  color: #cbd5e1;
}

.rebuild-items-empty__text {
  color: #94a3b8;
  font-size: 12px;
  margin: 0;
}

// 添加表单
.rebuild-add-form {
  background: #ffffff;
  border: 1px solid #e8ecf2;
  border-radius: 10px;
  padding: 14px;
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
}

.rebuild-add-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rebuild-add-detail {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #e2e8f0;
}

// 医生联想下拉项
.doctor-suggestion-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}

.doctor-suggestion-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.doctor-suggestion-dept {
  font-size: 12px;
  color: #94a3b8;
}

.doctor-suggestion-phone {
  font-size: 12px;
  color: #64748b;
  margin-left: auto;
}
</style>