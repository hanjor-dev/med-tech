import $axios from '@/utils/http'

export interface WarehouseListQuery {
  page?: number
  size?: number
  keyword?: string
  status?: number
  warehouseInTimeStart?: string
  warehouseInTimeEnd?: string
  warehouseOutTimeStart?: string
  warehouseOutTimeEnd?: string
}

export interface WarehouseRecordVO {
  recordId: number
  recordNo: string
  orderNo: string
  hospitalName: string
  hospitalDeptName: string
  doctorName: string
  patientName: string
  isUrgent: number
  isPostal: number
  expectedDeliveryDate: string
  processingCenterName: string
  designPackageCode: string
  productionBatchNo: string
  materialBatchNo: string
  totalCount: number
  pendingWarehouseInCount: number
  warehousedCount: number
  warehouseOutCount: number
  status: number
  earliestInTime: string
  latestOutTime: string
}

export interface WarehouseProductVO {
  id: number
  productNo: string
  productName: string
  specName: string
  certNo: string
  materialName: string
  colorName: string
  fileName: string
  status: string
  qcResult: string | null
  udiCode: string | null
  warehouseInTime: string
  warehouseInRemark: string
  warehouseOutTime: string | null
  warehouseOutRemark: string | null
}

export interface WarehouseDetailVO {
  recordId: number
  recordNo: string
  orderNo: string
  hospitalName: string
  hospitalDeptName: string
  doctorName: string
  patientName: string
  isUrgent: number
  isPostal: number
  expectedDeliveryDate: string
  processingCenterName: string
  designPackageCode: string
  productionBatchNo: string
  materialBatchNo: string
  status: number
  totalCount: number
  pendingWarehouseInCount: number
  warehousedCount: number
  warehouseOutCount: number
  cancelledCount: number
  products: WarehouseProductVO[]
}

export const getWarehouseList = (data: WarehouseListQuery) =>
  $axios.post<{ records: WarehouseRecordVO[]; total: number; size: number; current: number; pages: number }>(
    '/production/warehouse/list', data
  )

export const getWarehouseDetail = (recordId: number) =>
  $axios.get<WarehouseDetailVO>(`/production/warehouse/detail/${recordId}`)

export const warehouseIn = (productId: number, remark?: string) =>
  $axios.post(`/production/warehouse/in/products/${productId}`, { remark })

export const warehouseOut = (productId: number, remark?: string) =>
  $axios.post(`/production/warehouse/out/products/${productId}`, { remark })
