/**
 * 生产设备管理相关工具函数
 */

/**
 * 设备数据类型
 */
export interface DeviceItem {
  id: number;
  deviceCode: string;
  deviceName: string;
  deviceType: string;
  deviceTypeName: string;
  processStep: string;
  processStepName: string;
  deviceModel: string;
  manufacturer: string;
  status: string;
  statusName: string;
  location: string;
  ipAddress: string;
  lastHeartbeat: string | null;
  capability: Record<string, any>;
  remark: string;
  createTime: string;
}

/**
 * 设备类型映射
 */
export const DEVICE_TYPE_MAP: Record<string, string> = {
  PRINTER: "固化3D打印机",
  WASHER: "酒精容器",
  CURING: "UV固化机",
  ULTRASONIC: "超生清洗机",
  DRY: "空气压缩机",
  PACK: "封口机",
  OTHER: "其他设备",
};

/**
 * 工序映射
 */
export const PROCESS_STEP_MAP: Record<string, string> = {
  DESIGN: "设计工序",
  PRINT: "3D打印机成型工序",
  WASH: "酒精清洗含打磨工序",
  CURING: "UV固化工序",
  ULTRASONIC: "超生清洗工序",
  DRY: "干燥工序",
  PACK: "包装工序",
};

/**
 * 设备状态映射
 */
export const DEVICE_STATUS_MAP: Record<string, string> = {
  "0": "离线",
  "1": "空闲",
  "2": "使用中",
  "3": "维护中",
  "4": "故障",
};

/**
 * 获取设备类型名称
 */
export const getDeviceTypeName = (type: string): string => {
  return DEVICE_TYPE_MAP[type] || type;
};

/**
 * 获取工序名称
 */
export const getProcessStepName = (step: string): string => {
  return PROCESS_STEP_MAP[step] || step;
};

/**
 * 获取设备状态名称
 */
export const getDeviceStatusName = (status: string): string => {
  return DEVICE_STATUS_MAP[status] || status;
};

/**
 * 获取设备类型标签颜色
 */
export const getDeviceTypeTagType = (type: string): "" | "success" | "warning" | "info" | "danger" | "primary" => {
  const typeMap: Record<string, "success" | "warning" | "info" | "danger" | "primary" | ""> = {
    PRINTER: "primary",
    WASHER: "success",
    CURING: "warning",
    ULTRASONIC: "info",
    DRY: "danger",
    PACK: "",
    OTHER: "info",
  };
  return typeMap[type] || "info";
};

/**
 * 获取设备状态标签颜色
 */
export const getDeviceStatusTagType = (status: string): "" | "success" | "warning" | "info" | "danger" | "primary" => {
  const typeMap: Record<string, "success" | "warning" | "info" | "danger" | "primary" | ""> = {
    "0": "info",
    "1": "success",
    "2": "warning",
    "3": "",
    "4": "danger",
  };
  return typeMap[status] || "info";
};

/**
 * 设备类型与工序映射关系
 */
export const DEVICE_PROCESS_STEP_MAP: Record<string, string> = {
  PRINTER: "PRINT",
  WASHER: "WASH",
  CURING: "CURING",
  ULTRASONIC: "ULTRASONIC",
  DRY: "DRY",
  PACK: "PACK",
};

/**
 * 根据工序获取设备类型
 */
export const getDeviceTypeByStep = (step: string): string => {
  const reverseMap: Record<string, string> = {
    DESIGN: "OTHER",
    PRINT: "PRINTER",
    WASH: "WASHER",
    CURING: "CURING",
    ULTRASONIC: "ULTRASONIC",
    DRY: "DRY",
    PACK: "PACK",
  };
  return reverseMap[step] || "OTHER";
};

/**
 * 功能配置项定义
 */
export interface DeviceCapability {
  // 固化3D打印机
  layerThickness?: string; // 层厚
  laserPower?: string; // 激光器功率

  // 酒精容器
  soakMode?: string; // 浸泡模式
  washTime?: string; // 清洗时间

  // UV固化机
  curingMode?: string; // 固化模式
  curingTime?: string; // 固化时间

  // 超声波清洗机
  cleanMode?: string; // 清洗模式

  // 封口机
  sealTemp?: string; // 热材温度
  sealTime?: string; // 封口时间

  // 空气压缩机
  dryTemp?: string; // 干燥温度
  dryTime?: string; // 干燥时间
}

/**
 * 设备类型对应的功能配置字段
 */
export const DEVICE_CAPABILITY_FIELDS: Record<string, { field: string; label: string; unit: string; options?: { label: string; value: string }[] }[]> = {
  PRINTER: [
    { field: "layerThickness", label: "层厚", unit: "μm" },
    { field: "laserPower", label: "激光器功率", unit: "W" },
  ],
  WASHER: [
    { field: "soakMode", label: "浸泡模式", unit: "", options: [{ label: "标准浸泡", value: "standard" }, { label: "强力浸泡", value: "strong" }, { label: "轻柔浸泡", value: "gentle" }] },
    { field: "washTime", label: "清洗时间", unit: "分钟" },
  ],
  CURING: [
    { field: "curingMode", label: "固化模式", unit: "", options: [{ label: "标准固化", value: "standard" }, { label: "深度固化", value: "deep" }, { label: "快速固化", value: "fast" }] },
    { field: "curingTime", label: "固化时间", unit: "秒" },
  ],
  ULTRASONIC: [
    { field: "cleanMode", label: "清洗模式", unit: "", options: [{ label: "标准清洗", value: "standard" }, { label: "强力清洗", value: "strong" }, { label: "精细清洗", value: "fine" }] },
    { field: "washTime", label: "清洗时间", unit: "分钟" },
  ],
  PACK: [
    { field: "sealTemp", label: "热材温度", unit: "℃" },
    { field: "sealTime", label: "封口时间", unit: "秒" },
  ],
  DRY: [
    { field: "dryTemp", label: "干燥温度", unit: "℃" },
    { field: "dryTime", label: "干燥时间", unit: "分钟" },
  ],
};

/**
 * 生产设备模拟数据
 */
export const MOCK_DEVICE_LIST: DeviceItem[] = [
  // 固化3D打印机 - SprintRay Pro
  {
    id: 1,
    deviceCode: "PRINTER-001",
    deviceName: "固化3D打印机-01",
    deviceType: "PRINTER",
    deviceTypeName: "固化3D打印机",
    processStep: "PRINT",
    processStepName: "3D打印机成型工序",
    deviceModel: "SprintRay Pro",
    manufacturer: "SprintRay",
    status: "1",
    statusName: "空闲",
    location: "生产车间-A区",
    ipAddress: "192.168.1.101",
    lastHeartbeat: "2026-05-11 22:30:00",
    capability: { layerThickness: "50", laserPower: "50" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  {
    id: 2,
    deviceCode: "PRINTER-002",
    deviceName: "固化3D打印机-02",
    deviceType: "PRINTER",
    deviceTypeName: "固化3D打印机",
    processStep: "PRINT",
    processStepName: "3D打印机成型工序",
    deviceModel: "Formlabs Form 3",
    manufacturer: "Formlabs",
    status: "2",
    statusName: "使用中",
    location: "生产车间-A区",
    ipAddress: "192.168.1.102",
    lastHeartbeat: "2026-05-11 22:45:00",
    capability: { layerThickness: "25", laserPower: "250" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  // 酒精容器
  {
    id: 3,
    deviceCode: "WASHER-001",
    deviceName: "酒精容器-01",
    deviceType: "WASHER",
    deviceTypeName: "酒精容器",
    processStep: "WASH",
    processStepName: "酒精清洗含打磨工序",
    deviceModel: "标准型",
    manufacturer: "国产",
    status: "1",
    statusName: "空闲",
    location: "生产车间-B区",
    ipAddress: "",
    lastHeartbeat: null,
    capability: { soakMode: "standard", washTime: "10" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  {
    id: 4,
    deviceCode: "WASHER-002",
    deviceName: "酒精容器-02",
    deviceType: "WASHER",
    deviceTypeName: "酒精容器",
    processStep: "WASH",
    processStepName: "酒精清洗含打磨工序",
    deviceModel: "强力型",
    manufacturer: "国产",
    status: "3",
    statusName: "维护中",
    location: "生产车间-B区",
    ipAddress: "",
    lastHeartbeat: null,
    capability: { soakMode: "strong", washTime: "15" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  // UV固化机
  {
    id: 5,
    deviceCode: "CURING-001",
    deviceName: "UV固化机-01",
    deviceType: "CURING",
    deviceTypeName: "UV固化机",
    processStep: "CURING",
    processStepName: "UV固化工序",
    deviceModel: "UV-300",
    manufacturer: "UVTech",
    status: "2",
    statusName: "使用中",
    location: "生产车间-B区",
    ipAddress: "192.168.1.103",
    lastHeartbeat: "2026-05-11 22:35:00",
    capability: { curingMode: "standard", curingTime: "300" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  {
    id: 6,
    deviceCode: "CURING-002",
    deviceName: "UV固化机-02",
    deviceType: "CURING",
    deviceTypeName: "UV固化机",
    processStep: "CURING",
    processStepName: "UV固化工序",
    deviceModel: "UV-500",
    manufacturer: "UVTech",
    status: "1",
    statusName: "空闲",
    location: "生产车间-B区",
    ipAddress: "192.168.1.104",
    lastHeartbeat: "2026-05-11 22:40:00",
    capability: { curingMode: "deep", curingTime: "600" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  // 超声波清洗机
  {
    id: 7,
    deviceCode: "ULTRASONIC-001",
    deviceName: "超声波清洗机-01",
    deviceType: "ULTRASONIC",
    deviceTypeName: "超生清洗机",
    processStep: "ULTRASONIC",
    processStepName: "超生清洗工序",
    deviceModel: "UC-200",
    manufacturer: "超声波科技",
    status: "1",
    statusName: "空闲",
    location: "生产车间-C区",
    ipAddress: "",
    lastHeartbeat: null,
    capability: { cleanMode: "standard", washTime: "5" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  {
    id: 8,
    deviceCode: "ULTRASONIC-002",
    deviceName: "超声波清洗机-02",
    deviceType: "ULTRASONIC",
    deviceTypeName: "超生清洗机",
    processStep: "ULTRASONIC",
    processStepName: "超生清洗工序",
    deviceModel: "UC-300",
    manufacturer: "超声波科技",
    status: "0",
    statusName: "离线",
    location: "生产车间-C区",
    ipAddress: "",
    lastHeartbeat: "2026-05-10 18:00:00",
    capability: { cleanMode: "fine", washTime: "8" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  // 空气压缩机（干燥）
  {
    id: 9,
    deviceCode: "DRY-001",
    deviceName: "空气压缩机-01",
    deviceType: "DRY",
    deviceTypeName: "空气压缩机",
    processStep: "DRY",
    processStepName: "干燥工序",
    deviceModel: "AC-1500",
    manufacturer: "压缩机工业",
    status: "1",
    statusName: "空闲",
    location: "生产车间-D区",
    ipAddress: "192.168.1.105",
    lastHeartbeat: "2026-05-11 22:50:00",
    capability: { dryTemp: "60", dryTime: "30" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  // 封口机（包装）
  {
    id: 10,
    deviceCode: "PACK-001",
    deviceName: "封口机-01",
    deviceType: "PACK",
    deviceTypeName: "封口机",
    processStep: "PACK",
    processStepName: "包装工序",
    deviceModel: "FK-100",
    manufacturer: "包装机械",
    status: "1",
    statusName: "空闲",
    location: "生产车间-E区",
    ipAddress: "",
    lastHeartbeat: null,
    capability: { sealTemp: "180", sealTime: "2" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  {
    id: 11,
    deviceCode: "PACK-002",
    deviceName: "封口机-02",
    deviceType: "PACK",
    deviceTypeName: "封口机",
    processStep: "PACK",
    processStepName: "包装工序",
    deviceModel: "FK-200",
    manufacturer: "包装机械",
    status: "4",
    statusName: "故障",
    location: "生产车间-E区",
    ipAddress: "",
    lastHeartbeat: "2026-05-11 20:30:00",
    capability: { sealTemp: "200", sealTime: "3" },
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
  // 其他设备
  {
    id: 12,
    deviceCode: "OTHER-001",
    deviceName: "电脑",
    deviceType: "OTHER",
    deviceTypeName: "其他设备",
    processStep: "WASH",
    processStepName: "酒精清洗含打磨工序",
    deviceModel: "DM-100",
    manufacturer: "打磨设备",
    status: "1",
    statusName: "空闲",
    location: "生产车间-B区",
    ipAddress: "",
    lastHeartbeat: null,
    capability: {},
    remark: "",
    createTime: "2026-05-01 08:00:00",
  },
];
