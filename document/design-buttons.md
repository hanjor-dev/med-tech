# 设计管理按钮权限清单

## 一、文档概述

本文档整理设计管理模块中所有按钮的功能名称与功能编码，供权限配置使用。

功能编码格式：`模块名:操作名`，模块名统一为 `design`，操作名取自按钮动作。

---

## 二、按钮清单

### 2.1 工单列表主入口（design.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 重置筛选 | `design:Reset` | 筛选栏 | 重置筛选条件 |
| 导出记录 | `design:Export` | 筛选栏 | 导出工单记录 |
| 查看详情 | `design:View` | 工单列表操作列下拉 | 打开工单详情弹窗 |
| 上传设计文件 | `design:Upload` | 工单列表操作列下拉 | 打开设计文件上传弹窗（仅设计中状态可见） |
| 填写打印信息 | `design:PrintInfo` | 工单列表操作列下拉 | 打开填写打印信息弹窗 |
| 图纸指令单预览 | `design:DocumentPreview` | 工单列表操作列下拉 | 打开图纸指令单预览弹窗 |
| 影像在线预览 | `design:StlView` | 工单列表操作列下拉 | 跳转到影像在线预览 |
| 生成二维码 | `design:QrCode` | 工单列表操作列下拉 | 生成订单二维码 |

### 2.2 工单详情（designWorkorderDetailDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 下载文件（原始影像数据） | `design:DownloadImageData` | 工单详情影像文件区 | 下载原始影像数据文件 |
| 下载文件（影像报告） | `design:DownloadImageReport` | 工单详情影像报告区 | 下载影像报告文件 |
| 下载数据包文件 | `design:DownloadPkgFile` | 工单详情数据包文件列表 | 下载数据包内单个文件 |
| 下载指令单模板 | `design:DownloadInstructionTemplate` | 工单详情数据包版本区（指令单） | 下载指令单模板文件 |
| 下载指令单修订版 | `design:DownloadInstructionRevised` | 工单详情数据包版本区（指令单） | 下载指令单修订版文件 |
| 下载图纸模板 | `design:DownloadDrawingTemplate` | 工单详情数据包版本区（图纸） | 下载图纸模板文件 |
| 下载图纸修订版 | `design:DownloadDrawingRevised` | 工单详情数据包版本区（图纸） | 下载图纸修订版文件 |
| 下载模型文件 | `design:DownloadModel` | 工单详情模型区 | 下载可视化模型文件 |
| 下载设计报告 | `design:DownloadReport` | 工单详情设计报告区 | 下载设计报告文件 |
| 开始设计 | `design:StartDesign` | 工单详情底部（待设计状态） | 将工单状态变更为设计中 |
| 提交设计审核 | `design:SubmitCheck` | 工单详情底部（可提交时） | 提交设计审核 |
| 审核通过 | `design:Approve` | 工单详情底部（待审核状态） | 审核通过当前工单设计 |
| 审核驳回 | `design:Reject` | 工单详情底部（待审核状态） | 驳回当前工单设计（需填写驳回原因） |
| 关闭 | `design:DetailClose` | 工单详情底部 | 关闭详情弹窗 |

### 2.3 上传设计文件（designFileUploadDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 取消 | `design:UploadCancel` | 上传设计文件弹窗底部 | 关闭弹窗，放弃上传 |
| 清空（打印数据包） | `design:ClearPrintPackage` | 上传区操作栏 | 清空打印数据包文件列表 |
| 清空（可视化模型） | `design:ClearModel` | 上传区操作栏 | 清空可视化模型文件列表 |
| 清空（设计报告） | `design:ClearDesignReport` | 上传区操作栏 | 清空设计报告文件列表 |
| 完成上传 | `design:CompleteUpload` | 上传设计文件弹窗底部 | 确认上传完成，关闭弹窗 |

### 2.4 填写打印信息（designPrintInfoDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 刷新数据包 | `design:RefreshPackages` | 填写打印信息左侧面板 | 重新加载数据包列表 |
| 删除产品行 | `design:DeletePrintProduct` | 打印信息产品卡片头部 | 移除一条产品填写行 |
| 添加产品 | `design:AddPrintProduct` | 打印信息添加按钮 | 在当前数据包下新增一条产品行 |
| 取消 | `design:PrintInfoCancel` | 填写打印信息弹窗底部 | 关闭弹窗，放弃填写 |
| 保存打印信息 | `design:SavePrintInfo` | 填写打印信息弹窗底部 | 保存填写的产品打印信息 |

### 2.5 图纸指令单预览（designDocumentPreviewDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 刷新数据包 | `design:DocRefreshPackages` | 预览左侧面板 | 重新加载数据包列表 |

---

## 三、权限编码速查表

| 编码 | 功能名称 | 所属页面 |
|------|----------|----------|
| `design:Reset` | 重置筛选 | 工单列表主入口 |
| `design:Export` | 导出记录 | 工单列表主入口 |
| `design:View` | 查看详情 | 工单列表主入口 |
| `design:Upload` | 上传设计文件 | 工单列表主入口 |
| `design:PrintInfo` | 填写打印信息 | 工单列表主入口 |
| `design:DocumentPreview` | 图纸指令单预览 | 工单列表主入口 |
| `design:StlView` | 影像在线预览 | 工单列表主入口 |
| `design:QrCode` | 生成二维码 | 工单列表主入口 |
| `design:DownloadImageData` | 下载文件（原始影像数据） | 工单详情 |
| `design:DownloadImageReport` | 下载文件（影像报告） | 工单详情 |
| `design:DownloadPkgFile` | 下载数据包文件 | 工单详情 |
| `design:DownloadInstructionTemplate` | 下载指令单模板 | 工单详情 |
| `design:DownloadInstructionRevised` | 下载指令单修订版 | 工单详情 |
| `design:DownloadDrawingTemplate` | 下载图纸模板 | 工单详情 |
| `design:DownloadDrawingRevised` | 下载图纸修订版 | 工单详情 |
| `design:DownloadModel` | 下载模型文件 | 工单详情 |
| `design:DownloadReport` | 下载设计报告 | 工单详情 |
| `design:StartDesign` | 开始设计 | 工单详情 |
| `design:SubmitCheck` | 提交设计审核 | 工单详情 |
| `design:Approve` | 审核通过 | 工单详情 |
| `design:Reject` | 审核驳回 | 工单详情 |
| `design:DetailClose` | 关闭 | 工单详情 |
| `design:UploadCancel` | 取消 | 上传设计文件 |
| `design:ClearPrintPackage` | 清空（打印数据包） | 上传设计文件 |
| `design:ClearModel` | 清空（可视化模型） | 上传设计文件 |
| `design:ClearDesignReport` | 清空（设计报告） | 上传设计文件 |
| `design:CompleteUpload` | 完成上传 | 上传设计文件 |
| `design:RefreshPackages` | 刷新数据包 | 填写打印信息 |
| `design:DeletePrintProduct` | 删除产品行 | 填写打印信息 |
| `design:AddPrintProduct` | 添加产品 | 填写打印信息 |
| `design:PrintInfoCancel` | 取消 | 填写打印信息 |
| `design:SavePrintInfo` | 保存打印信息 | 填写打印信息 |
| `design:DocRefreshPackages` | 刷新数据包 | 图纸指令单预览 |
