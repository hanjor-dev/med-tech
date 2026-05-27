import $axios from '@/utils/http'

export interface ProductionPageQuery {
  pageNum: number
  pageSize: number
  productionNo?: string
  orderCode?: string
  patientName?: string
  hospitalId?: number
  status?: number | ''
  isUrgent?: number | ''
  centerId?: number
  createTimeStart?: string
  createTimeEnd?: string
  sortField?: string
  sortOrder?: string
}

export interface ProductListItem {
  productName: string
  specName: string
  materialName: string
  quantity: number
}

export interface ProductionOrderVO {
  id: number
  productionNo: string
  orderCode: string
  packageCode: string
  packageSeq: number
  orderId: number
  packageId: number
  orgName: string
  hospitalName: string
  hospitalDeptName: string
  areaName: string
  doctorName: string
  patientName: string
  isUrgent: number
  isPostal: number
  expectedDeliveryDate: string
  orderType: number
  orderTypeName: string
  businessType: string
  businessTypeName: string
  productMark: string
  packQuantity: number
  status: number
  statusName: string
  producerName: string
  centerName: string
  planStartTime: string
  actualStartTime: string
  actualFinishTime: string
  createTime: string
  productList: ProductListItem[]
}

export interface ProductionPageVO {
  records: ProductionOrderVO[]
  total: number
  size: number
  current: number
  pages: number
}

export interface ProductionCountVO {
  all: number
  designFinished: number
  pendingPrint: number
  printing: number
  printFinished: number
  postProcessing: number
  packing: number
  finished: number
}

export interface ProductionDetailVO extends ProductionOrderVO {
  processRecords: {
    id: number
    processType: string
    processName: string
    processSeq: number
    status: number
    startTime: string
    finishTime: string
    deviceName: string
    operatorName: string
    remark: string
  }[]
  packageInfo: {
    latestInstruction: {
      id: number
      version: string
      revisedFileUrl: string
      templateFileUrl: string
      isConfirmed: number
    } | null
    latestDrawing: {
      id: number
      version: string
      revisedFileUrl: string
      templateFileUrl: string
      isConfirmed: number
    } | null
    zipFile: { fileName: string; fileUrl: string; fileSize: number } | null
  }
}

export const getProductionList = (data: ProductionPageQuery) =>
  $axios.post<ProductionPageVO>('/production/order/list', data)

export const getProductionCountByStatus = () =>
  $axios.get<ProductionCountVO>('/production/order/count-by-status')

export const getProductionDetail = (id: number) =>
  $axios.get<ProductionDetailVO>(`/production/order/${id}`)

// ── 设备配置 ──────────────────────────────────────────────────────────────

export interface DeviceConfigVO {
  id: number
  productionNo: string
  orderCode: string
  packageCode: string
  packageSeq: number
  patientName: string
  doctorName: string
  hospitalName: string
  productMark: string
  packQuantity: number
  isUrgent: number | null
  status: number
  statusName: string
  deviceId: number | null
  deviceNo: string | null
  deviceName: string | null
  productionNo2: string | null  // 实际填写的生产批号（字段名按后端来）
  materialBatchNo: string | null
  productList: ProductListItem[]
}

export interface PrinterVO {
  id: number
  deviceNo: string
  deviceName: string
  status: number
  statusName: string
}

export const getDeviceConfig = (id: number) =>
  $axios.get<DeviceConfigVO>(`/production/order/${id}/device-config`)

export const getPrinterList = () =>
  $axios.get<PrinterVO[]>('/production/device/printer/list')

export const generateBatchNo = (id: number) =>
  $axios.get<{ data: string }>(`/production/order/${id}/generate-batch-no`).then((res: any) => res.data)

export const assignDevice = (id: number, data: { deviceId: number; productionNo: string; materialBatchNo?: string }) =>
  $axios.post(`/production/order/${id}/assign-device`, data)

// ── 流程卡 ────────────────────────────────────────────────────────────────

export interface FlowCardProductItem {
  id: number
  productId: number
  productName: string
  specName: string
  quantity: number
}

export interface QcRecord {
  id: number
  qcResult: number
  failReason?: string
  handleType?: string
  operatorName: string
  qcTime: string
}

export interface ProcessStepVO {
  processType: string
  processName: string
  processSeq: number
  status: number
  configId?: number
  primaryDeviceId?: number
  primaryDeviceName?: string
  secondaryDeviceId?: number
  secondaryDeviceName?: string
  processParams?: Record<string, any>
  startTime?: string
  finishTime?: string
  operatorName?: string
  latestQcResult?: number
  qcRecords: QcRecord[]
}

export interface FlowCardVO {
  orderId: number
  packageCode: string
  productionNo: string
  packQuantity: number
  materialName: string
  printStartTime?: string
  printFinishTime?: string
  materialBatchNo?: string
  operatorName?: string
  orderStatus: number
  productList: FlowCardProductItem[]
  processes: ProcessStepVO[]
}

export const getFlowCard = (id: number) =>
  $axios.get<FlowCardVO>(`/production/order/${id}/flow-card`)
