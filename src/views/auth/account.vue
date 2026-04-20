<template>
  <list-template page-class="account" hero-eyebrow="系统管理" hero-title="账户管理"
    hero-desc="管理系统用户账户，支持账户分类筛选、状态管理、密码重置与医院业务范围分配" :stats="stats" filter-searchable
    filter-search-placeholder="搜索账户名称..." :filter-selects="filterSelects" filter-create-label="新建账户"
    @filter-search="searchText = $event" @filter-reset="handleReset" @filter-create="handleCreate"
    @filter-change="onFilterChange">

    <!-- Table Panel -->
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="card-title">账户列表</div>
        </div>
      </template>
      <div class="roles-list-wrap">
        <el-table ref="tableRef" :data="filteredUsers" highlight-current-row @current-change="handleCurrentChange"
          :row-class-name="getRowClassName" v-loading="loading" :header-cell-style="{ background: '#f9fafb' }"
          height="100%">
          <el-table-column label="账户信息" min-width="200">
            <template #default="{ row }">
              <div class="user-info-cell">
                <div class="user-avatar" :style="{ background: getAvatarBg(row.realName) }">
                  {{ getAvatarText(row.realName) }}
                </div>
                <div class="user-detail">
                  <div class="role-name">{{ row.realName }}</div>
                  <div class="role-description">
                    <span class="role-code-tag" style="font-size: 11px">{{ row.roleName || '未分配角色' }}</span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="所属机构" prop="orgName" min-width="160" show-overflow-tooltip />

          <el-table-column label="所属部门" prop="deptName" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="data-scope-text">{{ row.deptName || '-' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="联系方式" width="180">
            <template #default="{ row }">
              <div class="contact-cell">
                <div>{{ row.phone }}</div>
                <div class="contact-email">{{ row.email }}</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="工号" width="120">
            <template #default="{ row }">
              <span class="role-code-tag">{{ row.employeeNo || '-' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <span class="status-badge" :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ row.statusName }}
              </span>
            </template>
          </el-table-column>

          <!-- <el-table-column label="创建时间" width="130">
                <template #default="{ row }">
                  <span class="date-text">{{ row.createTime }}</span>
                </template>
              </el-table-column> -->

          <el-table-column label="操作" width="60" fixed="right">
            <template #default="{ row }">
              <el-dropdown trigger="click" @command="(cmd: any) => handleCommand(cmd, row)">
                <el-button text :icon="MoreFilled" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">
                      <el-icon>
                        <Edit />
                      </el-icon>编辑账户
                    </el-dropdown-item>
                    <el-dropdown-item command="hospital" v-if="row.dataScopeType === 'hospitals'">
                      <el-icon>
                        <OfficeBuilding />
                      </el-icon>分配医院
                    </el-dropdown-item>
                    <el-dropdown-item command="resetPwd">
                      <el-icon>
                        <Key />
                      </el-icon>重置密码
                    </el-dropdown-item>
                    <el-dropdown-item command="toggle" :divided="true">
                      <el-icon>
                        <Switch />
                      </el-icon>
                      {{ row.status === 1 ? '禁用账户' : '启用账户' }}
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" divided>
                      <el-icon style="color: #e11d48">
                        <Delete />
                      </el-icon>
                      <span style="color: #e11d48">删除账户</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
        <page-box :currentPage="pageInfo.currentPage" :pageSize="pageInfo.pageSize" :totalCount="pageInfo.totalCount"
          @current-change="currentChange" />
      </div>
      </el-card>
    </div>
    <div class="page-body-panel  panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedUser }">
        <!-- 空状态 -->
        <div v-if="!selectedUser" class="detail-empty">
          <el-empty description="请从左侧选择一个账户" :image-size="80" />
        </div>

        <!-- 已选账户详情 -->
        <el-card v-if="selectedUser" class="detail-card" shadow="never">
          <template #header>
            <div class="card-header">
              <div class="card-title">账户详情</div>
            </div>
          </template>

          <div class="role-detail">
            <div class="detail-header">
              <div class="detail-role-name">{{ selectedUser.realName }}</div>
              <span class="status-badge"
                :class="selectedUser.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedUser.statusName }}
              </span>
            </div>

            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">{{ selectedUser.username
            }}</span>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">账户分类</p>
                <p class="detail-value">{{ selectedUser.accountTypeName }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">所属机构</p>
                <p class="detail-value">{{ selectedUser.orgName }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">所属部门</p>
                <p class="detail-value">{{ selectedUser.deptName || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">关联角色</p>
                <p class="detail-value">{{ selectedUser.roleName || '未分配' }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">工号</p>
                <p class="detail-value">{{ selectedUser.employeeNo || '-' }}</p>
              </div>
              <div class="detail-stat" v-if="isDesignerRole">
                <p class="detail-label">专业方向</p>
                <p class="detail-value">{{ selectedUser.specialtyNameList || '-' }}</p>
              </div>
            </div>
            <div class="detail-stats" v-if="showHospitalConfig">
              <div class="detail-stat">
                <p class="detail-label">分配医院</p>
                <div class="detail-hospital-row">
                  <span class="detail-hospital-names">{{ selectedUser.hospitalNames || '暂未分配' }}</span>
                </div>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">联系方式</p>
                <p class="detail-value">{{ selectedUser.phone }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">创建时间</p>
                <p class="detail-value">{{ dayjs(selectedUser.createTime).format('YYYY-MM-DD HH:mm:ss') }}</p>
              </div>
            </div>
            <div class="detail-item">
              <p class="detail-label">邮箱</p>
              <p class="detail-value">{{ selectedUser.email || '-' }}</p>
            </div>
            <div class="detail-item" v-if="selectedUser.remark">
              <p class="detail-label">备注</p>
              <p class="detail-value">{{ selectedUser.remark }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedUser)">
                <el-icon>
                  <Edit />
                </el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleAssignHospital(selectedUser)" v-if="showHospitalConfig">
                <el-icon>
                  <OfficeBuilding />
                </el-icon>分配医院
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>

  </list-template>
  <!-- 新建/编辑账户弹窗 -->
  <dialog-modal v-model="userDialogVisible" :title="editingUser ? '编辑账户' : '新建账户'" subtitle="完善账户基本信息并分配组织归属"
    width="1080px" @modal-close="userDialogVisible = false" @modal-confirm="handleSaveUser">
    <el-form ref="userFormRef" :model="userForm" :rules="userRules" class="account-dialog-body" label-position="top">

      <!-- 左侧身份边栏 -->
      <aside class="identity-sidebar">
        <!-- 头像区 -->
        <div class="sidebar-avatar-zone">
          <!-- 上传功能已禁用，暂用默认头像占位 -->
          <!--
          <div v-if="userForm.avatar" class="sidebar-avatar-preview">
            <el-image :src="userForm.avatar" fit="cover" />
            <div class="sidebar-avatar-overlay" role="group" aria-label="头像操作">
              <el-icon @click="handlePreviewAvatar"><ZoomIn /></el-icon>
              <el-icon @click="handleRemoveAvatar"><Delete /></el-icon>
            </div>
          </div>
          <el-upload
            v-else
            class="sidebar-avatar-upload"
            action="/api/upload"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            aria-label="上传头像"
          >
            <div class="sidebar-upload-content">
              <div class="sidebar-upload-icon-wrap">
                <el-icon class="sidebar-upload-icon"><Plus /></el-icon>
              </div>
              <span class="sidebar-upload-text">上传头像</span>
            </div>
          </el-upload>
          -->
          <!-- 默认头像占位 -->
          <div class="sidebar-avatar-default" :style="{ background: getAvatarBg(userForm.realName || '?') }">
            <span class="sidebar-avatar-default-text">{{ getAvatarText(userForm.realName || '?') }}</span>
          </div>
        </div>

        <!-- 身份信息卡片 -->
        <div class="identity-card">
          <div class="identity-card-eyebrow">
            <span class="identity-card-badge"
              :class="userForm.accountType === 1 ? 'identity-card-badge--inner' : 'identity-card-badge--outer'">
              {{ userForm.accountType === 1 ? '内部账户' : '外部账户' }}
            </span>
            <span class="identity-card-status"
              :class="editingUser && editingUser.status === 0 ? 'identity-card-status--disabled' : 'identity-card-status--active'">
              <span class="identity-card-status-dot"></span>
              {{ editingUser ? (editingUser.status === 1 ? '启用中' : '已禁用') : '新建账户' }}
            </span>
          </div>
          <div class="identity-card-name">
            {{ userForm.realName || '待填写姓名' }}
          </div>
          <div class="identity-card-username">
            <span class="identity-card-username-label">@</span>{{ userForm.username || '待填写用户名' }}
          </div>
          <div class="identity-card-meta">
            <span class="identity-card-meta-item" v-if="userForm.phone">
              <el-icon>
                <Message />
              </el-icon>
              {{ userForm.phone }}
            </span>
          </div>
        </div>
        <!-- 已分配医院统计 -->
        <div class="sidebar-hospital-summary" v-if="showHospitalConfig">
          <div class="sidebar-hospital-summary-header">
            <span class="sidebar-hospital-summary-icon">
              <el-icon>
                <OfficeBuilding />
              </el-icon>
            </span>
            <span class="sidebar-hospital-summary-label">可操作医院</span>
            <span class="sidebar-hospital-summary-count">{{ userForm.hospitalIds?.length || 0 }} 家</span>
          </div>
          <div class="sidebar-hospital-summary-bar" v-if="(userForm.hospitalIds?.length || 0) > 0">
            <div class="sidebar-hospital-summary-fill" :style="{ width: getHospitalBarWidth() }"></div>
          </div>
          <p class="sidebar-hospital-summary-hint" v-if="!userForm.hospitalIds?.length">暂未分配医院权限</p>
        </div>

        <!-- 账户类型静态展示（非操作区） -->
        <div class="account-type-display">
          <div class="account-type-display-label">账户分类</div>
          <div class="account-type-display-cards">
            <div class="account-type-card" :class="{ 'account-type-card--active': userForm.accountType === 1 }">
              <span class="account-type-card-dot account-type-card-dot--inner"></span>
              <span class="account-type-card-text">内部用户</span>
              <span class="account-type-card-desc">机构内部员工</span>
            </div>
            <!-- <div class="account-type-card" :class="{ 'account-type-card--active': userForm.accountType === 2 }">
              <span class="account-type-card-dot account-type-card-dot--outer"></span>
              <span class="account-type-card-text">外部用户</span>
              <span class="account-type-card-desc">外部合作人员</span>
            </div> -->
          </div>
        </div>

        <p class="sidebar-avatar-hint">支持 JPG/PNG，建议 2:2 比例，不超过 2MB</p>
      </aside>

      <!-- 右侧表单主区 -->
      <main class="form-main">

        <!-- 基础信息区块 -->
        <section class="form-section form-section--entry">
          <div class="form-section-header">
            <span class="form-section-num">01</span>
            <span class="form-section-title">基础信息</span>
            <span class="form-section-line"></span>
          </div>
          <div class="form-grid form-grid--3col">
            <div class="field-group" :class="{ 'field-group--required': true }">
              <label class="field-label">用户名</label>
              <el-input v-model="userForm.username" placeholder="登录账号，3-32字符" :disabled="!!editingUser" clearable />
            </div>
            <div class="field-group" :class="{ 'field-group--required': true }">
              <label class="field-label">真实姓名</label>
              <el-input v-model="userForm.realName" placeholder="请输入真实姓名" clearable />
            </div>
            <div class="field-group" :class="{ 'field-group--required': true }">
              <label class="field-label">手机号</label>
              <el-input v-model="userForm.phone" type="tel" placeholder="请输入手机号" clearable />
            </div>
            <div class="field-group" v-if="!editingUser">
              <label class="field-label">登录密码</label>
              <el-input v-model="userForm.password" :placeholder="`不填则使用默认密码 ${defaultPassword}`" show-password clearable />
            </div>
            <div class="field-group">
              <label class="field-label">邮箱</label>
              <el-input v-model="userForm.email" type="email" placeholder="请输入邮箱" clearable />
            </div>
            <div class="field-group">
              <label class="field-label">性别</label>
              <el-select v-model="userForm.sex" placeholder="选择性别" style="width: 100%">
                <el-option v-for="item in sexOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
          </div>
        </section>

        <!-- 组织架构区块 -->
        <section class="form-section form-section--org">
          <div class="form-section-header">
            <span class="form-section-num">02</span>
            <span class="form-section-title">组织架构</span>
            <span class="form-section-line"></span>
          </div>
          <div class="form-grid form-grid--2col">
            <div class="field-group" :class="{ 'field-group--required': true }">
              <label class="field-label">所属机构</label>
              <el-select v-model="userForm.orgId" placeholder="选择所属机构" style="width: 100%">
                <el-option v-for="item in orgOptionsList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="field-group">
              <label class="field-label">所属部门</label>
              <el-select v-model="userForm.deptId" placeholder="选择部门（可选）" style="width: 100%" clearable>
                <el-option v-for="item in deptOptionsList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="field-group" :class="{ 'field-group--required': true }">
              <label class="field-label">关联角色</label>
              <el-select v-model="userForm.roleId" placeholder="选择角色" style="width: 100%" clearable
                @change="handleRoleChange">
                <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="field-group">
              <label class="field-label">工号</label>
              <el-input v-model="userForm.employeeNo" placeholder="请输入工号（可选）" clearable />
            </div>
          </div>

          <!-- 医院权限配置（条件展示，合并在组织架构内） -->
          <div class="hospital-permission-block" v-if="showHospitalConfig"> 
            <div class="hospital-permission-header">
              <span class="hospital-permission-header-icon">
                <el-icon>
                  <Key />
                </el-icon>
              </span>
              <span class="hospital-permission-header-title">医院权限分配</span>
              <span class="hospital-permission-header-count" v-if="userForm.hospitalIds?.length">
                已选 <strong>{{ userForm.hospitalIds.length }}</strong> 家医院
              </span>
              <span class="hospital-permission-header-hint" v-else>暂未分配医院权限</span>
            </div>

            <div class="hospital-permission-inner">
              <!-- 左侧：模板快速选择 -->
              <div class="hospital-perm-col hospital-perm-col--left">
                <div class="hospital-perm-col-label">
                  <el-icon>
                    <Key />
                  </el-icon>
                  医院组合模板
                </div>
                <div class="hospital-perm-col-desc">多选模板快速带入关联医院</div>
                <div class="hospital-perm-template-wrap">
                  <el-select v-model="selectedHospitalTemplateIds" placeholder="选择医院组合模板" multiple collapse-tags
                    collapse-tags-tooltip style="width: 100%" clearable @change="handleTemplateMultiChange">
                    <el-option v-for="item in hospitalTemplateOptions" :key="item.id"
                      :label="`${item.templateName}（${item.hospitalCount}家）`" :value="item.id" />
                  </el-select>
                </div>
                <div class="hospital-perm-template-tags" v-if="selectedTemplateTagList.length > 0">
                  <transition-group name="tag-slide" tag="div" class="hospital-template-tags-list">
                    <span class="perm-tag perm-tag--template" v-for="tpl in selectedTemplateTagList" :key="tpl.id">
                      <span class="perm-tag__dot perm-tag__dot--template"></span>
                      {{ tpl.templateName }}
                      <el-icon class="perm-tag__close" @click.stop="removeTemplate(tpl.id)">
                        <Close />
                      </el-icon>
                    </span>
                  </transition-group>
                </div>
                <p class="hospital-perm-col-tip" v-else>不选择模板则直接在右侧医院列表中手动勾选</p>
              </div>

              <!-- 分隔线 -->
              <div class="hospital-perm-divider"></div>

              <!-- 右侧：医院卡片网格 -->
              <div class="hospital-perm-col hospital-perm-col--right">
                <div class="hospital-perm-col-label">
                  <el-icon>
                    <OfficeBuilding />
                  </el-icon>
                  可选医院
                </div>
                <div class="hospital-perm-search">
                  <el-input v-model="hospitalSearchKeyword" placeholder="搜索医院名称或地址..." clearable :prefix-icon="Search"
                    style="width: 100%" />
                </div>

                <div class="hospital-perm-loading" v-if="hospitalLoading">
                  <span class="loading-dots">
                    <span></span><span></span><span></span>
                  </span>
                  <span class="loading-text">加载医院数据中...</span>
                </div>

                <div class="hospital-perm-grid" v-else>
                  <div v-if="filteredHospitalCards.length === 0 && !hospitalLoading" class="hospital-perm-empty">
                    <el-icon class="hospital-perm-empty__icon">
                      <OfficeBuilding />
                    </el-icon>
                    <p class="hospital-perm-empty__text">
                      {{ hospitalSearchKeyword ? '没有找到匹配医院' : '请先选择模板或从下方勾选' }}
                    </p>
                  </div>
                  <label v-for="hospital in filteredHospitalCards" :key="hospital.id" class="hospital-card"
                    :class="{ 'hospital-card--selected': userForm.hospitalIds?.includes(hospital.id) }">
                    <input type="checkbox" :value="hospital.id" v-model="userForm.hospitalIds"
                      class="hospital-card__checkbox" />
                    <div class="hospital-card__check-indicator">
                      <el-icon v-if="userForm.hospitalIds?.includes(hospital.id)">
                        <Check />
                      </el-icon>
                    </div>
                    <div class="hospital-card__body">
                      <div class="hospital-card__name">{{ hospital.hospitalName }}</div>
                      <div class="hospital-card__meta">
                        <span class="hospital-card__level" v-if="hospital.level">
                          <span class="level-dot" :class="`level-dot--${hospital.level}`"></span>
                          {{ hospital.levelText || hospital.level }}
                        </span>
                        <span class="hospital-card__address" v-if="hospital.address">{{ hospital.address }}</span>
                      </div>
                      <div class="hospital-card__region" v-if="hospital.province || hospital.city">
                        {{ [hospital.province, hospital.city].filter(Boolean).join(' · ') }}
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 专业信息区块 -->
        <section class="form-section form-section--professional">
          <div class="form-section-header">
            <span class="form-section-num">03</span>
            <span class="form-section-title">专业信息</span>
            <span class="form-section-line"></span>
          </div>
          <div class="form-grid form-grid--2col">
            <div class="field-group" :class="{ 'field-group--required': isDesignerRole }" v-if="isDesignerRole">
              <label class="field-label">专业方向</label>
              <el-select v-model="userForm.specialtyList" placeholder="请选择专业方向（支持多选）" style="width: 100%" clearable
                multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="3">
                <el-option v-for="item in specialtyOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="field-group" v-if="isDesignerRole">
              <label class="field-label">资质证书</label>
              <el-input v-model="userForm.qualification" placeholder="请输入资质证书" clearable />
            </div>
            <div class="field-group">
              <label class="field-label">结算类型</label>
              <el-select v-model="userForm.settlementType" placeholder="选择结算类型" style="width: 100%" clearable>
                <el-option v-for="item in filteredSettlementTypeOptions" :key="item.value" :label="item.label"
                  :value="item.value" />
              </el-select>
            </div>
            <div class="field-group">
              <label class="field-label">备注信息</label>
              <el-input v-model="userForm.remark" placeholder="备注信息（可选）" clearable />
            </div>
          </div>
        </section>

      </main>
    </el-form>
  </dialog-modal>

  <!-- 医院分配弹窗 -->
  <dialog-modal v-model="hospitalDialogVisible" :title="`分配医院 — ${hospitalTargetUser?.realName || ''}`"
    subtitle="选择用户可操作的医院范围" width="820px" @modal-close="hospitalDialogVisible = false"
    @modal-confirm="handleSaveHospital">
    <div class="hospital-dialog-shell">

      <!-- 已选模板标签 -->
      <div class="hospital-perm-template-tags" v-if="dialogSelectedTemplateTagList.length > 0">
        <transition-group name="tag-slide" tag="div" class="hospital-template-tags-list">
          <span class="perm-tag perm-tag--template" v-for="tpl in dialogSelectedTemplateTagList" :key="tpl.id">
            <span class="perm-tag__dot perm-tag__dot--template"></span>
            {{ tpl.templateName }}
            <el-icon class="perm-tag__close" @click.stop="removeDialogTemplate(tpl.id)">
              <Close />
            </el-icon>
          </span>
        </transition-group>
      </div>

      <!-- 两栏布局：7(模板+模板医院) | 3(已选医院) -->
      <div class="hospital-dialog-body hospital-dialog-body--triple">

        <!-- 左侧 panel：医院模板列表 + 模板医院（内部 flex 排列） -->
        <div class="hospital-panel hospital-panel--left hospital-panel--tpl">
          <!-- 7a：医院模板列表 -->
          <div class="tpl-sub-panel tpl-sub-panel--list">
            <div class="hospital-panel-header" style="margin-bottom: 10px;">
              <span>
                <el-icon><Briefcase /></el-icon>
                医院模板
              </span>
            </div>
            <div class="hospital-perm-search">
              <el-input v-model="dialogHospitalSearchKeyword" placeholder="搜索模板名称..." clearable :prefix-icon="Search"
                style="width: 100%" />
            </div>
            <div class="hospital-perm-loading" v-if="dialogHospitalLoading">
              <span class="loading-dots"><span></span><span></span><span></span></span>
              <span class="loading-text">加载模板数据中...</span>
            </div>
            <div class="hospital-perm-grid" v-else>
              <div v-if="dialogFilteredTemplateList.length === 0" class="hospital-perm-empty">
                <el-icon class="hospital-perm-empty__icon"><OfficeBuilding /></el-icon>
                <p class="hospital-perm-empty__text">
                  {{ dialogHospitalSearchKeyword ? '没有找到匹配模板' : '暂无可用模板' }}
                </p>
              </div>
              <div v-for="tpl in dialogFilteredTemplateList" :key="tpl.id" class="template-card"
                :class="{ 'template-card--active': activeTemplateId === tpl.id }"
                @click="activateTemplate(tpl)">
                <div class="template-card__header">
                  <div class="template-card__icon">
                    <el-icon><Briefcase /></el-icon>
                  </div>
                  <div class="template-card__info">
                    <div class="template-card__name">{{ tpl.templateName }}</div>
                    <div class="template-card__meta">
                      <span class="template-card__count">
                        <el-icon><OfficeBuilding /></el-icon>
                        {{ tpl.hospitalCount }} 家
                      </span>
                      <span class="template-card__selected-badge"
                        v-if="getTemplateSelectedCount(tpl.id) > 0">
                        已选 {{ getTemplateSelectedCount(tpl.id) }}
                      </span>
                    </div>
                  </div>
                  <el-icon class="template-card__arrow">
                    <ArrowRight />
                  </el-icon>
                </div>
              </div>
            </div>
          </div>

          <!-- 7b：当前模板医院 -->
          <div class="tpl-sub-panel tpl-sub-panel--list">
            <div class="hospital-panel-header">
              <span>
                <el-icon><OfficeBuilding /></el-icon>
                {{ activeTemplateName || '模板医院' }}
              </span>
              <el-button link type="primary" size="small"
                @click="toggleTemplateAllHospitals"
                v-if="activeTemplateHospitals.length > 0">
                {{ isActiveTemplateAllSelected ? '取消全选' : '全选' }}
              </el-button>
            </div>
            <div class="hospital-perm-loading" v-if="activeTemplateLoading">
              <span class="loading-dots"><span></span><span></span><span></span></span>
              <span class="loading-text">加载医院数据中...</span>
            </div>
            <div class="hospital-empty" v-else-if="!activeTemplateId">
              <el-icon><Briefcase /></el-icon>
              <p class="hospital-empty-hint">请从左侧选择模板<br>查看并勾选医院</p>
            </div>
            <div class="hospital-list" v-else-if="activeTemplateHospitals.length === 0">
              <div class="hospital-perm-empty">
                <el-icon class="hospital-perm-empty__icon"><OfficeBuilding /></el-icon>
                <p class="hospital-perm-empty__text">该模板下暂无医院</p>
              </div>
            </div>
            <div class="hospital-list" v-else>
              <div v-for="hospital in activeTemplateHospitals" :key="hospital.id"
                class="hospital-item"
                :class="{ 'hospital-item--selected': selectedHospitalIds.includes(hospital.id) }"
                @click="toggleHospital(hospital.id)">
                <div class="hospital-item-inner">
                  <div class="hospital-info">
                    <span class="hospital-name">{{ hospital.hospitalName }}</span>
                  </div>
                  <div class="hospital-check">
                    <el-icon v-if="selectedHospitalIds.includes(hospital.id)"><Check /></el-icon>
                    <span v-else class="hospital-check-empty"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3：已选医院 -->
        <div class="hospital-panel hospital-panel--right">
          <div class="hospital-panel-header">
            <span>
              <el-icon><CircleCheck /></el-icon>
              已选医院
              <span class="hospital-panel-header__count" v-if="selectedHospitalIds.length > 0">{{ selectedHospitalIds.length }}</span>
            </span>
            <el-button link type="primary" size="small" @click="selectedHospitalIds = []"
              v-if="selectedHospitalIds.length > 0">清空</el-button>
          </div>
          <div class="hospital-tags" v-if="dialogSelectedHospitalsDisplay.length > 0">
            <div v-for="item in dialogSelectedHospitalsDisplay" :key="item.id" class="hospital-tag-item">
              <span class="hospital-tag-name">{{ item.label }}</span>
              <el-icon class="hospital-tag-remove" @click.stop="toggleHospital(item.id)">
                <Close />
              </el-icon>
            </div>
          </div>
          <div class="hospital-empty" v-else>
            <el-icon><OfficeBuilding /></el-icon>
            <p class="hospital-empty-hint">点击上方医院进行分配</p>
          </div>
        </div>

      </div>
    </div>
  </dialog-modal>

  <!-- 重置密码弹窗 -->
  <dialog-modal v-model="resetPwdDialogVisible" title="重置密码" subtitle="为账户设置新的登录密码" width="480px"
    @modal-close="resetPwdDialogVisible = false" @modal-confirm="handleConfirmResetPwd">
    <div class="reset-pwd-dialog-shell">
      <p class="reset-pwd-tip">将为账户 <strong>{{ resetPwdTargetUser?.realName }}</strong> 重置密码</p>
      <el-form :model="resetPwdForm" :rules="resetPwdRules" ref="resetPwdFormRef">
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="resetPwdForm.newPassword" placeholder="请输入新密码（6-20位）" show-password />
        </el-form-item>
      </el-form>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Plus,
  Search,
  Edit,
  Delete,
  MoreFilled,
  Key,
  Switch,
  UserFilled,
  CircleCheck,
  OfficeBuilding,
  Lock,
  ZoomIn,
  Message,
  Briefcase,
  Close,
  Check,
  ArrowRight
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'
import {
  userList,
  userCreate,
  userUpdate,
  userDelete,
  userChangeStatus,
  userResetPassword,
  userHospitals,
  userAssignHospitals,
  type UserVO,
  type UserForm,
  type UserQuery
} from '@/api/user'
import { orgAll } from '@/api/org'
import { depAll } from '@/api/dept'
import { roleAll } from '@/api/role'
import { hospitalOptions, hospitalTemplateOptions as getHospitalTemplateOptions, type HospitalTemplateSimpleVO } from '@/api/hospital'
import { getDictOptions } from '@/utils/dict'
import { getConfigDetail } from '@/api/param'
import dayjs from 'dayjs'

export type UserCommand = 'edit' | 'hospital' | 'resetPwd' | 'toggle' | 'delete'

// ========== Data ==========
const loading = ref(false)
const searchText = ref('')
const filterAccountType = ref<number | undefined>()
const filterStatus = ref<number | undefined>()
const selectedUser = ref<UserVO | null>(null)
const tableRef = ref()
const userDialogVisible = ref(false)
const hospitalDialogVisible = ref(false)
const resetPwdDialogVisible = ref(false)
const userFormRef = ref<FormInstance>()
const resetPwdFormRef = ref<FormInstance>()
const defaultPassword = ref('123456')

// 筛选下拉选项（与 listTemplate filter-selects 对应）
const filterSelects = [
  {
    modelKey: 'accountType',
    placeholder: '账户分类',
    options: [
      { label: '内部用户', value: 1 },
      { label: '外部用户', value: 2 },
    ]
  },
  {
    modelKey: 'status',
    placeholder: '状态',
    options: [
      { label: '正常', value: 1 },
      { label: '禁用', value: 0 },
    ]
  }
]

// 处理 listTemplate 筛选项变化
const onFilterChange = (key: string, value: any) => {
  if (key === 'accountType') filterAccountType.value = value
  if (key === 'status') filterStatus.value = value
}

const editingUser = ref<UserVO | null>(null)
const hospitalTargetUser = ref<UserVO | null>(null)
const resetPwdTargetUser = ref<UserVO | null>(null)
const selectedHospitalIds = ref<number[]>([])
const hospitalSearch = ref('')
const dialogSelectedTemplateIds = ref<number[]>([])
const dialogHospitalSearchKeyword = ref('')
const dialogHospitalCards = ref<any[]>([])
const dialogHospitalLoading = ref(false)
const dialogTemplateHospitalMap = ref<Map<number, any[]>>(new Map())
// 当前激活的模板 ID（点击模板后激活，右侧显示该模板下医院）
const activeTemplateId = ref<number | null>(null)
// 当前模板医院加载状态
const activeTemplateLoading = ref(false)

// 右侧：当前激活模板下的医院列表
const activeTemplateHospitals = computed(() => {
  if (!activeTemplateId.value) return []
  return dialogTemplateHospitalMap.value.get(activeTemplateId.value) || []
})

// 当前模板名称
const activeTemplateName = computed(() => {
  if (!activeTemplateId.value) return ''
  return hospitalTemplateOptions.value.find(t => t.id === activeTemplateId.value)?.templateName || ''
})

// 当前模板是否全选
const isActiveTemplateAllSelected = computed(() => {
  const hospitals = activeTemplateHospitals.value
  return hospitals.length > 0 && hospitals.every(h => selectedHospitalIds.value.includes(h.id))
})

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const users = ref<UserVO[]>([])

const userForm = ref<UserForm>({
  username: '',
  password: '',
  realName: '',
  phone: '',
  email: '',
  sex: undefined,
  avatar: '',
  accountType: 1,
  orgId: undefined,
  deptId: undefined,
  roleId: undefined,
  employeeNo: '',
  specialtyList: [] as string[],
  qualification: '',
  settlementType: undefined,
  hospitalIds: [],
  remark: ''
})

const resetPwdForm = reactive({
  newPassword: '123456'
})

// ========== Computed ==========
const stats = computed(() => [
  {
    label: '账户总数',
    value: users.value.length.toString(),
    icon: UserFilled
  },
  {
    label: '内部用户',
    value: users.value.filter(u => u.accountType === 1).length.toString(),
    icon: Lock
  },
  {
    label: '外部用户',
    value: users.value.filter(u => u.accountType === 2).length.toString(),
    icon: OfficeBuilding
  },
  {
    label: '启用账户',
    value: users.value.filter(u => u.status === 1).length.toString(),
    icon: CircleCheck
  }
])

const filteredUsers = computed(() => {
  const s = searchText.value.trim().toLowerCase()
  return users.value.filter((u) => {
    const matchSearch = !s
      || u.username.toLowerCase().includes(s)
      || u.realName.toLowerCase().includes(s)
      || u.phone.includes(s)
      || u.orgName.toLowerCase().includes(s)
      || u.deptName?.toLowerCase().includes(s)
    const matchAccountType = filterAccountType.value === undefined || u.accountType === filterAccountType.value
    const matchStatus = filterStatus.value === undefined || u.status === filterStatus.value
    return matchSearch && matchAccountType && matchStatus
  })

})

// 机构下拉选项
const orgOptionsList = ref<{ label: string; value: number }[]>([])

// 部门下拉选项
const deptOptionsList = ref<{ label: string; value: number }[]>([])

// 角色下拉选项（包含 roleCode 和 dataScopeType）
const roleOptions = ref<{ label: string; value: number; roleCode: string; dataScopeType: string }[]>([])

// 医院组合模板下拉选项
const hospitalTemplateOptions = ref<HospitalTemplateSimpleVO[]>([])

// 已选医院组合模板 ID（多选）
const selectedHospitalTemplateIds = ref<number[]>([])

// 医院卡片列表（带详情）
const hospitalCards = ref<any[]>([])

// 医院搜索关键词
const hospitalSearchKeyword = ref('')

// 医院卡片加载状态
const hospitalLoading = ref(false)

// 已选模板的标签列表
const selectedTemplateTagList = computed(() => {
  return hospitalTemplateOptions.value.filter(t => selectedHospitalTemplateIds.value.includes(t.id))
})

// 过滤后的医院卡片（根据搜索关键词）
const filteredHospitalCards = computed(() => {
  const kw = hospitalSearchKeyword.value.trim().toLowerCase()
  if (!kw) return hospitalCards.value
  return hospitalCards.value.filter(h =>
    h.hospitalName?.toLowerCase().includes(kw) ||
    h.address?.toLowerCase().includes(kw) ||
    h.province?.toLowerCase().includes(kw) ||
    h.city?.toLowerCase().includes(kw)
  )
})

// 医院穿梭框选项（保留兼容）
const hospitalTransferOptions = ref<{ key: number; label: string; disabled: boolean }[]>([])

// 性别字典选项
const sexOptions = ref<{ label: string; value: string }[]>([])

// 专业方向字典选项
const specialtyOptions = ref<{ label: string; value: string }[]>([])

// 结算类型选项
const settlementTypeOptions = ref<{ label: string; value: number }[]>([])

const filteredSettlementTypeOptions = computed(() => {
  if (userForm.value.accountType === 1) {
    return settlementTypeOptions.value.filter(o => o.value === 1 || o.value === 2)
  }
  return settlementTypeOptions.value.filter(o => o.value === 3 || o.value === 4)
})

// 当前选中角色的完整对象
const currentSelectedRole = computed(() => {
  return roleOptions.value.find(r => r.value === userForm.value.roleId) || null
})

// 是否为设计师角色（优先从表单当前选中角色读取，编辑模式下切换角色时实时响应）
const isDesignerRole = computed(() => {
  const code = currentSelectedRole.value?.roleCode || selectedUser.value?.roleCode || ''
  return code === 'designer' || code === 'designer-manager'
})

// 弹窗：过滤后的模板列表（按关键词搜索）
const dialogFilteredTemplateList = computed(() => {
  const kw = dialogHospitalSearchKeyword.value.trim().toLowerCase()
  if (!kw) return hospitalTemplateOptions.value
  return hospitalTemplateOptions.value.filter(t =>
    t.templateName?.toLowerCase().includes(kw) ||
    t.templateCode?.toLowerCase().includes(kw)
  )
})

// 弹窗：点击模板行 → 设为激活，并异步加载该模板下的医院
const activateTemplate = async (template: HospitalTemplateSimpleVO) => {
  if (activeTemplateId.value === template.id) {
    activeTemplateId.value = null
    return
  }
  activeTemplateId.value = template.id

  // 命中缓存则跳过加载
  if (dialogTemplateHospitalMap.value.has(template.id)) return

  activeTemplateLoading.value = true
  try {
    const { hospitalTemplateDetail } = await import('@/api/hospital')
    const res: any = await hospitalTemplateDetail(template.id)
    const details = res?.details || []
    const hospitals = details.map((d: any) => ({
      id: d.hospitalId,
      label: d.hospitalName || d.name || `医院 ${d.hospitalId}`,
      hospitalName: d.hospitalName || d.name || `医院 ${d.hospitalId}`,
      level: d.level,
      levelText: d.levelText,
      address: d.address,
      province: d.province,
      city: d.city,
    }))
    dialogTemplateHospitalMap.value.set(template.id, hospitals)
    dialogTemplateHospitalMap.value = new Map(dialogTemplateHospitalMap.value)
  } catch {
    dialogTemplateHospitalMap.value.set(template.id, [])
    dialogTemplateHospitalMap.value = new Map(dialogTemplateHospitalMap.value)
  } finally {
    activeTemplateLoading.value = false
  }
}

// 弹窗：当前模板全选 / 取消全选
const toggleTemplateAllHospitals = () => {
  const hospitals = activeTemplateHospitals.value
  if (hospitals.length === 0) return
  if (isActiveTemplateAllSelected.value) {
    selectedHospitalIds.value = selectedHospitalIds.value.filter(id => !hospitals.map(h => h.id).includes(id))
  } else {
    const newIds = [...selectedHospitalIds.value, ...hospitals.map(h => h.id)]
    selectedHospitalIds.value = Array.from(new Set(newIds))
  }
}

// 弹窗：某个模板已选医院数量
const getTemplateSelectedCount = (templateId: number) => {
  const hospitals = dialogTemplateHospitalMap.value.get(templateId) || []
  return hospitals.filter(h => selectedHospitalIds.value.includes(h.id)).length
}

// 弹窗：某个模板是否全部选中
const isTemplateAllSelected = (templateId: number) => {
  const hospitals = dialogTemplateHospitalMap.value.get(templateId) || []
  return hospitals.length > 0 && hospitals.every(h => selectedHospitalIds.value.includes(h.id))
}

// 弹窗：某个模板是否部分选中
const isTemplatePartSelected = (templateId: number) => {
  const hospitals = dialogTemplateHospitalMap.value.get(templateId) || []
  const selectedCount = hospitals.filter(h => selectedHospitalIds.value.includes(h.id)).length
  return selectedCount > 0 && selectedCount < hospitals.length
}

// 弹窗：已选模板标签列表
const dialogSelectedTemplateTagList = computed(() => {
  return hospitalTemplateOptions.value.filter(t => dialogSelectedTemplateIds.value.includes(t.id))
})

// 弹窗：已选医院的展示列表（从所有已缓存的模板医院中查找）
const dialogSelectedHospitalsDisplay = computed(() => {
  const ids = new Set(selectedHospitalIds.value)
  // 优先从模板缓存中查找（缓存懒加载）
  if (dialogTemplateHospitalMap.value.size > 0) {
    const all: any[] = []
    dialogTemplateHospitalMap.value.forEach(hospitals => all.push(...hospitals))
    return all.filter(h => ids.has(h.id))
  }
  return hospitalTransferOptions.value
    .filter((h: any) => ids.has(h.key))
    .map((h: any) => ({ id: h.key, label: h.label || h.key }))
})

// 弹窗：切换医院选中状态
const toggleHospital = (id: number) => {
  const idx = selectedHospitalIds.value.indexOf(id)
  if (idx > -1) {
    selectedHospitalIds.value.splice(idx, 1)
  } else {
    selectedHospitalIds.value.push(id)
  }
}

// 弹窗：全选 / 取消全选
const toggleSelectAll = () => {
  const available = dialogHospitalCards.value.length > 0
    ? dialogHospitalCards.value.map((h: any) => h.id)
    : hospitalTransferOptions.value.map((h: any) => h.key)
  const allIds = new Set(available)
  const allSelected = available.every(id => selectedHospitalIds.value.includes(id))
  if (allSelected) {
    selectedHospitalIds.value = selectedHospitalIds.value.filter(id => !allIds.has(id))
  } else {
    selectedHospitalIds.value = Array.from(new Set([...selectedHospitalIds.value, ...available]))
  }
}

// 弹窗：模板变更（加载模板下医院，自动合并已选）
const handleDialogTemplateChange = async (templateIds: number[]) => {
  if (templateIds.length === 0) {
    dialogHospitalCards.value = []
    dialogTemplateHospitalMap.value = new Map()
    return
  }
  dialogHospitalLoading.value = true
  try {
    const { hospitalTemplateDetail } = await import('@/api/hospital')
    const results = await Promise.all(templateIds.map(id => hospitalTemplateDetail(id) as any))
    const allHospitals: any[] = []
    const seenIds = new Set<number>()
    const hospitalMap = new Map<number, any[]>()
    for (const res of results) {
      const details = res?.details || []
      for (const d of details) {
        if (!seenIds.has(d.hospitalId)) {
          seenIds.add(d.hospitalId)
          const item = {
            id: d.hospitalId,
            hospitalName: d.hospitalName || d.name || `医院 ${d.hospitalId}`,
            level: d.level,
            levelText: d.levelText,
            address: d.address,
            province: d.province,
            city: d.city,
          }
          allHospitals.push(item)
        }
        // 每个模板各自维护自己的医院列表（去重）
        const tid = res?.id
        if (tid) {
          const existing = hospitalMap.get(tid) || []
          const alreadyAdded = existing.some(h => h.id === d.hospitalId)
          if (!alreadyAdded) {
            existing.push({
              id: d.hospitalId,
              hospitalName: d.hospitalName || d.name || `医院 ${d.hospitalId}`,
              level: d.level,
              levelText: d.levelText,
              address: d.address,
              province: d.province,
              city: d.city,
            })
            hospitalMap.set(tid, existing)
          }
        }
      }
    }
    dialogHospitalCards.value = allHospitals
    dialogTemplateHospitalMap.value = hospitalMap
    // 自动勾选所有来自模板的医院（不丢失手动勾选）
    const templateHospitalIds = allHospitals.map(h => h.id)
    const merged = Array.from(new Set([...selectedHospitalIds.value, ...templateHospitalIds]))
    selectedHospitalIds.value = merged
  } catch {
    dialogHospitalCards.value = []
    dialogTemplateHospitalMap.value = new Map()
  } finally {
    dialogHospitalLoading.value = false
  }
}

// 弹窗：移除单个模板
const removeDialogTemplate = (templateId: number) => {
  const ids = dialogSelectedTemplateIds.value.filter(id => id !== templateId)
  dialogSelectedTemplateIds.value = ids
  handleDialogTemplateChange(ids)
''}

// 是否显示医院权限配置
// 编辑模式：看当前角色的 dataScopeType（从 roleOptions 实时读取，避免编辑角色后 dataScopeType 变更无法感知）
// 新建模式：看当前选中角色的 dataScopeType === 'hospitals'
const showHospitalConfig = computed(() => {
  const roleId = userForm.value.roleId
  void roleOptions.value.length
  const selectedRole = roleOptions.value.find((r: any) => r.value === roleId)
  const roleAllowsHospitals = selectedRole?.dataScopeType === 'hospitals'

  if (selectedUser.value) {
    // 编辑模式：当前角色支持医院权限时显示（实时读取 roleOptions，不依赖 user 数据中的静态 dataScopeType）
    return roleAllowsHospitals
  }
  // 新建模式
  if (!selectedRole) return false
  return roleAllowsHospitals
})

// 辅助函数：获取已选角色名称
const getSelectedRoleLabel = () => {
  return roleOptions.value.find(r => r.value === userForm.value.roleId)?.label || ''
}

// 辅助函数：获取已选机构名称
const getSelectedOrgLabel = () => {
  return orgOptionsList.value.find(o => o.value === userForm.value.orgId)?.label || ''
}

// 辅助函数：获取已选部门名称
const getSelectedDeptLabel = () => {
  return deptOptionsList.value.find(d => d.value === userForm.value.deptId)?.label || ''
}

// 辅助函数：获取性别标签
const getSexLabel = () => {
  return sexOptions.value.find(s => s.value === userForm.value.sex)?.label || '未填写'
}

// 辅助函数：获取专业方向标签（多选）
const getSpecialtyLabel = () => {
  const list = userForm.value.specialtyList || []
  return list
    .map(v => specialtyOptions.value.find(s => s.value === v)?.label || v)
    .filter(Boolean)
    .join('、') || ''
}

// 辅助函数：获取医院统计条宽度
const getHospitalBarWidth = () => {
  const count = userForm.value.hospitalIds?.length || 0
  if (count === 0) return '0%'
  const maxDisplay = 20
  return `${Math.min((count / maxDisplay) * 100, 100)}%`
}

// ========== Rules ==========
const userRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  orgId: [{ required: true, message: '请选择所属机构', trigger: 'change' }],
  roleId: [{ required: true, message: '请选择关联角色', trigger: 'change' }],
  specialtyList: [
    {
      validator: (_rule: any, _value: any, callback: any) => {
        if (isDesignerRole.value && (!userForm.value.specialtyList || userForm.value.specialtyList.length === 0)) {
          callback(new Error('设计师角色必须选择至少一个专业方向'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

const resetPwdRules: FormRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
  ]
}

// ========== Methods ==========
const loadData = async () => {
  loading.value = true
  try {
    const query: UserQuery = {
      pageNum: pageInfo.currentPage,
      pageSize: pageInfo.pageSize,
      username: searchText.value || undefined,
      accountType: filterAccountType.value,
      status: filterStatus.value,
    }
    const res = await userList(query) as any
    users.value = (res.records || []).map((u: any) => {
      const roleCode = roleOptions.value.find((r: any) => r.value === u.roleId)?.roleCode || ''
      const dataScopeType = roleOptions.value.find((r: any) => r.value === u.roleId)?.dataScopeType || ''
      const hospitalIds: number[] = u.hospitalIds || []
      const hospitalNames = hospitalTransferOptions.value
        .filter((h: any) => hospitalIds.includes(h.key))
        .map((h: any) => h.label)
        .join('、') || (dataScopeType === 'hospitals' ? '' : '全部医院')
      return { ...u, roleCode, dataScopeType, hospitalNames }
    })
    pageInfo.totalCount = res.total || 0
    selectedUser.value = filteredUsers.value[0]
    tableRef.value?.setCurrentRow(filteredUsers.value[0])
  } catch {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
}

const loadOptions = async () => {
  try {
    const [orgRes, roleRes, hospitalRes, templateRes, configRes] = await Promise.all([
      orgAll() as any,
      roleAll() as any,
      hospitalOptions() as any,
      getHospitalTemplateOptions() as any,
      getConfigDetail(1) as any,
    ])
    orgOptionsList.value = (((orgRes as any[]) || [])).map((r: any) => ({
      label: r.orgName,
      value: r.id,
    }))
    roleOptions.value = (((roleRes as any[]) || [])).map((r: any) => ({
      label: r.roleName,
      value: r.id,
      roleCode: r.roleCode,
      dataScopeType: r.dataScopeType,
    }))
    hospitalTransferOptions.value = (((hospitalRes as any[]) || [])).map((h: any) => ({
      key: h.id,
      label: h.hospitalName,
      disabled: false,
    }))
    hospitalTemplateOptions.value = (((templateRes as any[]) || []))
    if (configRes?.configValue) {
      defaultPassword.value = configRes.configValue
    }
  } catch {
    // ignore
  }
}

// 机构变更时动态加载对应部门列表
watch(
  () => userForm.value.orgId,
  async (newOrgId) => {
    if (!newOrgId) {
      deptOptionsList.value = []
      return
    }
    try {
      const res: any = await depAll(newOrgId)
      deptOptionsList.value = ((res as any[]) || []).map((d: any) => ({
        label: d.deptName,
        value: d.id,
      }))
      // 机构变更时清空部门选择
      userForm.value.deptId = undefined
    } catch {
      // ignore
    }
  },
  { immediate: false }
)

const handleReset = () => {
  searchText.value = ''
  filterAccountType.value = undefined
  filterStatus.value = undefined
}

// 角色变更时重置关联字段
const handleRoleChange = (value:string) => {
  // 重置专业方向（设计师角色变更时清空）
  userForm.value.specialtyList = []
  // 重置医院权限（dataScope 变更时清空）
  userForm.value.hospitalIds = []
  selectedHospitalTemplateIds.value = []
  hospitalCards.value = []
  hospitalSearchKeyword.value = ''
}

// 医院模板变更时更新医院列表
const handleTemplateChange = async (templateId: number | undefined) => {
  if (!templateId) {
    // 清空选择时，不修改已选医院列表
    return
  }
  try {
    const { hospitalTemplateDetail } = await import('@/api/hospital')
    const res = await hospitalTemplateDetail(templateId) as any
    const details = res?.details || []
    // 用模板中的医院替换当前已选项
    userForm.value.hospitalIds = details.map((d: any) => d.hospitalId)
  } catch {
    // ignore
  }
}

// 多选模板变更：加载所有选中模板下的医院并合并去重
const handleTemplateMultiChange = async (templateIds: number[]) => {
  if (templateIds.length === 0) {
    // 清空了模板选择，不清空已选医院列表
    hospitalCards.value = []
    return
  }
  hospitalLoading.value = true
  try {
    const { hospitalTemplateDetail } = await import('@/api/hospital')
    const results = await Promise.all(templateIds.map(id => hospitalTemplateDetail(id) as any))
    const allHospitals: any[] = []
    const seenIds = new Set<number>()
    for (const res of results) {
      const details = res?.details || []
      for (const d of details) {
        if (!seenIds.has(d.hospitalId)) {
          seenIds.add(d.hospitalId)
          allHospitals.push({
            id: d.hospitalId,
            hospitalName: d.hospitalName || d.name || `医院 ${d.hospitalId}`,
            level: d.level,
            levelText: d.levelText,
            address: d.address,
            province: d.province,
            city: d.city,
          })
        }
      }
    }
    hospitalCards.value = allHospitals
    // 自动勾选所有来自模板的医院（不丢失手动勾选）
    const templateHospitalIds = allHospitals.map(h => h.id)
    const merged = Array.from(new Set([...userForm.value.hospitalIds || [], ...templateHospitalIds]))
    userForm.value.hospitalIds = merged
  } catch {
    hospitalCards.value = []
  } finally {
    hospitalLoading.value = false
  }
}

// 移除单个模板
const removeTemplate = (templateId: number) => {
  const ids = selectedHospitalTemplateIds.value.filter(id => id !== templateId)
  selectedHospitalTemplateIds.value = ids
  handleTemplateMultiChange(ids)
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
  // query()
}

const handleCurrentChange = (row: UserVO | null) => {
  selectedUser.value = row
}

const getRowClassName = ({ row }: { row: UserVO }) => {
  return selectedUser.value?.id === row.id ? 'selected-row' : ''
}

const handleCommand = (command: UserCommand, row: UserVO) => {
  switch (command) {
    case 'edit':
      handleEdit(row)
      break
    case 'hospital':
      handleAssignHospital(row)
      break
    case 'resetPwd':
      handleResetPwd(row)
      break
    case 'toggle':
      handleToggleStatus(row)
      break
    case 'delete':
      handleDelete(row)
      break
  }
}

const handleCreate = () => {
  editingUser.value = null
  userForm.value = {
    username: '',
    password: '',
    realName: '',
    phone: '',
    email: '',
    sex: undefined,
    avatar: '',
    accountType: 1,
    orgId: undefined,
    deptId: undefined,
    roleId: undefined,
    employeeNo: '',
    specialtyList: [],
    qualification: '',
    settlementType: undefined,
    hospitalIds: [],
    remark: ''
  }
  selectedHospitalTemplateIds.value = []
  hospitalCards.value = []
  hospitalSearchKeyword.value = ''
  userDialogVisible.value = true
}

const handleEdit = (user: UserVO) => {
  editingUser.value = user
  userForm.value = {
    username: user.username,
    password: '',
    realName: user.realName,
    phone: user.phone,
    email: user.email || '',
    sex: user.sex,
    avatar: user.avatar || '',
    accountType: user.accountType,
    orgId: user.orgId,
    deptId: user.deptId || undefined,
    roleId: user.roleId || undefined,
    employeeNo: user.employeeNo || '',
    specialtyList: user.specialtyList || [],
    qualification: user.qualification || '',
    settlementType: user.settlementType || undefined,
    hospitalIds: [],
    remark: user.remark || ''
  }
  selectedHospitalTemplateIds.value = []
  hospitalCards.value = []
  hospitalSearchKeyword.value = ''
  // 加载用户已有的医院范围
  if (user.roleId) {
    loadUserHospitals(user.id)
  }
  userDialogVisible.value = true
}

const loadUserHospitals = async (userId: number) => {
  try {
    const res = await userHospitals(userId) as any
    const hospitals = (res?.data || res) as any[]
    userForm.value.hospitalIds = hospitals.map((h: any) => h.id)
    // 同时填充医院卡片列表用于卡片展示
    hospitalCards.value = hospitals.map((h: any) => ({
      id: h.id,
      hospitalName: h.hospitalName || h.name || `医院 ${h.id}`,
      level: h.level,
      levelText: h.levelText,
      address: h.address,
      province: h.province,
      city: h.city,
    }))
  } catch {
    userForm.value.hospitalIds = []
    hospitalCards.value = []
  }
}

// 头像上传成功
const handleAvatarSuccess = (res: any) => {
  // 根据实际接口返回结构获取图片URL
  const url = res?.data || res?.url || res
  userForm.value.avatar = url
}

// 头像上传前校验
const beforeAvatarUpload = (file: File) => {
  const isImage = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传 jpg/png 格式的图片!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 预览头像
const handlePreviewAvatar = () => {
  if (userForm.value.avatar) {
    window.open(userForm.value.avatar)
  }
}

// 删除头像
const handleRemoveAvatar = () => {
  userForm.value.avatar = ''
}

const handleSaveUser = async () => {
  if (!userFormRef.value) return
  await userFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingUser.value) {
          await userUpdate(editingUser.value.id, userForm.value)
          ElMessage.success('修改成功')
        } else {
          const payload = { ...userForm.value }
          if (!payload.password) {
            payload.password = defaultPassword.value
          }
          await userCreate(payload)
          ElMessage.success('创建成功')
        }
        userDialogVisible.value = false
        loadData()
      } catch {
        // error handled by interceptor
      }
    }
  })
}

const handleDelete = async (user: UserVO) => {
  try {
    await ElMessageBox.confirm(`确定要删除账户「${user.realName}」吗？删除后不可恢复。`, '提示', {
      type: 'error',
      customClass: 'auth-confirm-dialog auth-confirm-dialog--danger'
    })
    await userDelete(user.id)
    ElMessage.success('删除成功')
    if (selectedUser.value?.id === user.id) {
      const remaining = users.value.filter(u => u.id !== user.id)
      selectedUser.value = remaining[0] || null
      if (remaining[0]) {
        tableRef.value?.setCurrentRow(remaining[0])
      }
    }
    await loadData()
  } catch {
    // user cancel
  }
}

const handleToggleStatus = async (user: UserVO) => {
  const newStatus = user.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '禁用'}账户「${user.realName}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    await userChangeStatus(user.id, newStatus)
    ElMessage.success(`${newStatus === 1 ? '启用' : '禁用'}成功`)
    await loadData()
    if (selectedUser.value?.id === user.id) {
      selectedUser.value = users.value.find(u => u.id === user.id) || null
    }
  } catch {
    // user cancel
  }
}

const handleAssignHospital = async (user: UserVO) => {
  hospitalTargetUser.value = user
  selectedHospitalIds.value = []
  dialogSelectedTemplateIds.value = []
  dialogHospitalCards.value = []
  dialogHospitalSearchKeyword.value = ''
  dialogTemplateHospitalMap.value = new Map()
  activeTemplateId.value = null
  try {
    const res = await userHospitals(user.id) as any
    selectedHospitalIds.value = ((res?.data || res) as any[]).map((h: any) => h.id)
    hospitalDialogVisible.value = true
  } catch {
    // ignore
  }
}

const handleSaveHospital = async () => {
  if (!hospitalTargetUser.value) return
  try {
    await userAssignHospitals(hospitalTargetUser.value.id, selectedHospitalIds.value)
    // 同步更新当前选中用户的医院名称（从 hospitalTransferOptions 反查）
    const savedNames = hospitalTransferOptions.value
      .filter((h: any) => selectedHospitalIds.value.includes(h.key))
      .map((h: any) => h.label)
      .join('、')
    if (selectedUser.value?.id === hospitalTargetUser.value.id) {
      selectedUser.value.hospitalNames = savedNames
      const userInList = users.value.find(u => u.id === hospitalTargetUser.value!.id)
      if (userInList) userInList.hospitalNames = savedNames
    }
    ElMessage.success('医院分配成功')
    hospitalDialogVisible.value = false
    // 重置弹窗状态
    dialogSelectedTemplateIds.value = []
    dialogHospitalCards.value = []
    dialogTemplateHospitalMap.value = new Map()
    activeTemplateId.value = null

  } catch {
    // ignore
  }
}

const handleResetPwd = (user: UserVO) => {
  resetPwdTargetUser.value = user
  resetPwdForm.newPassword = '123456'
  resetPwdDialogVisible.value = true
}

const handleConfirmResetPwd = async () => {
  if (!resetPwdFormRef.value || !resetPwdTargetUser.value) return
  await resetPwdFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await userResetPassword(resetPwdTargetUser.value?.id || 0, resetPwdForm.newPassword)
        ElMessage.success('密码重置成功')
        resetPwdDialogVisible.value = false
      } catch {
        // ignore
      }
    }
  })
}

const getAvatarBg = (name: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getAvatarText = (name: string): string => {
  if (!name) return '?'
  return name.length >= 2 ? name.slice(-2) : name[0]
}

onMounted(async () => {
  await loadOptions()
  const [specialtyData, sexData, settlementData] = await Promise.all([getDictOptions('7'), getDictOptions('9'), getDictOptions('8')])
  specialtyOptions.value = specialtyData.map(d => ({ label: d.label, value: d.value }))
  sexOptions.value = sexData.map(d => ({ label: d.label, value: d.value }))
  settlementTypeOptions.value = settlementData.map(d => ({ label: d.label, value: Number(d.value) }))
  await loadData()
})
</script>

<style lang="scss" scoped>
// ── Account 列表页样式 ──
.user-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .user-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .user-detail {
    min-width: 0;
  }
}

.contact-cell {
  font-size: 13px;
  color: #606266;

  .contact-email {
    font-size: 12px;
    color: #909399;
    margin-top: 2px;
  }
}

// ── 新建/编辑弹窗主体 ──
.account-dialog-body {
  display: flex;
  gap: 0;
  padding: 0;
  font-family: 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, sans-serif;
  overflow: visible;
}

// ── 左侧身份边栏 ──
.identity-sidebar {
  width: 220px;
  flex-shrink: 0;
  background: linear-gradient(175deg, #f1f5f9 0%, #e8eef5 50%, #f1f5f9 100%);
  border-right: 1px solid #e2e8f0;
  padding: 28px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  position: relative;
  overflow: hidden;

  // 顶部装饰条纹
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%);
  }

  // 左下角柔和光晕
  &::after {
    content: '';
    position: absolute;
    bottom: -30px;
    left: -30px;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(99, 102, 241, 0.06) 0%, transparent 70%);
    pointer-events: none;
  }
}

// 头像预览区
.sidebar-avatar-zone {
  width: 96px;
  margin-bottom: 18px;
}

.sidebar-avatar-preview {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  overflow: hidden;
  position: relative;
  border: 3px solid #e2e8f0;
  box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.15), 0 4px 16px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;

  &:hover {
    transform: scale(1.06);
    box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.3), 0 8px 24px rgba(0, 0, 0, 0.12);
  }

  .el-image {
    width: 100%;
    height: 100%;
  }

  .sidebar-avatar-overlay {
    position: absolute;
    inset: 0;
    background: rgba(30, 41, 59, 0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    opacity: 0;
    transition: opacity 0.2s ease;

    .el-icon {
      color: #fff;
      font-size: 20px;
      cursor: pointer;
      transition: color 0.15s, transform 0.15s;

      &:hover {
        color: #c7d2fe;
        transform: scale(1.2);
      }
    }
  }

  &:hover .sidebar-avatar-overlay {
    opacity: 1;
  }
}

// 默认头像占位（上传功能禁用时展示）
.sidebar-avatar-default {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.15), 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;

  &:hover {
    transform: scale(1.06);
    box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.3), 0 8px 24px rgba(0, 0, 0, 0.14);
  }
}

.sidebar-avatar-default-text {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
  text-transform: uppercase;
  user-select: none;
}

.sidebar-avatar-upload {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 2px dashed #c7d2fe;
  background: #f8faff;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    border-color: #6366f1;
    background: #eef2ff;
    transform: scale(1.05);
  }

  :deep(.el-upload) {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sidebar-upload-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;

    .sidebar-upload-icon-wrap {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: rgba(99, 102, 241, 0.08);
      border: 1px solid rgba(99, 102, 241, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .sidebar-upload-icon {
      font-size: 16px;
      color: #6366f1;
    }

    .sidebar-upload-text {
      font-size: 10px;
      color: #94a3b8;
      letter-spacing: 0.3px;
      transition: color 0.2s;
    }
  }

  &:hover .sidebar-upload-content .sidebar-upload-text {
    color: #6366f1;
  }
}

// 身份信息卡片
.identity-card {
  width: 100%;
  text-align: center;
  padding: 14px 12px 12px;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 14px;
  animation: sidebarCardReveal 0.5s ease both;
  animation-delay: 0.15s;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.identity-card-eyebrow {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.identity-card-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 20px;
  letter-spacing: 0.3px;

  .identity-card-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &--active {
    background: #f0fdf4;
    color: #059669;
    border: 1px solid #d1fae5;

    .identity-card-status-dot {
      background: #34d399;
      box-shadow: 0 0 3px rgba(52, 211, 153, 0.6);
    }
  }

  &--disabled {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;

    .identity-card-status-dot {
      background: #ef4444;
      box-shadow: 0 0 3px rgba(239, 68, 68, 0.4);
    }
  }
}

.identity-card-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;

  &--inner {
    background: #f0fdf4;
    color: #059669;
    border: 1px solid #d1fae5;
  }

  &--outer {
    background: #fffbeb;
    color: #d97706;
    border: 1px solid #fde68a;
  }
}

.identity-card-name {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 10px;
  letter-spacing: 0.3px;
  min-height: 22px;
  transition: color 0.3s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-card-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
}

.identity-card-meta-item {
  font-size: 11px;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 16px;

  .el-icon {
    font-size: 11px;
    color: #94a3b8;
  }
}

.identity-card-username {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 10px;
  font-family: 'DM Mono', 'Fira Code', monospace;
  letter-spacing: 0.3px;

  .identity-card-username-label {
    color: #cbd5e1;
    margin-right: 1px;
  }
}

// ── 账户基础信息统计 ──
.sidebar-stats-grid {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 14px;
  animation: sidebarCardReveal 0.5s ease both;
  animation-delay: 0.2s;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.sidebar-stat-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #f8fafc;
  }
}

.sidebar-stat-icon {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: linear-gradient(135deg, #f1f5f9, #e8eef5);
  color: #6366f1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .el-icon {
    font-size: 12px;
  }
}

.sidebar-stat-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
}

.sidebar-stat-label {
  font-size: 10px;
  color: #94a3b8;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.sidebar-stat-value {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  text-align: right;

  &--overflow {
    max-width: 100px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

// ── 医院统计摘要 ──
.sidebar-hospital-summary {
  width: 100%;
  background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
  border: 1px solid #a7f3d0;
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 14px;
  animation: sidebarCardReveal 0.5s ease both;
  animation-delay: 0.25s;
}

.sidebar-hospital-summary-header {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
}

.sidebar-hospital-summary-icon {
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background: linear-gradient(135deg, #dcfce7, #bbf7d0);
  color: #059669;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .el-icon {
    font-size: 11px;
  }
}

.sidebar-hospital-summary-label {
  font-size: 11px;
  color: #065f46;
  font-weight: 500;
  flex: 1;
}

.sidebar-hospital-summary-count {
  font-size: 11px;
  font-weight: 700;
  color: #059669;
  background: rgba(5, 150, 105, 0.08);
  padding: 1px 6px;
  border-radius: 10px;
  font-variant-numeric: tabular-nums;
}

.sidebar-hospital-summary-bar {
  height: 4px;
  background: rgba(5, 150, 105, 0.1);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 4px;
}

.sidebar-hospital-summary-fill {
  height: 100%;
  background: linear-gradient(90deg, #34d399, #10b981);
  border-radius: 2px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.4);
}

.sidebar-hospital-summary-hint {
  font-size: 10px;
  color: #6b7280;
  margin: 0;
  font-style: italic;
}

// ── 账户类型静态展示 ──
.account-type-display {
  width: 100%;
  margin-bottom: 12px;
  animation: sidebarCardReveal 0.5s ease both;
  animation-delay: 0.3s;
}

.account-type-display-label {
  font-size: 10px;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
  text-align: center;
}

.account-type-display-cards {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.account-type-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
  cursor: default;

  &--active {
    background: linear-gradient(135deg, #eef2ff, #e0e7ff);
    border-color: #a5b4fc;
    box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.1), 0 2px 8px rgba(99, 102, 241, 0.06);
  }
}

.account-type-card-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;

  &--inner {
    background: #34d399;
    box-shadow: 0 0 5px rgba(52, 211, 153, 0.5);
  }

  &--outer {
    background: #fbbf24;
    box-shadow: 0 0 5px rgba(251, 191, 36, 0.5);
  }
}

.account-type-card-text {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  flex: 1;
}

.account-type-card-desc {
  font-size: 10px;
  color: #94a3b8;
}

// ── 账户类型切换（已废弃，保留兼容）──
.account-type-selector {
  width: 100%;
  margin-bottom: 16px;
  animation: sidebarCardReveal 0.5s ease both;
  animation-delay: 0.25s;
  display: none;
}

.account-type-selector-label {
  font-size: 10px;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
  text-align: center;
}

.account-type-segments {
  display: flex;
  gap: 6px;
  background: #eef2ff;
  border-radius: 10px;
  padding: 3px;
  border: 1px solid #e0e7ff;
}

.segment-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 7px 6px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
  font-family: inherit;

  &:hover:not(.segment-btn--active) {
    background: rgba(255, 255, 255, 0.6);
    color: #1e293b;
  }

  &--active {
    background: #fff;
    color: #4338ca;
    box-shadow: 0 1px 4px rgba(99, 102, 241, 0.2), 0 0 0 1px rgba(99, 102, 241, 0.1);
  }
}

.segment-btn-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;

  &--inner {
    background: #34d399;
    box-shadow: 0 0 4px rgba(52, 211, 153, 0.6);
  }

  &--outer {
    background: #fbbf24;
    box-shadow: 0 0 4px rgba(251, 191, 36, 0.6);
  }
}

.sidebar-avatar-hint {
  font-size: 9px;
  color: #94a3b8;
  text-align: center;
  line-height: 1.5;
  letter-spacing: 0.2px;
  margin: 0;
  animation: sidebarCardReveal 0.5s ease both;
  animation-delay: 0.4s;
}

// ── 右侧表单主区 ──
.form-main {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0;
  max-height: calc(90vh - 220px);

  &::-webkit-scrollbar {
    width: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 3px;
  }
}

// ── 表单区块 ──
.form-section {
  padding: 22px 28px;
  border-bottom: 1px solid #f1f5f9;
  animation: sectionSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;

  &--entry {
    padding-top: 26px;
  }

  &--permission {
    background: linear-gradient(180deg, #f8faff 0%, #fff 100%);
  }
}

.form-section:nth-child(1) {
  animation-delay: 0.05s;
}

.form-section:nth-child(2) {
  animation-delay: 0.12s;
}

.form-section:nth-child(3) {
  animation-delay: 0.19s;
}

.form-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.form-section-num {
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

.form-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.form-section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
}

.form-section-tag {
  font-size: 10px;
  font-weight: 600;
  color: #6366f1;
  background: #eef2ff;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #c7d2fe;
  letter-spacing: 0.3px;
  flex-shrink: 0;
}

// ── 医院权限配置（合并在组织架构内）──
.hospital-permission-block {
  margin-top: 18px;
  animation: sectionSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: 0.2s;
}

.hospital-permission-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: linear-gradient(135deg, #f8faff, #f0f4ff);
  border: 1px solid #e2e8f0;
  border-radius: 10px 10px 0 0;
  border-bottom: none;
}

.hospital-permission-header-icon {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  color: #6366f1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .el-icon {
    font-size: 13px;
  }
}

.hospital-permission-header-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.5px;
  flex: 1;
}

.hospital-permission-header-count {
  font-size: 12px;
  color: #64748b;

  strong {
    color: #059669;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
}

.hospital-permission-header-hint {
  font-size: 12px;
  color: #94a3b8;
  font-style: italic;
}

// 两列内部容器
.hospital-permission-inner {
  display: flex;
  gap: 0;
  border: 1px solid #e2e8f0;
  border-radius: 0 0 10px 10px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

// 左右列通用
.hospital-perm-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0;

  &--left {
    border-right: none;
  }

  &--right {
    background: #fafbfd;
  }
}

// 分隔线
.hospital-perm-divider {
  width: 1px;
  background: linear-gradient(to bottom, transparent 10%, #e2e8f0 30%, #e2e8f0 70%, transparent 90%);
  flex-shrink: 0;
}

// 列头标签
.hospital-perm-col-label {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px 4px;
  font-size: 11px;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.8px;

  .el-icon {
    font-size: 12px;
    color: #6366f1;
  }

  .hospital-perm-col--right & .el-icon {
    color: #059669;
  }
}

.hospital-perm-col-desc {
  padding: 0 14px 10px;
  font-size: 10px;
  color: #94a3b8;
  letter-spacing: 0.2px;
}

.hospital-perm-col-tip {
  padding: 8px 14px 12px;
  font-size: 11px;
  color: #94a3b8;
  margin: 0;
  font-style: italic;
}

// 模板下拉
.hospital-perm-template-wrap {
  padding: 0 12px 8px;

  :deep(.el-select) {
    .el-select__tags {
      flex-wrap: wrap;
      max-height: 60px;
      overflow-y: auto;
    }

    .el-select__input {
      font-size: 12px;
    }
  }
}

.hospital-perm-template-tags {
  padding: 0 12px 10px;
}

.hospital-template-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

// 医院搜索
.hospital-perm-search {
  padding: 0 12px 8px;
}

// 加载状态
.hospital-perm-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px 16px;

  .loading-dots {
    display: flex;
    gap: 4px;

    span {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #6366f1;
      animation: loadingBounce 1.2s ease-in-out infinite;

      &:nth-child(2) {
        animation-delay: 0.15s;
      }

      &:nth-child(3) {
        animation-delay: 0.3s;
      }
    }
  }

  .loading-text {
    font-size: 11px;
    color: #94a3b8;
  }
}

// 医院卡片网格
.hospital-perm-grid {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 10px 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 260px;

  &::-webkit-scrollbar {
    width: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 3px;
  }
}

// 空状态
.hospital-perm-empty {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px;
  color: #94a3b8;

  .hospital-perm-empty__icon {
    font-size: 26px;
    color: #cbd5e1;
  }

  .hospital-perm-empty__text {
    font-size: 11px;
    color: #94a3b8;
    text-align: center;
    margin: 0;
    line-height: 1.5;
  }
}

// 医院卡片
.hospital-card {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 8px 8px 8px 6px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #fafbfc;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s, transform 0.15s;
  position: relative;
  user-select: none;

  &:hover {
    border-color: #a5b4fc;
    background: #f8faff;
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(99, 102, 241, 0.08);
  }

  &--selected {
    border-color: #6366f1;
    background: linear-gradient(135deg, #eef2ff, #e0e7ff);
    box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.2), 0 2px 8px rgba(99, 102, 241, 0.1);
  }
}

.hospital-card__checkbox {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.hospital-card__check-indicator {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
  transition: all 0.15s;

  .el-icon {
    font-size: 9px;
    color: #fff;
  }

  .hospital-card--selected & {
    background: #6366f1;
    border-color: #6366f1;
  }
}

.hospital-card__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.hospital-card__name {
  font-size: 11px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.hospital-card__meta {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.hospital-card__level {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 10px;
  color: #64748b;
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 3px;
  white-space: nowrap;
}

.level-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  flex-shrink: 0;

  &--1,
  &--2 {
    background: #ef4444;
  }

  &--3 {
    background: #f59e0b;
  }

  &--4 {
    background: #10b981;
  }
}

.hospital-card__address {
  font-size: 10px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 80px;
}

.hospital-card__region {
  font-size: 10px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// 标签入场动画
.tag-slide-enter-active,
.tag-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.tag-slide-enter-from {
  opacity: 0;
  transform: scale(0.85);
}

.tag-slide-leave-to {
  opacity: 0;
  transform: scale(0.85);
}

// ── 权限卡片旧样式（已废弃，统一隐藏）──
.permission-card,
.permission-card__divider,
.permission-card__template-col,
.permission-card__hospital-col,
.permission-card__col-header,
.permission-card__col-icon,
.permission-card__col-title-group,
.permission-card__col-title,
.permission-card__col-desc,
.permission-card__col-count,
.permission-card__col-hint,
.permission-template-select-wrap,
.permission-template-tags,
.permission-template-tags__list,
.permission-hospital-search,
.permission-hospital-loading,
.permission-hospital-grid,
.permission-hospital-empty {
  display: none !important;
}

// ── 模板/医院标签 ──
.perm-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
  color: #065f46;
  border: 1px solid #a7f3d0;

  &__dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    flex-shrink: 0;

    &--template {
      background: #34d399;
      box-shadow: 0 0 3px rgba(52, 211, 153, 0.6);
    }
  }

  &__close {
    margin-left: 2px;
    font-size: 10px;
    color: #94a3b8;
    cursor: pointer;
    transition: color 0.15s;
    border-radius: 50%;

    &:hover {
      color: #ef4444;
      background: #fee2e2;
    }
  }
}

// ── 动画 ──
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

@keyframes sidebarCardReveal {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes loadingBounce {

  0%,
  80%,
  100% {
    transform: scale(0.6);
    opacity: 0.4;
  }

  40% {
    transform: scale(1);
    opacity: 1;
  }
}

// prefers-reduced-motion 降级：禁用动画
@media (prefers-reduced-motion: reduce) {

  .form-section,
  .identity-card,
  .account-type-selector,
  .sidebar-avatar-hint {
    animation: none !important;
  }

  .sidebar-avatar-preview,
  .sidebar-avatar-upload {
    transition: none !important;
  }
}

// ── 医院模板卡片样式 ──
.template-card {
  background: #fff;
  border: 1px solid #e4e4e0;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #6366f1;
    box-shadow: 0 2px 10px rgba(99, 102, 241, 0.12);
  }

  &--active {
    border-color: #6366f1;
    background: linear-gradient(135deg, #f5f7ff 0%, #eef0ff 100%);
    box-shadow: 0 4px 16px rgba(99, 102, 241, 0.18);
  }
}

.template-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  transition: background 0.2s;
}

.template-card__icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: #f0f1ff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6366f1;
  flex-shrink: 0;
  transition: background 0.2s;

  .template-card--active & {
    background: #6366f1;
    color: #fff;
  }
}

.template-card__info {
  flex: 1;
  min-width: 0;
}

.template-card__name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.template-card__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.template-card__count {
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 3px;
}

.template-card__selected-count {
  font-size: 11px;
  color: #6366f1;
  font-weight: 500;
  background: #eef0ff;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid #c7d2fe;
}

.template-card__selected-badge {
  font-size: 11px;
  color: #6366f1;
  font-weight: 600;
  background: #eef0ff;
  padding: 1px 6px;
  border-radius: 10px;
  border: 1px solid #c7d2fe;
}

.template-card__arrow {
  color: #9ca3af;
  flex-shrink: 0;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s;

  .template-card:hover & {
    transform: translateX(3px);
    color: #6366f1;
  }

  &--active {
    transform: rotate(90deg) !important;
    color: #6366f1 !important;
  }
}
</style>
