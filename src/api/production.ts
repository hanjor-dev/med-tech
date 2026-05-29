import $axios from '@/utils/http'

export interface ProductListItem {
  productName: string
  specName: string
  materialName: string
  quantity: number
}

export interface ProductionRecordQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  status?: number | ''
  processingCenterId?: number
  orderCreateTimeStart?: string
  orderCreateTimeEnd?: string
}

export interface ProductionProductVO {
  id: number
  productNo: string
  productName: string
  status: string
  qcResult: string | null
  udiCode: string | null
  statusName: string
}

export interface ProductionRecordVO {
  id: number
  recordNo: string
  orderType: number
  designPackageCode: string
  productionBatchNo: string
  totalProductCount: number
  qualifiedCount: number
  unqualifiedCount: number
  hasRedoProduct: number
  status: number
  currentProcess: string | null
  qrCodeUrl: string
  createTime: string
  products: ProductionProductVO[]
}

export interface ProductionRecordPageVO {
  records: ProductionRecordVO[]
  total: number
  size: number
  current: number
  pages: number
}

export interface ProductionRecordDetailVO extends ProductionRecordVO {
  orderId: number
  orderCode: string
  hospitalName: string
  hospitalDeptName: string
  doctorName: string
  patientName: string
  isUrgent: number
  isPostal: number
  expectedDeliveryDate: string
  designPackageId?: number
}

export const getProductionRecordList = (data: ProductionRecordQuery) =>
  $axios.post<ProductionRecordPageVO>('/production/record/list', data)

export const getProductionRecordDetail = (id: number) =>
  $axios.get<ProductionRecordDetailVO>(`/production/record/${id}`)

export const getProductionQrCode = (id: number) =>
  $axios.get<string>(`/production/record/qr-code/${id}`)

export const downloadDesignPackage = (designPackageId: number) =>
  $axios.post(`/production/record/download-package?designPackageId=${designPackageId}`)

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
