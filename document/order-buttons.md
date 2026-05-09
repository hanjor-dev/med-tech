# 订单管理按钮权限清单

## 一、文档概述

本文档整理订单管理模块中所有按钮的功能名称与功能编码，供权限配置使用。

功能编码格式：`模块名:操作名`，模块名统一为 `order`，操作名取自按钮动作。

---

## 二、按钮清单

### 2.1 订单管理主入口（order.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 重置筛选 | `order:Reset` | 筛选栏 | 重置当前 Tab 的筛选条件 |
| 新建订单 | `order:Add` | 筛选栏（订单列表 Tab） | 打开新建订单弹窗 |

### 2.2 订单列表（orderList.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 批量导出 | `order:BatchExport` | 订单列表顶部工具栏 | 批量导出选中的订单 |
| 查看详情 | `order:View` | 订单列表操作列下拉 | 查看订单详情 |
| 修改 | `order:Modify` | 订单列表操作列下拉 | 执行已通过审核的修改申请（14.1/14.2/14.3） |
| 修改历史 | `order:ModifyHistory` | 订单列表操作列下拉 | 查看订单修改记录 |
| 申请修改 | `order:ApplyModify` | 申请修改弹窗 | 提交订单修改申请 |
| 提交申请 | `order:SubmitModifyApply` | 申请修改弹窗底部 | 确认提交修改申请 |
| 开始筛选 | `order:AdvancedSearch` | 高级筛选弹窗底部 | 执行高级条件筛选 |
| 重置 | `order:AdvancedReset` | 高级筛选弹窗底部 | 重置高级筛选条件 |

### 2.3 草稿列表（draft.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 编辑草稿 | `draft:Edit` | 草稿列表操作列 | 打开草稿编辑弹窗 |
| 查看草稿 | `draft:View` | 草稿列表操作列 | 查看草稿详情 |
| 删除草稿 | `draft:Delete` | 草稿列表操作列 | 删除指定草稿 |

### 2.4 新建 / 编辑订单（orderCreateDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 取消 | `order:FormCancel` | 新建 / 编辑弹窗底部 | 关闭弹窗，放弃当前编辑 |
| 保存为草稿 | `order:SaveDraft` | 新建 / 编辑弹窗底部 | 将当前表单保存为草稿 |
| 下一步，上传附件 | `order:NextStep` | 新建弹窗底部（表单阶段） | 进入文件上传阶段 |
| 确认修改 | `order:ConfirmModify` | 编辑弹窗底部（修改模式） | 提交差量修改数据 |
| 删除项目 | `order:DeleteRebuildItem` | 重建项目卡片内 | 移除已添加的重建项目 |

### 2.5 文件上传（fileUploadDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 取消 | `order:UploadCancel` | 文件上传弹窗底部 | 关闭弹窗，放弃上传 |
| 上一步 | `order:UploadPrev` | 文件上传弹窗底部 | 返回表单填写阶段 |
| 保存为草稿 | `order:UploadSaveDraft` | 文件上传弹窗底部 | 保存当前进度为草稿 |
| 提交订单 | `order:Submit` | 文件上传弹窗底部 | 提交订单（含附件） |
| 清空（原始影像数据） | `order:ClearImageData` | 上传区操作栏 | 清空原始影像数据文件列表 |
| 清空（报告文件） | `order:ClearImageReport` | 上传区操作栏 | 清空报告文件列表 |

### 2.6 订单详情（orderDetailDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 下载文件 | `order:DownloadFile` | 订单详情影像文件区 | 下载单个附件 |
| 申请修改 | `order:ApplyModifyFromDetail` | 订单详情底部 | 从详情页发起修改申请 |
| 关闭 | `order:DetailClose` | 订单详情底部 | 关闭详情弹窗 |

### 2.7 修改审核（dataAudit.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 查看 | `order:AuditView` | 修改审核列表操作列 | 查看申请详情并执行审核 |

### 2.8 修改申请详情 / 审核弹窗（modifyApplyAuditDialog.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 审核通过 | `order:Approve` | 修改申请详情底部 | 审核通过修改申请 |
| 审核驳回 | `order:Reject` | 修改申请详情底部 | 驳回修改申请（需填写驳回原因） |
| 关闭 | `order:AuditClose` | 修改申请详情底部 | 关闭详情弹窗 |

### 2.9 我的修改申请（modifyApply.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 查看 | `order:MyApplyView` | 我的修改申请列表操作列 | 查看我发起的修改申请详情 |
| 撤回 | `order:MyApplyWithdraw` | 我的修改申请列表操作列 | 撤回待审核的修改申请 |

### 2.10 执行修改弹窗（order.vue）

| 功能名称 | 功能编码 | 所在位置 | 说明 |
|----------|----------|----------|------|
| 取消 | `order:ExecuteCancel` | 执行修改弹窗底部 | 关闭执行修改弹窗 |
| 确认修改 | `order:ExecuteConfirm` | 执行修改弹窗底部 | 确认执行修改操作 |
| 删除项目（执行修改） | `order:ExecuteDeleteItem` | 执行修改弹窗重建项目区 | 移除重建项目条目 |
| 添加项目（执行修改） | `order:ExecuteAddItem` | 执行修改弹窗重建项目区 | 添加重建项目条目 |

---

## 三、权限编码速查表

| 编码 | 功能名称 | 所属页面 |
|------|----------|----------|
| `order:Reset` | 重置筛选 | 订单管理主入口 |
| `order:Add` | 新建订单 | 订单管理主入口 |
| `order:BatchExport` | 批量导出 | 订单列表 |
| `order:View` | 查看详情 | 订单列表 |
| `order:Modify` | 修改 | 订单列表 |
| `order:ModifyHistory` | 修改历史 | 订单列表 |
| `order:ApplyModify` | 申请修改 | 订单列表 |
| `order:SubmitModifyApply` | 提交申请 | 订单列表 |
| `order:AdvancedSearch` | 开始筛选 | 订单列表 |
| `order:AdvancedReset` | 重置 | 订单列表 |
| `draft:Edit` | 编辑草稿 | 草稿列表 |
| `draft:View` | 查看草稿 | 草稿列表 |
| `draft:Delete` | 删除草稿 | 草稿列表 |
| `order:FormCancel` | 取消 | 新建 / 编辑订单 |
| `order:SaveDraft` | 保存为草稿 | 新建 / 编辑订单 |
| `order:NextStep` | 下一步，上传附件 | 新建 / 编辑订单 |
| `order:ConfirmModify` | 确认修改 | 新建 / 编辑订单（修改模式） |
| `order:DeleteRebuildItem` | 删除项目 | 新建 / 编辑订单 |
| `order:UploadCancel` | 取消 | 文件上传 |
| `order:UploadPrev` | 上一步 | 文件上传 |
| `order:UploadSaveDraft` | 保存为草稿 | 文件上传 |
| `order:Submit` | 提交订单 | 文件上传 |
| `order:ClearImageData` | 清空（原始影像数据） | 文件上传 |
| `order:ClearImageReport` | 清空（报告文件） | 文件上传 |
| `order:DownloadFile` | 下载文件 | 订单详情 |
| `order:ApplyModifyFromDetail` | 申请修改 | 订单详情 |
| `order:DetailClose` | 关闭 | 订单详情 |
| `order:AuditView` | 查看 | 修改审核 |
| `order:Approve` | 审核通过 | 修改申请详情 |
| `order:Reject` | 审核驳回 | 修改申请详情 |
| `order:AuditClose` | 关闭 | 修改申请详情 |
| `order:MyApplyView` | 查看 | 我的修改申请 |
| `order:MyApplyWithdraw` | 撤回 | 我的修改申请 |
| `order:ExecuteCancel` | 取消 | 执行修改弹窗 |
| `order:ExecuteConfirm` | 确认修改 | 执行修改弹窗 |
| `order:ExecuteDeleteItem` | 删除项目 | 执行修改弹窗 |
| `order:ExecuteAddItem` | 添加项目 | 执行修改弹窗 |
