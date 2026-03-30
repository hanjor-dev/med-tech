<template>
  <div class="hospital-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 21h18M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
          </svg>
        </div>
        <div class="header-text">
          <h1 class="header-title">医院管理</h1>
          <p class="header-subtitle">基础数据 · 客户信息 · 合作医院</p>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn-export" @click="exportData">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
          </svg>
          导出数据
        </button>
        <button class="btn-add" @click="openDialog('add')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          新增医院
        </button>
      </div>
    </div>

    <!-- 统计卡片区 -->
    <div class="stats-grid" ref="statsRef">
      <div class="stat-card" data-theme="indigo" @mouseenter="onStatCardHover" @mouseleave="onStatCardLeave">
        <div class="stat-card-glow"></div>
        <div class="stat-card-inner">
          <div class="stat-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M3 21h18M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-number" :data-target="stats.total">{{ animatedStats.total }}</span>
            <span class="stat-label">合作医院总数</span>
          </div>
          <div class="stat-bar">
            <div class="stat-bar-fill" style="width: 100%"></div>
          </div>
        </div>
        <div class="stat-corner-dot"></div>
      </div>

      <div class="stat-card" data-theme="emerald" @mouseenter="onStatCardHover" @mouseleave="onStatCardLeave">
        <div class="stat-card-glow"></div>
        <div class="stat-card-inner">
          <div class="stat-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-number" :data-target="stats.active">{{ animatedStats.active }}</span>
            <span class="stat-label">正常运营</span>
          </div>
          <div class="stat-bar">
            <div class="stat-bar-fill" :style="{ width: stats.total > 0 ? (stats.active / stats.total * 100) + '%' : '0%' }"></div>
          </div>
        </div>
        <div class="stat-corner-dot"></div>
      </div>

      <div class="stat-card" data-theme="amber" @mouseenter="onStatCardHover" @mouseleave="onStatCardLeave">
        <div class="stat-card-glow"></div>
        <div class="stat-card-inner">
          <div class="stat-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-number" :data-target="stats.inactive">{{ animatedStats.inactive }}</span>
            <span class="stat-label">已停用</span>
          </div>
          <div class="stat-bar">
            <div class="stat-bar-fill" :style="{ width: stats.total > 0 ? (stats.inactive / stats.total * 100) + '%' : '0%' }"></div>
          </div>
        </div>
        <div class="stat-corner-dot"></div>
      </div>

      <div class="stat-card" data-theme="cyan" @mouseenter="onStatCardHover" @mouseleave="onStatCardLeave">
        <div class="stat-card-glow"></div>
        <div class="stat-card-inner">
          <div class="stat-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-number" :data-target="stats.thisMonth">{{ animatedStats.thisMonth }}</span>
            <span class="stat-label">本月新增</span>
          </div>
          <div class="stat-bar">
            <div class="stat-bar-fill cyan-bar"></div>
          </div>
        </div>
        <div class="stat-corner-dot"></div>
      </div>
    </div>

    <!-- 搜索筛选区 -->
    <div class="search-section">
      <div class="search-card">
        <div class="search-grid">
          <div class="search-field">
            <label class="field-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              医院名称
            </label>
            <el-input
              v-model="searchParams.hospitalName"
              placeholder="输入医院名称关键字"
              clearable
              @keyup.enter="handleSearch"
              class="search-input"
            >
              <template #prefix>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;opacity:0.4">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              </template>
            </el-input>
          </div>

          <div class="search-field">
            <label class="field-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              所属地区
            </label>
            <el-cascader
              v-model="searchParams.areaId"
              :options="areaOptions"
              placeholder="选择省市区"
              clearable
              :props="{ checkStrictly: true, emitPath: false, value: 'id', label: 'name', children: 'children' }"
              class="search-input"
            />
          </div>

          <div class="search-field">
            <label class="field-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              医院等级
            </label>
            <el-select v-model="searchParams.hospitalLevel" placeholder="选择等级" clearable class="search-input">
              <el-option
                v-for="item in levelOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>

          <div class="search-field">
            <label class="field-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
              医院类型
            </label>
            <el-select v-model="searchParams.hospitalType" placeholder="选择类型" clearable class="search-input">
              <el-option
                v-for="item in typeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>

          <div class="search-field">
            <label class="field-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              运营状态
            </label>
            <el-select v-model="searchParams.status" placeholder="选择状态" clearable class="search-input">
              <el-option :label="'全部'" :value="undefined" />
              <el-option :label="'正常'" :value="1" />
              <el-option :label="'停用'" :value="0" />
            </el-select>
          </div>

          <div class="search-actions">
            <button class="btn-reset" @click="resetSearch">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                <path d="M3 3v5h5"/>
              </svg>
              重置
            </button>
            <button class="btn-search" @click="handleSearch">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              搜索
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据表格区 -->
    <div class="table-section">
      <div class="table-card">
        <div class="table-toolbar">
          <div class="toolbar-left">
            <div class="toolbar-count">
              <span class="count-number">{{ pagination.total }}</span>
              <span class="count-text">条医院记录</span>
            </div>
            <div class="toolbar-divider"></div>
            <div class="toolbar-hint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="16" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12.01" y2="8"/>
              </svg>
              支持按名称、地区、等级、类型、状态多条件筛选
            </div>
          </div>
          <div class="toolbar-right">
            <button class="toolbar-btn" @click="handleRefresh" title="刷新">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23 4 23 10 17 10"/>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="table-wrapper">
          <el-table
            :data="tableData"
            v-loading="loading"
            empty-text="暂无医院数据，请先添加"
            class="hospital-table"
            row-class-name="hospital-row"
            @row-click="onRowClick"
            :header-cell-style="{ background: 'var(--bg-surface-2)', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '12px', letterSpacing: '0.02em' }"
          >
            <el-table-column prop="hospitalCode" label="医院编码" width="130" fixed>
              <template #default="{ row }">
                <span class="cell-code">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:11px;height:11px;opacity:0.5">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  {{ row.hospitalCode }}
                </span>
              </template>
            </el-table-column>

            <el-table-column prop="hospitalName" label="医院名称" min-width="200" fixed>
              <template #default="{ row }">
                <div class="cell-hospital">
                  <div class="hospital-name-row">
                    <span class="hospital-name">{{ row.hospitalName }}</span>
                    <span class="hospital-badge badge-type" :style="{ background: getTypeStyle(row.hospitalType).bg, color: getTypeStyle(row.hospitalType).text }">
                      {{ row.hospitalTypeName }}
                    </span>
                  </div>
                  <div class="hospital-level-row" v-if="row.hospitalLevelName">
                    <span class="level-dot-sm"></span>
                    <span class="hospital-level">{{ row.hospitalLevelName }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column prop="fullAreaName" label="所在地区" min-width="180">
              <template #default="{ row }">
                <div class="cell-region">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span>{{ row.fullAreaName }}</span>
                </div>
              </template>
            </el-table-column>

            <el-table-column prop="contact" label="联系人" width="110">
              <template #default="{ row }">
                <div class="cell-contact">
                  <div class="contact-avatar">{{ row.contact?.charAt(0) || '-' }}</div>
                  <span>{{ row.contact }}</span>
                </div>
              </template>
            </el-table-column>

            <el-table-column prop="phone" label="联系电话" width="145">
              <template #default="{ row }">
                <span class="cell-phone">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:12px;height:12px;opacity:0.5">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.25h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.29 6.29l1.93-1.93a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  {{ row.phone }}
                </span>
              </template>
            </el-table-column>

            <el-table-column prop="email" label="电子邮箱" min-width="170">
              <template #default="{ row }">
                <span class="cell-email">{{ row.email || '-' }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="status" label="状态" width="100" align="center">
              <template #default="{ row }">
                <span class="cell-status" :class="row.status === 1 ? 'status-active' : 'status-disabled'">
                  <span class="status-dot"></span>
                  {{ row.status === 1 ? '正常' : '停用' }}
                </span>
              </template>
            </el-table-column>

            <el-table-column prop="createTime" label="创建时间" width="160">
              <template #default="{ row }">
                <span class="cell-time">{{ formatDate(row.createTime) }}</span>
              </template>
            </el-table-column>

            <el-table-column label="操作" width="160" fixed="right" align="center">
              <template #default="{ row }">
                <div class="cell-actions">
                  <button class="action-btn action-edit" @click.stop="openDialog('edit', row)" title="编辑">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button class="action-btn action-view" @click.stop="viewDetail(row)" title="查看详情">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  </button>
                  <button class="action-btn action-toggle" @click.stop="toggleStatus(row)" :title="row.status === 1 ? '停用' : '启用'">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <path v-if="row.status === 1" d="M4.93 4.93l14.14 14.14"/>
                      <path v-else d="M20 12a8 8 0 0 1-8 8 8 8 0 0 1-8-8"/>
                    </svg>
                  </button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="table-pagination" v-if="pagination.total > 0">
          <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="sizes, prev, pager, next, total"
            background
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <!-- 新增 / 编辑 弹窗 -->
    <Teleport to="body">
      <Transition name="modal-reveal">
        <div v-if="dialogVisible" class="modal-backdrop" @click.self="closeDialog">
          <div class="modal-container" :class="dialogMode === 'edit' ? 'modal-edit' : 'modal-add'">
            <!-- 顶部装饰条 -->
            <div class="modal-top-bar">
              <div class="top-bar-left">
                <div class="modal-icon-badge" :class="dialogMode === 'edit' ? 'badge-edit' : 'badge-add'">
                  <svg v-if="dialogMode === 'add'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </div>
                <div class="modal-title-group">
                  <h2 class="modal-title">{{ dialogMode === 'add' ? '新增医院' : '编辑医院信息' }}</h2>
                  <p class="modal-subtitle">{{ dialogMode === 'add' ? '填写医院基本信息，创建新的合作医院' : '修改医院相关信息，保持数据准确性' }}</p>
                </div>
              </div>
              <button class="modal-close-btn" @click="closeDialog">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <!-- 表单区域 -->
            <div class="modal-form-area">
              <el-form
                ref="formRef"
                :model="formData"
                :rules="formRules"
                label-position="top"
                class="hospital-form"
              >
                <div class="form-row-group">
                  <!-- 基本信息区 -->
                  <div class="form-section-title">
                    <div class="section-title-line"></div>
                    <span>基本信息</span>
                  </div>
                  <div class="form-cols-2">
                    <el-form-item label="医院名称" prop="hospitalName" class="form-item-full">
                      <el-input
                        v-model="formData.hospitalName"
                        placeholder="请输入医院名称"
                        maxlength="128"
                        show-word-limit
                      >
                        <template #prefix>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:14px;height:14px;opacity:0.4">
                            <path d="M3 21h18M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
                          </svg>
                        </template>
                      </el-input>
                    </el-form-item>

                    <el-form-item label="联系人" prop="contact" class="form-item-half">
                      <el-input v-model="formData.contact" placeholder="请输入联系人姓名" maxlength="32">
                        <template #prefix>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:14px;height:14px;opacity:0.4">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/>
                          </svg>
                        </template>
                      </el-input>
                    </el-form-item>

                    <el-form-item label="联系电话" prop="phone" class="form-item-half">
                      <el-input v-model="formData.phone" placeholder="请输入联系电话" maxlength="32">
                        <template #prefix>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:14px;height:14px;opacity:0.4">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.25h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.29 6.29l1.93-1.93a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                          </svg>
                        </template>
                      </el-input>
                    </el-form-item>
                  </div>

                  <!-- 分类信息区 -->
                  <div class="form-section-title">
                    <div class="section-title-line"></div>
                    <span>分类信息</span>
                  </div>
                  <div class="form-cols-2">
                    <el-form-item label="所属地区" prop="areaId" class="form-item-half">
                      <el-cascader
                        v-model="formData.areaId"
                        :options="areaOptions"
                        placeholder="选择省市区"
                        :props="{ checkStrictly: true, emitPath: false, value: 'id', label: 'name', children: 'children' }"
                        style="width: 100%"
                      />
                    </el-form-item>

                    <el-form-item label="医院等级" class="form-item-half">
                      <el-select v-model="formData.hospitalLevel" placeholder="选择医院等级" style="width: 100%">
                        <el-option
                          v-for="item in levelOptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </el-form-item>

                    <el-form-item label="医院类型" class="form-item-half">
                      <el-select v-model="formData.hospitalType" placeholder="选择医院类型" style="width: 100%">
                        <el-option
                          v-for="item in typeOptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </el-form-item>

                    <el-form-item label="电子邮箱" class="form-item-half">
                      <el-input v-model="formData.email" placeholder="请输入电子邮箱" maxlength="64">
                        <template #prefix>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:14px;height:14px;opacity:0.4">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                            <polyline points="22,6 12,13 2,6"/>
                          </svg>
                        </template>
                      </el-input>
                    </el-form-item>
                  </div>

                  <!-- 地址信息区 -->
                  <div class="form-section-title">
                    <div class="section-title-line"></div>
                    <span>地址信息</span>
                  </div>
                  <div class="form-cols-1">
                    <el-form-item label="详细地址" class="form-item-full">
                      <el-input
                        v-model="formData.address"
                        placeholder="请输入医院详细地址"
                        maxlength="256"
                        type="textarea"
                        :rows="2"
                        show-word-limit
                      >
                        <template #prefix>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:14px;height:14px;opacity:0.4">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                            <circle cx="12" cy="10" r="3"/>
                          </svg>
                        </template>
                      </el-input>
                    </el-form-item>
                  </div>

                  <!-- 附加信息区 -->
                  <div class="form-section-title">
                    <div class="section-title-line"></div>
                    <span>附加信息</span>
                  </div>
                  <div class="form-cols-1">
                    <el-form-item label="备注说明" class="form-item-full">
                      <el-input
                        v-model="formData.remark"
                        placeholder="请输入备注信息（选填）"
                        maxlength="512"
                        type="textarea"
                        :rows="3"
                        show-word-limit
                      />
                    </el-form-item>
                  </div>
                </div>
              </el-form>
            </div>

            <!-- 底部操作栏 -->
            <div class="modal-footer">
              <div class="footer-left">
                <div class="footer-hint" v-if="dialogMode === 'add'">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="16" x2="12" y2="12"/>
                    <line x1="12" y1="8" x2="12.01" y2="8"/>
                  </svg>
                  医院编码将由系统自动生成
                </div>
              </div>
              <div class="footer-actions">
                <button class="btn-cancel" @click="closeDialog">取消</button>
                <button class="btn-confirm" :class="{ loading: submitting }" @click="handleSubmit" :disabled="submitting">
                  <span v-if="!submitting">
                    <svg v-if="dialogMode === 'add'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                      <polyline points="17 21 17 13 7 13 7 21"/>
                      <polyline points="7 3 7 8 15 8"/>
                    </svg>
                    保存修改
                  </span>
                  <span v-else class="loading-inner">
                    <span class="spinner"></span>
                    保存中...
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 详情弹窗 -->
    <Teleport to="body">
      <Transition name="modal-reveal">
        <div v-if="detailVisible" class="modal-backdrop" @click.self="detailVisible = false">
          <div class="modal-container modal-detail-view">
            <div class="modal-top-bar">
              <div class="top-bar-left">
                <div class="modal-icon-badge badge-view">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </div>
                <div class="modal-title-group">
                  <h2 class="modal-title">医院详情</h2>
                  <p class="modal-subtitle">{{ currentRow?.hospitalName }}</p>
                </div>
              </div>
              <button class="modal-close-btn" @click="detailVisible = false">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div class="detail-body">
              <div class="detail-grid">
                <!-- 基本信息卡 -->
                <div class="detail-card">
                  <div class="detail-card-header">
                    <div class="detail-card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M3 21h18M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
                      </svg>
                    </div>
                    <span class="detail-card-title">基本信息</span>
                    <span class="cell-status" :class="currentRow?.status === 1 ? 'status-active' : 'status-disabled'" style="margin-left:auto">
                      <span class="status-dot"></span>
                      {{ currentRow?.status === 1 ? '正常' : '停用' }}
                    </span>
                  </div>
                  <div class="detail-card-content">
                    <div class="detail-row">
                      <span class="detail-label">医院编码</span>
                      <span class="detail-value">
                        <span class="cell-code" style="font-size:11px">
                          {{ currentRow?.hospitalCode }}
                        </span>
                      </span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">医院名称</span>
                      <span class="detail-value strong">{{ currentRow?.hospitalName }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">医院等级</span>
                      <span class="detail-value">
                        <span class="hospital-badge badge-level" v-if="currentRow?.hospitalLevelName">
                          {{ currentRow?.hospitalLevelName }}
                        </span>
                        <span v-else class="text-muted">--</span>
                      </span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">医院类型</span>
                      <span class="detail-value">
                        <span
                          v-if="currentRow?.hospitalTypeName"
                          class="hospital-badge"
                          :style="{ background: getTypeStyle(currentRow?.hospitalType).bg, color: getTypeStyle(currentRow?.hospitalType).text }"
                        >
                          {{ currentRow?.hospitalTypeName }}
                        </span>
                        <span v-else class="text-muted">--</span>
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 联系信息卡 -->
                <div class="detail-card">
                  <div class="detail-card-header">
                    <div class="detail-card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/>
                      </svg>
                    </div>
                    <span class="detail-card-title">联系信息</span>
                  </div>
                  <div class="detail-card-content">
                    <div class="detail-row">
                      <span class="detail-label">联系人</span>
                      <div class="detail-value">
                        <div class="contact-avatar" style="width:24px;height:24px;font-size:10px">{{ currentRow?.contact?.charAt(0) || '-' }}</div>
                        <span>{{ currentRow?.contact || '--' }}</span>
                      </div>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">联系电话</span>
                      <span class="detail-value mono">{{ currentRow?.phone }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">电子邮箱</span>
                      <span class="detail-value mono">{{ currentRow?.email || '--' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">所在地区</span>
                      <div class="detail-value">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:12px;height:12px;color:var(--text-muted);flex-shrink:0">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span>{{ currentRow?.fullAreaName || '--' }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 地址信息卡（全宽） -->
                <div class="detail-card detail-card-full">
                  <div class="detail-card-header">
                    <div class="detail-card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                    </div>
                    <span class="detail-card-title">详细地址</span>
                  </div>
                  <div class="detail-card-content">
                    <span class="detail-value" style="color: var(--text-secondary)">
                      {{ currentRow?.address || '暂无详细地址信息' }}
                    </span>
                  </div>
                </div>

                <!-- 备注信息卡（全宽） -->
                <div class="detail-card detail-card-full" v-if="currentRow?.remark">
                  <div class="detail-card-header">
                    <div class="detail-card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10 9 9 9 8 9"/>
                      </svg>
                    </div>
                    <span class="detail-card-title">备注说明</span>
                  </div>
                  <div class="detail-card-content">
                    <span class="detail-value" style="color: var(--text-secondary); line-height: 1.7">
                      {{ currentRow?.remark }}
                    </span>
                  </div>
                </div>

                <!-- 时间信息卡（全宽） -->
                <div class="detail-card detail-card-full">
                  <div class="detail-card-header">
                    <div class="detail-card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                    </div>
                    <span class="detail-card-title">时间记录</span>
                  </div>
                  <div class="detail-card-content">
                    <div class="detail-row">
                      <span class="detail-label">创建时间</span>
                      <span class="detail-value mono">{{ formatDate(currentRow?.createTime) }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">更新时间</span>
                      <span class="detail-value mono">{{ formatDate(currentRow?.updateTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <div class="footer-actions" style="justify-content: center; width: 100%">
                <button class="btn-cancel" @click="detailVisible = false">关闭</button>
                <button class="btn-confirm" @click.stop="() => { detailVisible = false; openDialog('edit', currentRow!) }">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  编辑信息
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, computed, onMounted, nextTick } from 'vue'

// ============================================================
// 字典数据（dict_code=3 医院等级，dict_code=4 医院类型）
// ============================================================
const levelOptions = [
  { value: 1, label: '三级甲等' },
  { value: 2, label: '三级乙等' },
  { value: 3, label: '三级丙等' },
  { value: 4, label: '二级甲等' },
  { value: 5, label: '二级乙等' },
  { value: 6, label: '二级丙等' },
  { value: 7, label: '一级甲等' },
  { value: 8, label: '一级乙等' },
  { value: 9, label: '一级丙等' },
  { value: 10, label: '未定级' },
]

const typeOptions = [
  { value: 1, label: '综合医院' },
  { value: 2, label: '专科医院' },
  { value: 3, label: '中医医院' },
  { value: 4, label: '中西医结合医院' },
  { value: 5, label: '民族医院' },
  { value: 6, label: '康复医院' },
  { value: 7, label: '口腔医院' },
  { value: 8, label: '眼科医院' },
  { value: 9, label: '妇产医院' },
  { value: 10, label: '儿童医院' },
  { value: 11, label: '美容医院' },
  { value: 12, label: '其他' },
]

// 地区数据（模拟）
const areaOptions = ref([
  {
    id: 110000,
    name: '北京市',
    children: [
      { id: 110101, name: '东城区' },
      { id: 110102, name: '西城区' },
      { id: 110105, name: '朝阳区' },
      { id: 110106, name: '丰台区' },
      { id: 110107, name: '石景山区' },
      { id: 110108, name: '海淀区' },
    ],
  },
  {
    id: 310000,
    name: '上海市',
    children: [
      { id: 310101, name: '黄浦区' },
      { id: 310104, name: '徐汇区' },
      { id: 310105, name: '长宁区' },
      { id: 310106, name: '静安区' },
      { id: 310107, name: '普陀区' },
      { id: 310109, name: '虹口区' },
      { id: 310110, name: '杨浦区' },
    ],
  },
  {
    id: 440000,
    name: '广东省',
    children: [
      {
        id: 440100,
        name: '广州市',
        children: [
          { id: 440103, name: '荔湾区' },
          { id: 440104, name: '越秀区' },
          { id: 440105, name: '海珠区' },
          { id: 440106, name: '天河区' },
          { id: 440111, name: '白云区' },
          { id: 440112, name: '黄埔区' },
          { id: 440113, name: '番禺区' },
        ],
      },
      {
        id: 440300,
        name: '深圳市',
        children: [
          { id: 440303, name: '罗湖区' },
          { id: 440304, name: '福田区' },
          { id: 440305, name: '南山区' },
          { id: 440306, name: '宝安区' },
          { id: 440307, name: '龙岗区' },
        ],
      },
    ],
  },
  {
    id: 330000,
    name: '浙江省',
    children: [
      { id: 330100, name: '杭州市', children: [
        { id: 330102, name: '上城区' },
        { id: 330105, name: '拱墅区' },
        { id: 330106, name: '西湖区' },
        { id: 330108, name: '滨江区' },
      ] },
      { id: 330200, name: '宁波市', children: [
        { id: 330203, name: '海曙区' },
        { id: 330205, name: '江北区' },
      ] },
      { id: 330300, name: '温州市' },
    ],
  },
  {
    id: 510000,
    name: '四川省',
    children: [
      { id: 510100, name: '成都市', children: [
        { id: 510104, name: '锦江区' },
        { id: 510105, name: '青羊区' },
        { id: 510106, name: '金牛区' },
        { id: 510107, name: '武侯区' },
        { id: 510108, name: '成华区' },
      ] },
      { id: 510700, name: '绵阳市' },
    ],
  },
  {
    id: 320000,
    name: '江苏省',
    children: [
      { id: 320100, name: '南京市', children: [
        { id: 320102, name: '玄武区' },
        { id: 320104, name: '秦淮区' },
        { id: 320105, name: '建邺区' },
        { id: 320106, name: '鼓楼区' },
      ] },
      { id: 320500, name: '苏州市' },
    ],
  },
  {
    id: 420000,
    name: '湖北省',
    children: [
      { id: 420100, name: '武汉市', children: [
        { id: 420102, name: '江岸区' },
        { id: 420103, name: '江汉区' },
        { id: 420104, name: '硚口区' },
        { id: 420105, name: '汉阳区' },
        { id: 420106, name: '武昌区' },
        { id: 420107, name: '青山区' },
        { id: 420111, name: '洪山区' },
      ] },
    ],
  },
  {
    id: 610000,
    name: '陕西省',
    children: [
      { id: 610100, name: '西安市', children: [
        { id: 610102, name: '新城区' },
        { id: 610103, name: '碑林区' },
        { id: 610104, name: '莲湖区' },
        { id: 610112, name: '雁塔区' },
      ] },
    ],
  },
])

// ============================================================
// 接口类型定义
// ============================================================
interface HospitalRecord {
  id: number
  hospitalName: string
  hospitalCode: string
  areaId: number
  areaName: string
  fullAreaName: string
  hospitalLevel: number | null
  hospitalLevelName: string | null
  hospitalType: number | null
  hospitalTypeName: string | null
  contact: string
  phone: string
  email: string | null
  address: string | null
  creditCode: string | null
  status: number
  statusName: string
  remark: string | null
  createTime: string
  updateTime: string
}

interface HospitalForm {
  hospitalName: string
  contact: string
  phone: string
  email: string
  areaId: number | null
  hospitalLevel: number | null
  hospitalType: number | null
  address: string
  remark: string
}

interface SearchParams {
  hospitalName: string
  areaId: number | null
  hospitalLevel: number | null
  hospitalType: number | null
  status: number | null
}

// ============================================================
// 模拟数据（对齐 API 响应结构）
// ============================================================
const mockData: HospitalRecord[] = [
  {
    id: 1,
    hospitalName: '北京协和医院',
    hospitalCode: 'HOS-001',
    areaId: 110101,
    areaName: '东城区',
    fullAreaName: '中国,北京,北京市,东城区',
    hospitalLevel: 1,
    hospitalLevelName: '三级甲等',
    hospitalType: 1,
    hospitalTypeName: '综合医院',
    contact: '张主任',
    phone: '010-65296114',
    email: 'info@pekingunion.com',
    address: '北京市东城区帅府园1号',
    creditCode: '12100000400000062A',
    status: 1,
    statusName: '正常',
    remark: '国内顶级三甲医院，重点合作客户',
    createTime: '2026-01-15T10:00:00',
    updateTime: '2026-03-20T14:30:00',
  },
  {
    id: 2,
    hospitalName: '上海第九人民医院',
    hospitalCode: 'HOS-002',
    areaId: 310101,
    areaName: '黄浦区',
    fullAreaName: '中国,上海,上海市,黄浦区',
    hospitalLevel: 1,
    hospitalLevelName: '三级甲等',
    hospitalType: 7,
    hospitalTypeName: '口腔医院',
    contact: '李医生',
    phone: '021-23271699',
    email: 'contact@sh9h.com',
    address: '上海市黄浦区制造局路639号',
    creditCode: '12310000425012345X',
    status: 1,
    statusName: '正常',
    remark: '整形修复权威医院，口腔科领先',
    createTime: '2026-02-20T09:00:00',
    updateTime: '2026-03-18T11:20:00',
  },
  {
    id: 3,
    hospitalName: '广州华美医疗美容医院',
    hospitalCode: 'HOS-003',
    areaId: 440106,
    areaName: '天河区',
    fullAreaName: '中国,广东,广州市,天河区',
    hospitalLevel: 10,
    hospitalLevelName: '未定级',
    hospitalType: 11,
    hospitalTypeName: '美容医院',
    contact: '王经理',
    phone: '020-38899999',
    email: 'service@huamei.com',
    address: '广州市天河区黄埔大道西108号',
    creditCode: '91440101MA59F1234B',
    status: 1,
    statusName: '正常',
    remark: '连锁医疗美容机构，规模较大',
    createTime: '2026-03-05T15:00:00',
    updateTime: '2026-03-21T08:45:00',
  },
  {
    id: 4,
    hospitalName: '四川大学华西医院',
    hospitalCode: 'HOS-004',
    areaId: 510107,
    areaName: '武侯区',
    fullAreaName: '中国,四川,成都市,武侯区',
    hospitalLevel: 1,
    hospitalLevelName: '三级甲等',
    hospitalType: 1,
    hospitalTypeName: '综合医院',
    contact: '刘教授',
    phone: '028-85422114',
    email: 'hx@scu.edu.cn',
    address: '成都市武侯区国学巷37号',
    creditCode: '12510000451234567K',
    status: 1,
    statusName: '正常',
    remark: '西部地区顶级医院，综合实力强',
    createTime: '2025-11-10T11:00:00',
    updateTime: '2026-03-15T16:00:00',
  },
  {
    id: 5,
    hospitalName: '深圳鹏爱医疗美容医院',
    hospitalCode: 'HOS-005',
    areaId: 440305,
    areaName: '南山区',
    fullAreaName: '中国,广东,深圳市,南山区',
    hospitalLevel: 10,
    hospitalLevelName: '未定级',
    hospitalType: 11,
    hospitalTypeName: '美容医院',
    contact: '陈院长',
    phone: '0755-26608888',
    email: 'sz@pangai.com',
    address: '深圳市南山区南山大道1122号',
    creditCode: '91440300MA5DJ1234C',
    status: 0,
    statusName: '停用',
    remark: '合作已暂停',
    createTime: '2025-06-15T10:00:00',
    updateTime: '2026-01-20T14:00:00',
  },
  {
    id: 6,
    hospitalName: '南京鼓楼医院',
    hospitalCode: 'HOS-006',
    areaId: 320106,
    areaName: '鼓楼区',
    fullAreaName: '中国,江苏,南京市,鼓楼区',
    hospitalLevel: 2,
    hospitalLevelName: '三级乙等',
    hospitalType: 1,
    hospitalTypeName: '综合医院',
    contact: '赵主任',
    phone: '025-83106666',
    email: 'njglyy@g腔l.com',
    address: '南京市鼓楼区中山路321号',
    creditCode: '13410000456098765M',
    status: 1,
    statusName: '正常',
    remark: null,
    createTime: '2026-03-10T09:30:00',
    updateTime: '2026-03-22T10:00:00',
  },
  {
    id: 7,
    hospitalName: '武汉五洲莱美整形医院',
    hospitalCode: 'HOS-007',
    areaId: 420111,
    areaName: '洪山区',
    fullAreaName: '中国,湖北,武汉市,洪山区',
    hospitalLevel: 10,
    hospitalLevelName: '未定级',
    hospitalType: 2,
    hospitalTypeName: '专科医院',
    contact: '周医生',
    phone: '027-87659999',
    email: 'wh@laimei.com',
    address: '武汉市洪山区珞喻路88号',
    creditCode: '92420000MA49A1234D',
    status: 1,
    statusName: '正常',
    remark: '连锁医疗美容机构',
    createTime: '2026-01-08T14:00:00',
    updateTime: '2026-03-19T09:30:00',
  },
  {
    id: 8,
    hospitalName: '杭州美莱医疗美容医院',
    hospitalCode: 'HOS-008',
    areaId: 330106,
    areaName: '西湖区',
    fullAreaName: '中国,浙江,杭州市,西湖区',
    hospitalLevel: 10,
    hospitalLevelName: '未定级',
    hospitalType: 11,
    hospitalTypeName: '美容医院',
    contact: '林经理',
    phone: '0571-88223333',
    email: 'hz@mylike.com',
    address: '杭州市西湖区莫干山路228号',
    creditCode: '91330100MA2B01234E',
    status: 1,
    statusName: '正常',
    remark: '洽谈中，预计下季度签约扩项',
    createTime: '2026-03-20T10:00:00',
    updateTime: '2026-03-25T15:00:00',
  },
]

// ============================================================
// 状态
// ============================================================
const statsRef = ref<HTMLElement | null>(null)
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogMode = ref<'add' | 'edit'>('add')
const currentRow = ref<HospitalRecord | null>(null)
const formRef = ref()

const tableData = ref<HospitalRecord[]>([...mockData])

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: mockData.length,
})

const searchParams = reactive<SearchParams>({
  hospitalName: '',
  areaId: null,
  hospitalLevel: null,
  hospitalType: null,
  status: null,
})

const formData = reactive<HospitalForm>({
  hospitalName: '',
  contact: '',
  phone: '',
  email: '',
  areaId: null,
  hospitalLevel: null,
  hospitalType: null,
  address: '',
  remark: '',
})

const formRules = {
  hospitalName: [{ required: true, message: '请输入医院名称', trigger: 'blur' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^[\d\-]+$/, message: '电话号码格式不正确', trigger: 'blur' },
  ],
  areaId: [{ required: true, message: '请选择所属地区', trigger: 'change' }],
}

// ============================================================
// 统计计算
// ============================================================
const stats = computed(() => {
  const now = new Date()
  const thisMonth = now.getMonth()
  const thisYear = now.getFullYear()
  return {
    total: tableData.value.length,
    active: tableData.value.filter(h => h.status === 1).length,
    inactive: tableData.value.filter(h => h.status === 0).length,
    thisMonth: tableData.value.filter(h => {
      const d = new Date(h.createTime)
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear
    }).length,
  }
})

const animatedStats = reactive({
  total: 0,
  active: 0,
  inactive: 0,
  thisMonth: 0,
})

// ============================================================
// 工具函数
// ============================================================
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '--'
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const getTypeStyle = (type: number | null | undefined) => {
  if (!type) return { bg: 'var(--bg-surface-2)', text: 'var(--text-muted)' }
  const map: Record<number, { bg: string; text: string }> = {
    1: { bg: '#eff6ff', text: '#1d4ed8' },
    2: { bg: '#faf5ff', text: '#7c3aed' },
    3: { bg: '#fefce8', text: '#a16207' },
    4: { bg: '#fff7ed', text: '#c2410c' },
    5: { bg: '#ecfdf5', text: '#047857' },
    6: { bg: '#fdf2f8', text: '#be185d' },
    7: { bg: '#f0fdfa', text: '#0f766e' },
    8: { bg: '#fefce8', text: '#b45309' },
    9: { bg: '#fdf2f8', text: '#db2777' },
    10: { bg: '#eff6ff', text: '#2563eb' },
    11: { bg: '#fce7f3', text: '#9d174d' },
    12: { bg: 'var(--bg-surface-2)', text: 'var(--text-muted)' },
  }
  return map[type] || { bg: 'var(--bg-surface-2)', text: 'var(--text-muted)' }
}

// ============================================================
// 动画
// ============================================================
const animateNumbers = () => {
  const targets = { total: stats.value.total, active: stats.value.active, inactive: stats.value.inactive, thisMonth: stats.value.thisMonth }
  const duration = 1200
  const startTime = performance.now()

  const update = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)
    animatedStats.total = Math.floor(targets.total * ease)
    animatedStats.active = Math.floor(targets.active * ease)
    animatedStats.inactive = Math.floor(targets.inactive * ease)
    animatedStats.thisMonth = Math.floor(targets.thisMonth * ease)
    if (progress < 1) requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
}

const onStatCardHover = (e: MouseEvent) => {
  const card = (e.currentTarget as HTMLElement)
  card.style.transform = 'translateY(-4px)'
}

const onStatCardLeave = (e: MouseEvent) => {
  const card = (e.currentTarget as HTMLElement)
  card.style.transform = 'translateY(0)'
}

// ============================================================
// 搜索和筛选
// ============================================================
const handleSearch = () => {
  pagination.pageNum = 1
  // TODO: 调用后端 API
  // GET /api/basic/hospital/list
  // params: { pageNum, pageSize, hospitalName, areaId, hospitalLevel, hospitalType, status }
  console.log('搜索条件:', { ...searchParams })
}

const resetSearch = () => {
  searchParams.hospitalName = ''
  searchParams.areaId = null
  searchParams.hospitalLevel = null
  searchParams.hospitalType = null
  searchParams.status = null
  pagination.pageNum = 1
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => { loading.value = false }, 600)
  animateNumbers()
}

// ============================================================
// 分页
// ============================================================
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.pageNum = 1
  handleSearch()
}

const handlePageChange = (val: number) => {
  pagination.pageNum = val
  handleSearch()
}

// ============================================================
// 表格交互
// ============================================================
const onRowClick = (row: HospitalRecord) => {
  // 可以在这里触发一些行点击效果
}

const toggleStatus = (row: HospitalRecord) => {
  const newStatus = row.status === 1 ? 0 : 1
  // TODO: 调用后端 API
  // PUT /api/basic/hospital/{id}/status?status={newStatus}
  const idx = tableData.value.findIndex(h => h.id === row.id)
  if (idx !== -1) {
    tableData.value[idx] = { ...tableData.value[idx], status: newStatus, statusName: newStatus === 1 ? '正常' : '停用' }
  }
  animateNumbers()
}

// ============================================================
// 弹窗操作
// ============================================================
const openDialog = (mode: 'add' | 'edit', row?: HospitalRecord) => {
  dialogMode.value = mode
  if (mode === 'add') {
    Object.assign(formData, {
      hospitalName: '',
      contact: '',
      phone: '',
      email: '',
      areaId: null,
      hospitalLevel: null,
      hospitalType: null,
      address: '',
      remark: '',
    })
  } else if (row) {
    Object.assign(formData, {
      hospitalName: row.hospitalName,
      contact: row.contact,
      phone: row.phone,
      email: row.email || '',
      areaId: row.areaId,
      hospitalLevel: row.hospitalLevel,
      hospitalType: row.hospitalType,
      address: row.address || '',
      remark: row.remark || '',
    })
  }
  dialogVisible.value = true
}

const closeDialog = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
    submitting.value = true
    // TODO: 调用后端 API
    if (dialogMode.value === 'add') {
      // POST /api/basic/hospital
      console.log('创建医院:', formData)
    } else {
      // PUT /api/basic/hospital/{id}
      console.log('更新医院:', currentRow.value?.id, formData)
    }
    setTimeout(() => {
      submitting.value = false
      closeDialog()
    }, 1000)
  } catch {
    // 校验失败
  }
}

const viewDetail = (row: HospitalRecord) => {
  currentRow.value = row
  detailVisible.value = true
}

const exportData = () => {
  // TODO: 导出功能
  console.log('导出数据')
}

// ============================================================
// 生命周期
// ============================================================
onMounted(() => {
  nextTick(() => {
    setTimeout(animateNumbers, 300)
  })
})
</script>

<style lang="scss" scoped>
/* ============================================================
   DESIGN TOKENS
   ============================================================ */
.hospital-page {
  --indigo-50:  #eef2ff;
  --indigo-100: #e0e7ff;
  --indigo-200: #c7d2fe;
  --indigo-300: #a5b4fc;
  --indigo-400: #818cf8;
  --indigo-500: #6366f1;
  --indigo-600: #4f46e5;
  --indigo-700: #4338ca;

  --cyan-400: #22d3ee;
  --cyan-500: #06b6d4;

  --emerald-400: #34d399;
  --emerald-500: #10b981;

  --amber-400: #fbbf24;
  --amber-500: #f59e0b;

  --red-400: #f87171;
  --red-500: #ef4444;

  --bg-base: #f0f2f7;
  --bg-surface: #ffffff;
  --bg-surface-2: #f8fafc;
  --bg-muted: #f1f5f9;

  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;

  --border-light: #e2e8f0;
  --border-medium: #cbd5e1;

  --shadow-xs: 0 1px 2px rgb(15 23 42 / 0.04);
  --shadow-sm: 0 2px 8px rgb(15 23 42 / 0.06), 0 1px 3px rgb(15 23 42 / 0.04);
  --shadow-md: 0 8px 24px rgb(15 23 42 / 0.08), 0 2px 8px rgb(15 23 42 / 0.04);
  --shadow-lg: 0 16px 40px rgb(15 23 42 / 0.1), 0 4px 12px rgb(15 23 42 / 0.06);
  --shadow-xl: 0 24px 60px rgb(15 23 42 / 0.12), 0 8px 20px rgb(15 23 42 / 0.08);

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  --font-display: 'Plus Jakarta Sans', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;

  padding: 32px 36px 48px;
  min-height: 100vh;
  box-sizing: border-box;
  background: var(--bg-base);
  font-family: var(--font-display);
  color: var(--text-primary);
}

/* ============================================================
   PAGE HEADER
   ============================================================ */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  animation: slideDown 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon-wrap {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, var(--indigo-600), var(--indigo-400));
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px -4px rgb(79 70 229 / 0.35);
  flex-shrink: 0;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(255, 255, 255, 0.3);
  }

  svg {
    width: 26px;
    height: 26px;
    color: #fff;
    position: relative;
    z-index: 1;
  }
}

.header-text {
  .header-title {
    font-size: 22px;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0 0 3px;
    letter-spacing: -0.3px;
    line-height: 1.2;
  }

  .header-subtitle {
    font-size: 12px;
    color: var(--text-muted);
    margin: 0;
    font-weight: 500;
    letter-spacing: 0.02em;
  }
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.btn-export {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: var(--bg-surface);
  color: var(--text-secondary);
  border: 1.5px solid var(--border-light);
  border-radius: var(--radius-md);
  padding: 10px 18px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: var(--shadow-xs);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

  svg {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    opacity: 0.7;
  }

  &:hover {
    border-color: var(--indigo-300);
    color: var(--indigo-600);
    box-shadow: var(--shadow-sm), 0 0 0 3px rgb(79 70 229 / 0.06);
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
}

.btn-add {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: linear-gradient(135deg, var(--indigo-600), var(--indigo-500));
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  padding: 10px 20px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 14px -2px rgb(79 70 229 / 0.35);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
    opacity: 0;
    transition: opacity 0.2s;
  }

  svg {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    position: relative;
    z-index: 1;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 22px -4px rgb(79 70 229 / 0.4);

    &::before { opacity: 1; }
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px -2px rgb(79 70 229 / 0.3);
  }
}

/* ============================================================
   STATS GRID
   ============================================================ */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  padding: 20px 22px;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  cursor: default;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;

  &:nth-child(1) { animation-delay: 0.05s; }
  &:nth-child(2) { animation-delay: 0.1s; }
  &:nth-child(3) { animation-delay: 0.15s; }
  &:nth-child(4) { animation-delay: 0.2s; }

  &:hover {
    box-shadow: var(--shadow-md);
    border-color: var(--border-medium);
  }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

.stat-card-glow {
  position: absolute;
  top: 0;
  right: 0;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  filter: blur(40px);
  opacity: 0.12;
  pointer-events: none;
  transition: opacity 0.3s;

  [data-theme="indigo"] &  { background: var(--indigo-500); }
  [data-theme="emerald"] & { background: var(--emerald-500); }
  [data-theme="amber"] &   { background: var(--amber-500); }
  [data-theme="cyan"] &    { background: var(--cyan-500); }
}

.stat-card:hover .stat-card-glow {
  opacity: 0.2;
}

.stat-corner-dot {
  position: absolute;
  bottom: 12px;
  right: 14px;
  width: 6px;
  height: 6px;
  border-radius: 50%;

  [data-theme="indigo"] &  { background: var(--indigo-300); }
  [data-theme="emerald"] & { background: var(--emerald-400); }
  [data-theme="amber"] &   { background: var(--amber-400); }
  [data-theme="cyan"] &    { background: var(--cyan-400); }
}

.stat-card-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.stat-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.3s;

  svg {
    width: 22px;
    height: 22px;
  }

  [data-theme="indigo"] &  { background: var(--indigo-50);  svg { color: var(--indigo-600); } }
  [data-theme="emerald"] & { background: #ecfdf5;         svg { color: var(--emerald-500); } }
  [data-theme="amber"] &   { background: #fffbeb;           svg { color: var(--amber-500); } }
  [data-theme="cyan"] &    { background: #ecfeff;           svg { color: var(--cyan-500); } }
}

.stat-card:hover .stat-icon-wrap {
  transform: scale(1.05);
}

.stat-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding-bottom: 20px;
}

.stat-number {
  font-size: 30px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.1;
  letter-spacing: -0.5px;
  font-variant-numeric: tabular-nums;
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 600;
  white-space: nowrap;
}

.stat-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--bg-muted);
  overflow: hidden;
}

.stat-bar-fill {
  height: 100%;
  background: var(--indigo-500);
  border-radius: 0 2px 2px 0;
  transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1);

  [data-theme="indigo"] &  { background: linear-gradient(90deg, var(--indigo-400), var(--indigo-600)); }
  [data-theme="emerald"] & { background: linear-gradient(90deg, var(--emerald-400), var(--emerald-500)); }
  [data-theme="amber"] &   { background: linear-gradient(90deg, var(--amber-400), var(--amber-500)); }
  [data-theme="cyan"] &    { background: linear-gradient(90deg, var(--cyan-400), var(--cyan-500)); }

  &.cyan-bar {
    width: 40%;
    animation: barFillAnim 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both;
  }
}

@keyframes barFillAnim {
  from { width: 0; }
  to   { width: 40%; }
}

/* ============================================================
   SEARCH SECTION
   ============================================================ */
.search-section {
  margin-bottom: 20px;
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.25s backwards;
}

.search-card {
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  padding: 20px 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.search-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr auto;
  gap: 16px;
  align-items: flex-end;
}

.search-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.03em;
  text-transform: uppercase;

  svg {
    width: 12px;
    height: 12px;
    opacity: 0.6;
  }
}

.search-input {
  width: 100%;

  :deep(.el-input__wrapper) {
    border-radius: var(--radius-sm);
    box-shadow: 0 0 0 1px var(--border-light) !important;
    transition: box-shadow 0.2s ease, border-color 0.2s ease;
    font-size: 13px;

    &:hover {
      box-shadow: 0 0 0 1px var(--border-medium) !important;
    }

    &.is-focus {
      box-shadow: 0 0 0 2px var(--indigo-50), 0 0 0 3px var(--indigo-400) !important;
    }
  }

  :deep(.el-input__inner) {
    font-size: 13px;
    color: var(--text-primary);
  }

  :deep(.el-input__prefix) {
    color: var(--text-muted);
    margin-right: 4px;
  }

  :deep(.el-cascader__search-input) {
    font-size: 13px;
  }
}

.search-actions {
  display: flex;
  gap: 8px;
  align-items: flex-end;
  padding-bottom: 1px;
}

.btn-reset {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--bg-surface);
  color: var(--text-secondary);
  border: 1.5px solid var(--border-light);
  border-radius: var(--radius-sm);
  padding: 9px 16px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;

  svg {
    width: 13px;
    height: 13px;
    opacity: 0.6;
  }

  &:hover {
    background: var(--bg-muted);
    border-color: var(--border-medium);
    color: var(--text-primary);
  }
}

.btn-search {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, var(--indigo-600), var(--indigo-500));
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 12px -2px rgb(79 70 229 / 0.3);
  transition: all 0.25s ease;

  svg {
    width: 13px;
    height: 13px;
  }

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px -2px rgb(79 70 229 / 0.4);
  }

  &:active {
    transform: translateY(0);
  }
}

/* ============================================================
   TABLE SECTION
   ============================================================ */
.table-section {
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.35s backwards;
}

.table-card {
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  overflow: hidden;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-light);
  background: var(--bg-surface);
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toolbar-count {
  display: flex;
  align-items: baseline;
  gap: 5px;

  .count-number {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  .count-text {
    font-size: 12px;
    color: var(--text-muted);
    font-weight: 500;
  }
}

.toolbar-divider {
  width: 1px;
  height: 16px;
  background: var(--border-light);
}

.toolbar-hint {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 500;

  svg {
    width: 13px;
    height: 13px;
    opacity: 0.5;
    flex-shrink: 0;
  }
}

.toolbar-right {
  display: flex;
  gap: 8px;
}

.toolbar-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  border: 1.5px solid var(--border-light);
  background: var(--bg-surface);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.2s ease;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    background: var(--bg-muted);
    border-color: var(--border-medium);
    color: var(--indigo-600);
    transform: rotate(30deg);
  }
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;

  &::-webkit-scrollbar { height: 6px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: var(--border-medium); border-radius: 3px; }
}

.hospital-table {
  min-width: 1200px;

  :deep(.el-table__inner-wrapper::before) { display: none; }

  :deep(.el-table__row) {
    cursor: pointer;
    transition: background 0.15s ease;

    &:hover > td {
      background: rgb(79 70 229 / 0.03) !important;
    }

    > td {
      padding: 14px 12px !important;
      border-bottom: 1px solid var(--border-light) !important;
      vertical-align: middle;
    }
  }

  :deep(.el-table__empty-text) {
    padding: 60px 0;
    color: var(--text-muted);
    font-size: 14px;
  }
}

/* Cell styles */
.cell-code {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-muted);
  padding: 3px 8px;
  border-radius: 5px;
  border: 1px solid var(--border-light);
  white-space: nowrap;
}

.cell-hospital {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hospital-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.hospital-name {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 13px;
  line-height: 1.3;
}

.hospital-badge {
  display: inline-flex;
  align-items: center;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  white-space: nowrap;
  letter-spacing: 0.02em;
}

.hospital-level-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.level-dot-sm {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--indigo-400);
  flex-shrink: 0;
}

.hospital-level {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

.cell-region {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--text-secondary);
  font-size: 12px;

  svg {
    width: 12px;
    height: 12px;
    color: var(--indigo-400);
    flex-shrink: 0;
  }
}

.cell-contact {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--text-primary);
  font-weight: 500;
}

.contact-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--indigo-400), var(--indigo-600));
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 6px -1px rgb(79 70 229 / 0.3);
}

.cell-phone {
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.cell-email {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
}

.cell-time {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.cell-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;

  .status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &.status-active {
    background: #ecfdf5;
    color: #047857;
    .status-dot {
      background: var(--emerald-500);
      animation: statusPulse 2s ease infinite;
    }
  }

  &.status-disabled {
    background: var(--bg-muted);
    color: var(--text-muted);
    .status-dot { background: var(--text-muted); }
  }
}

@keyframes statusPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: 0.5; transform: scale(1.2); }
}

.cell-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.action-btn {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }

  &.action-edit {
    background: var(--indigo-50);
    color: var(--indigo-600);
    &:hover { background: var(--indigo-600); color: #fff; transform: scale(1.1); }
  }

  &.action-view {
    background: #faf5ff;
    color: #7c3aed;
    &:hover { background: #7c3aed; color: #fff; transform: scale(1.1); }
  }

  &.action-toggle {
    background: var(--bg-muted);
    color: var(--text-muted);
    &:hover { background: var(--amber-500); color: #fff; transform: scale(1.1); }
  }
}

.table-pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
  border-top: 1px solid var(--border-light);

  :deep(.el-pagination) {
    --el-pagination-button-bg-color: var(--bg-surface);
    --el-pagination-hover-color: var(--indigo-600);
  }
}

/* ============================================================
   MODAL
   ============================================================ */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(15 23 42 / 0.4);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 24px;
}

.modal-container {
  background: var(--bg-surface);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 680px;
  box-shadow: var(--shadow-xl), 0 0 0 1px var(--border-light);
  overflow: hidden;
  position: relative;

  &.modal-detail-view {
    max-width: 780px;
  }
}

.modal-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-light);
  background: var(--bg-surface-2);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 24px;
    right: 24px;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--indigo-200), transparent);
  }
}

.top-bar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-icon-badge {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }

  &.badge-add {
    background: linear-gradient(135deg, var(--indigo-500), var(--indigo-600));
    box-shadow: 0 4px 12px rgb(79 70 229 / 0.3);
    svg { color: #fff; }
  }

  &.badge-edit {
    background: var(--indigo-50);
    border: 1px solid var(--indigo-100);
    svg { color: var(--indigo-600); }
  }

  &.badge-view {
    background: #faf5ff;
    border: 1px solid #ede9fe;
    svg { color: #7c3aed; }
  }
}

.modal-title-group {
  .modal-title {
    font-size: 17px;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0 0 2px;
    line-height: 1.2;
  }

  .modal-subtitle {
    font-size: 12px;
    color: var(--text-muted);
    margin: 0;
    font-weight: 400;
  }
}

.modal-close-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--bg-surface);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  box-shadow: var(--shadow-xs);
  transition: all 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: #fee2e2;
    color: var(--red-500);
  }
}

.modal-form-area {
  padding: 24px;
  max-height: calc(100vh - 320px);
  overflow-y: auto;

  &::-webkit-scrollbar { width: 5px; }
  &::-webkit-scrollbar-thumb { background: var(--border-medium); border-radius: 3px; }
}

.form-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 14px;
  margin-top: 20px;

  &:first-child { margin-top: 0; }
}

.section-title-line {
  flex: 1;
  height: 1px;
  background: var(--border-light);
  max-width: 40px;
}

.form-cols-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 16px;
}

.form-cols-1 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0;
}

.form-item-full { grid-column: 1 / -1; }
.form-item-half { grid-column: span 1; }

.hospital-form {
  :deep(.el-form-item__label) {
    font-weight: 600;
    color: var(--text-secondary);
    font-size: 12px;
    padding-bottom: 6px !important;
    letter-spacing: 0.02em;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper),
  :deep(.el-textarea__inner) {
    border-radius: var(--radius-sm) !important;
    box-shadow: 0 0 0 1px var(--border-light) !important;
    font-size: 13px;
    transition: box-shadow 0.2s ease !important;

    &:hover {
      box-shadow: 0 0 0 1px var(--border-medium) !important;
    }

    &.is-focus {
      box-shadow: 0 0 0 2px var(--indigo-50), 0 0 0 3px var(--indigo-400) !important;
    }
  }

  :deep(.el-input__prefix) {
    color: var(--text-muted);
    margin-right: 4px;
  }
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid var(--border-light);
  background: var(--bg-surface-2);
}

.footer-left { flex: 1; }

.footer-hint {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: var(--text-muted);

  svg {
    width: 13px;
    height: 13px;
    opacity: 0.5;
    flex-shrink: 0;
  }
}

.footer-actions {
  display: flex;
  gap: 10px;
}

.btn-cancel {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--bg-surface);
  color: var(--text-secondary);
  border: 1.5px solid var(--border-light);
  border-radius: var(--radius-sm);
  padding: 10px 22px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-muted);
    border-color: var(--border-medium);
    color: var(--text-primary);
  }
}

.btn-confirm {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, var(--indigo-600), var(--indigo-500));
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 10px 22px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 12px -2px rgb(79 70 229 / 0.3);
  transition: all 0.25s ease;

  svg {
    width: 14px;
    height: 14px;
  }

  span { display: flex; align-items: center; gap: 6px; }

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px -2px rgb(79 70 229 / 0.4);
  }

  &:active { transform: translateY(0); }

  &.loading { opacity: 0.85; pointer-events: none; }

  &:disabled { opacity: 0.7; cursor: not-allowed; }
}

.loading-inner {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;

  @keyframes spin { to { transform: rotate(360deg); } }
}

/* ============================================================
   DETAIL VIEW
   ============================================================ */
.detail-body {
  padding: 20px 24px;
  max-height: calc(100vh - 320px);
  overflow-y: auto;

  &::-webkit-scrollbar { width: 5px; }
  &::-webkit-scrollbar-thumb { background: var(--border-medium); border-radius: 3px; }
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-card {
  background: var(--bg-surface-2);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden;

  &.detail-card-full {
    grid-column: 1 / -1;
  }
}

.detail-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-light);
  background: var(--bg-muted);
}

.detail-card-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--indigo-50);
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 14px;
    height: 14px;
    color: var(--indigo-600);
  }
}

.detail-card-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.detail-card-content {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.detail-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
  min-width: 56px;
  padding-top: 2px;
}

.detail-value {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;

  &.strong { font-weight: 700; }
  &.mono { font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace; font-size: 12px; color: var(--text-secondary); }
}

.text-muted {
  color: var(--text-muted);
  font-size: 12px;
}

/* ============================================================
   MODAL ANIMATION
   ============================================================ */
.modal-reveal-enter-active {
  transition: opacity 0.25s ease;

  .modal-container {
    transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease;
  }
}

.modal-reveal-leave-active {
  transition: opacity 0.2s ease;

  .modal-container {
    transition: transform 0.2s ease, opacity 0.2s ease;
  }
}

.modal-reveal-enter-from,
.modal-reveal-leave-to {
  opacity: 0;

  .modal-container {
    transform: scale(0.96) translateY(16px);
    opacity: 0;
  }
}

/* ============================================================
   RESPONSIVE
   ============================================================ */
@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 1200px) {
  .search-grid {
    grid-template-columns: 1fr 1fr 1fr auto;
  }

  .search-field:nth-child(4),
  .search-field:nth-child(5) {
    grid-column: span 1;
  }
}

@media (max-width: 1024px) {
  .hospital-page {
    padding: 20px 20px 40px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .search-grid {
    grid-template-columns: 1fr;
  }

  .form-cols-2 {
    grid-template-columns: 1fr;
  }

  .form-item-half {
    grid-column: 1;
  }
}
</style>
