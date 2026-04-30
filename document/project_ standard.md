# 医工宝生成页面的参考标准

# 模块页面书写规范

## 1. 文件结构

```vue
<template>
  <!-- 视图内容 -->
</template>

<script setup lang="ts">
// 1. import
// 2. interface / type
// 3. Data
// 4. Computed
// 5. Methods
</script>

<style lang="scss" scoped>
// 按区块组织
</style>
```

## 2. import 规范

- 外部依赖（Vue、Element Plus）放在最前面
- 项目内部组件（`@/` 路径）放在最后
- 图标统一从 `@element-plus/icons-vue` 导入，使用具名导入
- 不使用默认导入（保持一致性）

## 3. 接口与类型规范

- 所有数据模型定义接口，放在 `<script setup>` 顶部
- 接口名称使用 PascalCase，以 `Interface` 结尾（可选）
- 列表行类型继承主类型并扩展分页字段

## 4. Data 区域规范

- 分区注释格式：`// ========== Data ==========`
- `ref` 用于基本类型（string、number、boolean）
- `ref<T[]>()` 用于列表数据
- 表单默认值集中初始化，避免在 template 中散落

## 5. Computed 区域规范

- 分区注释格式：`// ========== Computed ==========`
- stats 计算属性：统一返回数组，每项包含 `label`、`value`、`color`、`icon`，由 `listTemplate` 组件消费
- 搜索过滤：`if (!searchText.value) return` 短路返回原数组
- 分组列表：使用 `Map<string, T[]>` 按字段分组，再展平为带分组标记的数组

## 6. Methods 区域规范

- 分区注释格式：`// ========== Methods ==========`
- 方法命名前缀：
  - `handle*`：用户触发（点击、操作），如 `handleCreate`、`handleDelete`
  - `get*`：数据获取
  - `toggle*`：状态切换
- 新建/编辑统一复用同一方法：通过 `editingXxx = null / item` 区分模式

## 7. Template 规范

### 7.1 外层结构（list-template）

页面顶层统一使用 `list-template` 组件作为根容器，传入以下 Hero + Stats 配置：

**Hero 区域**

- 使用具名 slot `#page-header-extra` 传入页面右上角的操作按钮（如导出、批量操作等）
- Hero 左侧自动渲染 `page-eyebrow`（蓝色小标签）、`page-title`（26px 粗体）和 `page-desc`
- Hero 右侧区域通过 slot `#hero-right` 自定义（如统计卡片旁边的操作）

**统计行（Stats Row）**

- 通过 `stats` prop 传入数组，组件根据数组长度自动生成 `grid-template-columns`
- 每个 `stat-card` 包含 `stat-label`（灰字小标签）、`stat-value`（26px 数字粗体）和 `stat-icon-wrap`（四角渐变图标背景）
- 超过 4 个统计项时图标颜色循环使用蓝/绿/橙/红四色变体

**筛选工具栏（Filter Bar）**

Filter Bar 是 `list-template` 最核心的子组件，通过以下 props 控制展示：

| Prop                  | 类型                | 说明                                                                           |
| --------------------- | ------------------- | ------------------------------------------------------------------------------ |
| `filter-searchable`   | `boolean`           | 单搜索框模式，显示输入框 + Search 图标                                         |
| `filter-inputs`       | `FilterInput[]`     | 多输入框模式，优先级高于 `filter-searchable`，每项 `{ modelKey, placeholder }` |
| `filter-selects`      | `FilterSelect[]`    | Select 筛选项数组，每项 `{ modelKey, placeholder, options }`                   |
| `filter-date-ranges`  | `FilterDateRange[]` | 日期范围筛选器数组                                                             |
| `show-filter-reset`   | `boolean`           | 显示「重置」按钮，默认 `true`                                                  |
| `show-filter-create`  | `boolean`           | 显示「新建」按钮，默认 `true`                                                  |
| `filter-create-label` | `string`            | 新建按钮文字，默认「新建」                                                     |

**搜索框规范**

- `el-input` + 左侧 `Search` 图标 + `clearable`，无需手动加 icon，组件内部已处理
- 宽度由外层 `filter-input` 的父容器控制；多输入框时每列等宽，可用 `style="width: 180px"` 单独控制
- 支持 `@keyup.enter` 触发 `filter-search` 事件

**新建按钮规范**

- 使用 `el-button type="primary"`，文字通过 `filter-create-label` 自定义
- 内含 `<Plus />` 图标，紧跟在所有筛选项最右侧（`filter-actions` 靠右 `margin-left: auto`）
- 如需替换为其他操作按钮，使用 slot `#filter-create-btn`

**筛选栏扩展**

- slot `#filter-extra-actions` 替换整个右侧操作区（替代 `filter-actions` 默认内容）
- slot `#filter-bottom` 在 Filter Bar 上方单独插入一行（如 Tab 切换区）
- slot `#filter-bar-custom` 完全替换 Filter Bar，替代默认实现

**Filter Bar emits**

| Event                 | Payload                   | 说明                                 |
| --------------------- | ------------------------- | ------------------------------------ |
| `filter-search`       | `keyword: string`         | 搜索框内容变化（含防抖）/ Enter 触发 |
| `filter-change`       | `key: string, value: any` | Select / DateRange 变化              |
| `filter-input-change` | `{ modelKey, value }`     | 多输入框模式任一输入框变化           |
| `filter-reset`        | —                         | 点击「重置」按钮                     |
| `filter-create`       | —                         | 点击「新建」按钮                     |

-

### 7.2 整体布局/左右布局

#### 7.2.1 整体布局(宽度独占一整个页面)

```vue
<div class="page-body-panel">
 
</div>
```

#### 7.2.2 左右布局(可以支持任意比例的分配)

```vue
<div class="page-body-panel panel-flex-2">

</div>
```

- `panel-flex-${num}` 可以支持按比列分配

### 7.3 el-card + el-table

以下是 `el-card + el-table` 情况下的固定的格式

```vue
<el-card class="list-card" shadow="never">
  <template #header>
    <div class="card-header">
      <div class="card-title">****</div>
    </div>
  </template>
  <div class="roles-list-wrap">
    <el-table ref="tableRef" :header-cell-style="{ background: '#f9fafb' }" v-loading="loading">
    <!--表单具体内容-->
    </el-table>
    <page-box :currentPage="pageInfo.currentPage" :pageSize="pageInfo.pageSize" :totalCount="pageInfo.totalCount"
      @current-change="currentChange" />
  </div>
</el-card>
```

**左右布局**

- 右侧有详情卡片的 -`el-table`中的`:row-class-name="getRowClassName"`是必备的，搭配`selected-row`这个类来使用 -`el-table` 操作栏中 全部采用...下拉的形式，操作中如果有“删除”功能的，统一使用`#e85a60`这个色号
- 右侧没有详情卡的
  - `el-table` 操作栏中 全部采用平铺的形式，操作中如果有“删除”功能的，统一使用`#e85a60`这个色号
- 整体的说明
  - 状态的样式统一采用 `<span class="status-badge"
      :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
      {{ row.status === 1 ? '启用' : '禁用' }}
    </span>`
  - 操作栏 统一使用固定列：`fixed="right"`

**整体布局**

- `el-table` 操作栏中 全部采用平铺的形式，操作中如果有“删除”功能的，统一使用`#e85a60`这个色号
  **整体的说明**
- 标签列：优先使用 `el-tag` 或 `el-badge`
- 删除的图标 `<span class="iconfont icon-shanchu"></span>`
- 编辑的图标 `<span class="iconfont icon-bianji"></span>`
- 标签列中 有主体内容，也有描述的 统一使用 `role-name`和`role-description`的class类名

### 7.4 el-card + role-detail

以下是`el-card + role-detail`的固定写法
```
<div class="detail-column" :class="{ 'detail-column--empty': !selectedUser }">
  <!-- 空状态 -->
  <div v-if="!selectedUser" class="detail-empty">
    <el-empty description="请从左侧选择一个账户" :image-size="80" />
  </div>
  <el-card v-if="selectedUser" class="detail-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="card-title">账户详情</div>
      </div>
    </template>
    <div class="role-detail">
    </div>
  </el-card>
</div>
```
具体的样式可以参考 account.vue文件


### 7.5 Dialog 表单

- 使用项目统一的 `dialog-modal` 组件
- 标题区分新建/编辑：`title="editingMenu ? '编辑菜单' : '新增菜单'"`，标题还支持主标题和副标题区分
- 弹出框的底部按钮可以使用默认的，也可以自定义  自定义时按钮需引入`btn btn-ghost`或者 `btn btn-primary`的类名，以保证整体样式的统一

dialog的内容区同样也可以区分成左右布局和整体布局的
**整体布局的**
 - 表单容器用 `.dialog-shell` 包裹
**左右布局的**
 - 左侧部分使用 `<aside class="dlr-slidebar"></aside>`
 - 右侧部分使用 `<main class="dlr-main"></main>`


## 8. Style 规范

### 8.1 分区组织

```scss
<style lang="scss" scoped>
// 全局容器样式（.content-tabs 等）
// 卡片头部 .card-header
// 列表样式 .menu-list / .menu-item
// 表格辅助 .status-cell / .table-actions
// Dialog 表单 .xxx-dialog-shell
</style>
```

### 8.2 通用模式

- `el-tabs`：使用 `:deep()` 覆盖 header、content、item 样式，隐藏原生 `active-bar`，通过 `::before/::after` 伪元素实现自定义圆点指示器
- `el-card` 标题：`.card-title` 配合 `::before` 竖线装饰，标题文字 `font-weight: 600`，颜色 `#303133`
- 列表 hover：仅改 `background-color`，不加多余动画
- Dialog 表单输入框：圆角 `10px`，`border-radius`，`box-shadow: none`，`border: 1px solid #e4e7ed`，focus 时 `border-color: var(--el-color-primary)`
- 删除操作按钮：`style="color: #f56c6c"`，不使用 `type="danger"`（避免与其他危险操作混淆）

## 9. 表单验证规范

```typescript
const menuRules: FormRules = {
  name: [{ required: true, message: "请输入菜单名称", trigger: "blur" }],
  path: [{ required: true, message: "请输入菜单路径", trigger: "blur" }],
  sort: [{ required: true, message: "请输入排序号", trigger: "blur" }],
};
```

- 必填字段统一 `trigger: 'blur'`
- 选择类字段使用 `trigger: 'change'`
- 每个 `handleSave*` 方法中先 `validate()`，验证通过再执行业务逻辑

---

## 10. 命名速查表

| 场景            | 命名规范                                 | 示例                                |
| --------------- | ---------------------------------------- | ----------------------------------- |
| 页面文件        | `PascalCase.vue`                         | `resource.vue`、`role.vue`          |
| 页面标题        | PascalCase                               | `资源管理`、`角色管理`              |
| 数据列表        | `ref<T[]>` + 复数名词                    | `menus`、`functions`、`roles`       |
| 搜索词          | `searchText`                             | `const searchText = ref('')`        |
| 展开状态        | `expandedXxx: ref<string[]>`             | `expandedMenus`、`expandedRoles`    |
| 编辑状态        | `editingXxx: ref<T \| null>`             | `editingMenu`、`editingRole`        |
| 弹窗可见        | `xxxDialogVisible: ref(false)`           | `menuDialogVisible`                 |
| 新建方法        | `handleCreate*`                          | `handleCreateMenu`                  |
| 编辑方法        | `handleEdit*` 或 `handleEditXxx`         | `handleEditMenu`、`handleEdit(row)` |
| 删除方法        | `handleDelete*`                          | `handleDeleteMenu`                  |
| 保存方法        | `handleSave*`                            | `handleSaveMenu`                    |
| 搜索过滤        | `filtered*` + `computed`                 | `filteredRoles`                     |
| 分组列表        | `grouped*` + `computed`                  | `groupedFilteredFunctions`          |
| 状态切换        | `handleToggle*`                          | `handleToggleFunctionStatus`        |
| 表单验证规则    | `xxxRules: FormRules`                    | `menuRules`、`functionRules`        |
| Dialog 表单样式 | `.dialog-shell` + `.xxx-dialog-form` | `.menu-dialog-shell`                |
