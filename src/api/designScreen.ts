import $axios from '@/utils/http'
import { Session } from '@/utils/storage'
import type { FileVO } from './file'

// ============================================================
// 类型定义
// ============================================================

export interface PageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
}

export type ScheduleTaskStatus = 'todo' | 'doing' | 'done'

export interface SchedulePageQuery {
  current?: number
  size?: number
  scheduleDate?: string | null
  deptName?: string
  taskStatus?: string
  status?: number | null
  keyword?: string
}

export interface ScheduleSaveDTO {
  id?: number | null
  scheduleDate?: string | null
  scheduleTime: string
  deptName: string
  taskContent: string
  taskStatus?: ScheduleTaskStatus
  sortOrder?: number
  status?: number
}

export interface ScheduleAdminVO {
  id: number
  scheduleDate?: string | null
  scheduleTime: string
  deptName: string
  taskContent: string
  taskStatus: ScheduleTaskStatus
  taskStatusName: string
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface NoticePageQuery {
  current?: number
  size?: number
  category?: string
  status?: number | null
  keyword?: string
}

export interface NoticeSaveDTO {
  id?: number | null
  category: string
  title: string
  content: string
  isTop?: number
  sortOrder?: number
  startTime?: string | null
  endTime?: string | null
  status?: number
}

export interface NoticeAdminVO {
  id: number
  category: string
  categoryName: string
  title: string
  content: string
  isTop: number
  sortOrder: number
  startTime?: string | null
  endTime?: string | null
  status: number
  createTime?: string
  updateTime?: string
}

export interface VideoPageQuery {
  current?: number
  size?: number
  status?: number | null
  keyword?: string
}

export interface VideoSaveDTO {
  id?: number | null
  title: string
  description?: string
  sourceType?: number
  fileId?: string | null
  videoUrl: string
  coverUrl?: string | null
  durationSeconds?: number | null
  sortOrder?: number
  status?: number
}

export interface VideoAdminVO {
  id: number
  title: string
  description?: string
  sourceType: number
  fileId?: string | null
  videoUrl: string
  coverUrl?: string | null
  durationSeconds?: number | null
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface DesignScreenConfigVO {
  overdueWarnRatio: number
  defaultEstimatedHours: number
  onlineTtlSeconds: number
  refreshIntervalSeconds: number
  productionDefaultTimeRange?: 'today' | 'week' | 'month' | 'year'
  productionAutoSwitchEnabled?: boolean
  productionAutoSwitchIntervalSeconds?: number
}

// ============================================================
// 内部辅助：带 Token 的 Multipart 上传
// ============================================================

function authHeaders(): Record<string, string> {
  const token = Session.get('token') || ''
  return token ? { Authorization: token } : {}
}

// ============================================================
// 部门工作安排管理 API
// ============================================================

export const pageSchedules = (data: SchedulePageQuery): Promise<PageResult<ScheduleAdminVO>> =>
  $axios.post('/dashboard/design-screen/admin/schedule/page', data) as any

export const createSchedule = (data: ScheduleSaveDTO): Promise<number> =>
  $axios.post('/dashboard/design-screen/admin/schedule/create', data) as any

export const updateSchedule = (data: ScheduleSaveDTO): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/schedule/update', data) as any

export const updateScheduleTaskStatus = (id: number, taskStatus: ScheduleTaskStatus): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/schedule/task-status', { id, taskStatus }) as any

export const updateScheduleStatus = (id: number, status: number): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/schedule/status', { id, status }) as any

export const deleteSchedules = (ids: number[]): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/schedule/delete', { ids }) as any

// ============================================================
// 底部轮播信息管理 API
// ============================================================

export const pageNotices = (data: NoticePageQuery): Promise<PageResult<NoticeAdminVO>> =>
  $axios.post('/dashboard/design-screen/admin/notice/page', data) as any

export const createNotice = (data: NoticeSaveDTO): Promise<number> =>
  $axios.post('/dashboard/design-screen/admin/notice/create', data) as any

export const updateNotice = (data: NoticeSaveDTO): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/notice/update', data) as any

export const updateNoticeStatus = (id: number, status: number): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/notice/status', { id, status }) as any

export const deleteNotices = (ids: number[]): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/notice/delete', { ids }) as any

// ============================================================
// 教学视频投放管理 API
// ============================================================

export const pageVideos = (data: VideoPageQuery): Promise<PageResult<VideoAdminVO>> =>
  $axios.post('/dashboard/design-screen/admin/video/page', data) as any

export const createVideo = (data: VideoSaveDTO): Promise<number> =>
  $axios.post('/dashboard/design-screen/admin/video/create', data) as any

export const updateVideo = (data: VideoSaveDTO): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/video/update', data) as any

export const updateVideoStatus = (id: number, status: number): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/video/status', { id, status }) as any

export const updateVideoSort = (items: Array<{ id: number; sortOrder: number }>): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/video/sort', items) as any

export const deleteVideos = (ids: number[]): Promise<void> =>
  $axios.post('/dashboard/design-screen/admin/video/delete', { ids }) as any

/** 上传大屏教学视频（bizType = 10.23） */
export async function uploadScreenVideoFile(file: File): Promise<FileVO> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('bizType', '10.23')
  const res = await fetch('/yi/basic/file/upload', {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  })
  const json = await res.json()
  if (json.code !== 200) throw new Error(json.message || '视频上传失败')
  return json.data as FileVO
}

// ============================================================
// 大屏运行参数配置 API
// ============================================================

export const getDesignScreenConfig = (): Promise<DesignScreenConfigVO> =>
  $axios.post('/dashboard/design-screen/admin/config/get', {}) as any

export const updateDesignScreenConfig = (data: Partial<DesignScreenConfigVO>): Promise<DesignScreenConfigVO> =>
  $axios.post('/dashboard/design-screen/admin/config/update', data) as any

// ============================================================
// 大屏展示端公开接口（无需登录）
// ============================================================

export interface ProjectCategoryItemVO {
  key: string
  name: string
  count: number
  sharePct: number
}

export interface ScreenScheduleItemVO {
  id: number
  time: string
  dept: string
  task: string
  status: ScheduleTaskStatus
  statusName: string
}

export interface DesignScreenOverviewVO {
  serverTime: string
  refreshIntervalSeconds: number
  mainStats: {
    pendingAuditCount: number
    maxPendingAuditWaitHours: number
    pendingDesignCount: number
    avgPendingDesignWaitHours: number
    designingCount: number
    designingDiffYesterday: number
    pendingProductionCount: number
    pendingDownloadCount: number
    pendingPrintCount: number
  }
  todayStats: {
    todayNewCount: number
    todayUrgentCount: number
    todayNormalCount: number
    activeUrgentCount: number
  }
  onlineStats: {
    onlineCount: number
    totalCount: number
    totalOverdueWarningCount: number
  }
  designerTasks: Array<{
    designerId: number
    designerName: string
    specialtyNames: string
    avatar?: string | null
    online: boolean
    designingCount: number
    pendingDesignCount: number
    overdueWarningCount: number
    urgentCount: number
    totalPendingHours: number
    totalPoints: number
    pressureLevel: 'LOW' | 'MEDIUM' | 'HIGH' | string
  }>
  pressureChart: {
    highestPressureDesignerName?: string | null
    xAxis: string[]
    series: Array<{ name: string; data: number[] }>
    totalCounts: number[]
    pendingHours: number[]
    points: number[]
  }
  priorityOrders: Array<{
    priorityRank: number
    orderId: number
    orderCode: string
    publicOrderCode?: string
    patientName?: string
    designerId?: number | null
    designerName: string
    itemCount: number
    isUrgent: number
    status: number
    statusName: string
    createTime?: string
    estimatedHours: number
    elapsedHours: number
    isOverdue: boolean
  }>
  projectCategories: ProjectCategoryItemVO[]
}

export interface DesignScreenContentVO {
  deptSchedules: ScreenScheduleItemVO[]
  notices: Array<{
    id: number
    category: string
    categoryName: string
    title: string
    content: string
    isTop: number
    publishDate?: string
  }>
  videos: Array<{
    id: number
    title: string
    description?: string
    sourceType: number
    videoUrl: string
    coverUrl?: string | null
    durationSeconds?: number | null
    sortOrder: number
  }>
}

export const getDesignScreenOverview = (params?: {
  deptId?: number | null
  priorityLimit?: number
  pressureChartLimit?: number
}): Promise<DesignScreenOverviewVO> =>
  $axios.post('/dashboard/design-screen/overview', params ?? {}, { localErrorHandling: true }) as any

export const getDesignScreenContent = (): Promise<DesignScreenContentVO> =>
  $axios.post('/dashboard/design-screen/content', {}, { localErrorHandling: true }) as any
