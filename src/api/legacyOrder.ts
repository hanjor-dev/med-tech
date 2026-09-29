import $axios from '@/utils/http'

export interface LegacyOrderPageQuery {
  pageNum: number
  pageSize: number
  keyword?: string
  status?: string
  businessType?: string
  printRequirement?: string
  deptName?: string
  hospitalName?: string
  areaName?: string
  hospitalDeptName?: string
  doctorName?: string
  patientName?: string
  createTimeStart?: string
  createTimeEnd?: string
  sortField?: string
  sortOrder?: string
}

export interface LegacyOrderVO {
  id: number
  sourceOrderId: number
  orderCode?: string
  status?: string
  businessTypeName?: string
  needsPhysicalDeliveryName?: string
  orgName?: string
  operatorName?: string
  operatorPhone?: string
  hospitalName?: string
  areaName?: string
  hospitalDeptName?: string
  doctorName?: string
  doctorPhone?: string
  patientName?: string
  patientAge?: string
  patientGenderName?: string
  isPostal?: number
  postalAddress?: string
  designerName?: string
  expectedDeliveryDate?: string
  deliveryDate?: string
  estimatedCost?: string
  estimatedCostNumber?: number
  dataEvaluationOpinion?: string
  rebuildProjectSummary?: string
  designStartTime?: string
  designSubmitTime?: string
  productionStartTime?: string
  productionEndTime?: string
  createTime?: string
}

export interface LegacyOrderPageVO {
  records: LegacyOrderVO[]
  total: number
  size: number
  current: number
  pages: number
}

export interface LegacyMigrationTaskVO {
  id: number
  status: string
  totalRead: number
  insertedCount: number
  updatedCount: number
  skippedCount: number
  errorCount: number
  errorMessage?: string
  startedAt?: string
  finishedAt?: string
  requestedAt?: string
  heartbeatAt?: string
  sourceSnapshotAt?: string
  taskType?: string
  requestedBy?: number
  mappingVersion?: string
}

export interface LegacyMigrationTaskPageQuery {
  pageNum: number
  pageSize: number
  status?: string
}

export interface LegacyMigrationTaskPageVO {
  records: LegacyMigrationTaskVO[]
  total: number
  size: number
  current: number
  pages: number
}

export interface LegacyOrderFilterOptionsVO {
  statuses: string[]
  businessTypes: string[]
}

export async function legacyOrderPage(params: LegacyOrderPageQuery): Promise<LegacyOrderPageVO> {
  return await $axios('/legacy-order/page', { method: 'post', data: params }) as LegacyOrderPageVO
}

export async function legacyOrderFilterOptions(): Promise<LegacyOrderFilterOptionsVO> {
  return await $axios('/legacy-order/filter-options', { method: 'get' }) as LegacyOrderFilterOptionsVO
}

export async function startLegacyOrderMigration(): Promise<number> {
  return await $axios('/legacy-order/migration/incremental', { method: 'post' }) as number
}

export async function getLegacyMigrationTask(taskId: number): Promise<LegacyMigrationTaskVO> {
  return await $axios(`/legacy-order/migration/tasks/${taskId}`, { method: 'get' }) as LegacyMigrationTaskVO
}

export async function legacyMigrationTaskPage(params: LegacyMigrationTaskPageQuery): Promise<LegacyMigrationTaskPageVO> {
  return await $axios('/legacy-order/migration/tasks/page', { method: 'post', data: params }) as LegacyMigrationTaskPageVO
}
