<template>
  <dialog-modal v-model="visible" title="上传设计文件" :subtitle="subtitle" :width="width" :show-footer="true"
    @modal-close="handleClose">
    <!-- 主内容区 -->
    <div class="dfud-body">
      <!-- 左侧信息面板 -->
      <div class="dfud-info-panel">
        <div class="dfud-info-panel__section">
          <div class="dfud-info-panel__eyebrow">Order Detail</div>
          <div class="dfud-info-panel__title">订单信息</div>
          <div class="dfud-info-panel__sub">支持打印文件、可视化模型、设计报告三类文件上传</div>
        </div>
        <div class="dfud-info-panel__bar">
          <div class="dfud-order-field">
            <span class="dfud-order-field__label">数据包</span>
            <div class="dfud-order-tags">
              <span class="dfud-order-tag dfud-order-tag--amber" v-if="printPackageFiles.length > 0">
                {{ printPackageFiles.length }} 个文件包
              </span>
              <span class="dfud-order-tag dfud-order-tag--gray" v-else>暂无数据包</span>
            </div>
          </div>
          <div class="dfud-order-field">
            <span class="dfud-order-field__label">文件状态</span>
            <div class="dfud-order-tags">
              <span class="dfud-order-tag dfud-order-tag--teal" v-if="allFilesUploaded && totalFileCount > 0">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
                  style="margin-right:2px">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                全部上传成功
              </span>
              <span class="dfud-order-tag dfud-order-tag--amber" v-else-if="totalFileCount > 0">
                上传中
              </span>
              <span class="dfud-order-tag dfud-order-tag--gray" v-else>
                等待上传
              </span>
            </div>
          </div>
        </div>

        <!-- 统计面板 -->
        <div class="dfud-stats-panel">
          <div class="dfud-stats-panel__header">
            <span class="dfud-stats-panel__title">上传进度</span>
            <span class="dfud-stats-panel__total"
              :class="{ 'dfud-stats-panel__total--done': allFilesUploaded && totalFileCount > 0 }">
              {{ totalFileCount }} 个文件
            </span>
          </div>

          <div class="dfud-stats-grid">
            <!-- 打印数据包 -->
            <div class="dfud-stat-card"
              :class="{ 'dfud-stat-card--active': printPackageFiles.length > 0, 'dfud-stat-card--done': printPackageFiles.length > 0 && printPackageFiles.every(f => f.status === 'success' || f.response?.code === 200) }">
              <div class="dfud-stat-card__top">
                <div class="dfud-stat-card__icon dfud-stat-card__icon--pkg">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path
                      d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  </svg>
                </div>
                <span class="dfud-stat-card__count">{{ printPackageFiles.length }}</span>
              </div>
              <span class="dfud-stat-card__name">打印数据包</span>
              <div class="dfud-stat-card__bar">
                <div class="dfud-stat-card__bar-fill dfud-stat-card__bar-fill--pkg"
                  :style="{ width: printPackageFiles.length > 0 ? '100%' : '0%' }"></div>
              </div>
            </div>

            <!-- 可视化模型 -->
            <div class="dfud-stat-card"
              :class="{ 'dfud-stat-card--active': modelFiles.length > 0, 'dfud-stat-card--done': modelFiles.length > 0 && modelFiles.every(f => f.status === 'success' || f.response?.code === 200) }">
              <div class="dfud-stat-card__top">
                <div class="dfud-stat-card__icon dfud-stat-card__icon--model">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <span class="dfud-stat-card__count">{{ modelFiles.length }}</span>
              </div>
              <span class="dfud-stat-card__name">可视化模型</span>
              <div class="dfud-stat-card__bar">
                <div class="dfud-stat-card__bar-fill dfud-stat-card__bar-fill--model"
                  :style="{ width: modelFiles.length > 0 ? '100%' : '0%' }"></div>
              </div>
            </div>

            <!-- 设计报告 -->
            <div class="dfud-stat-card"
              :class="{ 'dfud-stat-card--active': designReportFiles.length > 0, 'dfud-stat-card--done': designReportFiles.length > 0 && designReportFiles.every(f => f.status === 'success' || f.response?.code === 200) }">
              <div class="dfud-stat-card__top">
                <div class="dfud-stat-card__icon dfud-stat-card__icon--report">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <span class="dfud-stat-card__count">{{ designReportFiles.length }}</span>
              </div>
              <span class="dfud-stat-card__name">设计报告</span>
              <div class="dfud-stat-card__bar">
                <div class="dfud-stat-card__bar-fill dfud-stat-card__bar-fill--report"
                  :style="{ width: designReportFiles.length > 0 ? '100%' : '0%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧上传面板 -->
      <div class="dfud-upload-panel">
        <!-- 数据包区域 -->
        <div class="dfud-upload-section">
          <div class="dfud-upload-section__header">
            <div class="dfud-upload-section__title">
              <span class="dfud-upload-section__num">01</span>
              <span class="dfud-upload-section__name">打印文件（数据包）</span>
            </div>
            <div class="dfud-upload-section__meta">
              <span class="dfud-upload-section__badge dfud-upload-section__badge--required">必填</span>
              <span class="dfud-upload-section__badge dfud-upload-section__badge--count">{{ printPackageFiles.length
              }}</span>
              <el-button link type="primary" size="small" @click="handleClearFiles('printPackage')"
                v-if="printPackageFiles.length > 0" class="dfud-clear-btn">清空</el-button>
            </div>
          </div>

          <div class="dfud-upload-section__content">
            <el-upload ref="printPackageUploadRef" :headers="uploadHeaders" :file-list="printPackageFiles"
              :multiple="true" :limit="maxFiles" accept=".zip,.tar,.rar,.7z" :auto-upload="false"
              :http-request="(options: any) => uploadWithBizType(options, 'printPackage', '20.1', orderId)"
              :on-change="(file: FileItem, files: FileItem[]) => handleFileChange(file, files, 'printPackage')"
              :on-remove="(file: FileItem, files: FileItem[]) => handlePrintPackageRemove(file, files)"
              :on-exceed="handleExceed" :show-file-list="false" drag class="dfud-upload-dragger-wrap">
              <div class="dfud-drop-zone">
                <div class="dfud-drop-zone__icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <div class="dfud-drop-zone__text">
                  <span class="dfud-drop-zone__main">点击或拖拽上传打印文件包</span>
                  <span class="dfud-drop-zone__sub">每个数据包单独上传</span>
                </div>
                <div class="dfud-drop-zone__formats">
                  <span class="dfud-drop-zone__format">ZIP</span>
                  <span class="dfud-drop-zone__format">TAR</span>
                  <span class="dfud-drop-zone__format">RAR</span>
                  <span class="dfud-drop-zone__format">7Z</span>
                </div>
              </div>
            </el-upload>
            <div class="dfud-file-list" v-if="printPackageFiles.length > 0">
              <div v-for="file in printPackageFiles" :key="file.uid || file.fileId"
                class="dfud-file-card dfud-file-card--pkg"
                :class="{ 'dfud-file-card--uploading': file.status === 'uploading' }">
                <div class="dfud-file-card__overlay" v-if="file.status === 'uploading'">
                  <div class="dfud-card-overlay__content">
                    <div class="dfud-card-overlay__bar-wrap">
                      <div class="dfud-card-overlay__bar-track">
                        <div class="dfud-card-overlay__bar-fill" :style="{ width: (file.uploadProgress ?? 0) + '%' }"></div>
                      </div>
                    </div>
                    <span class="dfud-card-overlay__pct">{{ file.uploadProgress ?? 0 }}%</span>
                  </div>
                </div>
                <div class="dfud-file-card__icon-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path
                      d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <div class="dfud-file-card__info">
                  <span class="dfud-file-card__name">{{ file.name || file.fileName }}</span>
                  <div class="dfud-file-card__meta">
                    <span class="dfud-file-card__size" v-if="file.size !== undefined">{{ formatFileSize(file.size)
                    }}</span>
                    <span class="dfud-file-card__size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
                    <span class="dfud-file-card__pkg-tag" v-if="file.packageNo">{{ file.packageNo }}</span>
                  </div>
                  <div class="dfud-file-card__progress" v-if="file.status === 'uploading'">
                    <div class="dfud-file-card__progress-bar">
                      <div class="dfud-file-card__progress-fill" style="width: 60%;"></div>
                    </div>
                  </div>
                </div>
                <div class="dfud-file-card__status" v-if="file.status === 'uploading'">
                  <div class="dfud-spinner"></div>
                </div>
                <div class="dfud-file-card__status dfud-file-card__status--done"
                  v-else-if="file.status === 'success' || file.response?.code === 200">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div class="dfud-file-card__status dfud-file-card__status--fail"
                  v-else-if="file.status === 'fail' || (file.response?.code && file.response.code !== 200)">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                </div>
                <a v-if="file.isExisting && file.url" :href="file.url" target="_blank" download
                  class="dfud-file-card__action dfud-file-card__action--download" title="下载">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>
                <button v-if="file.isExisting" class="dfud-file-card__action" title="删除"
                  :disabled="file.deleting" @click="handleRemoveFile('printPackage', file)">
                  <svg v-if="file.deleting" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="is-loading">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                </button>
                <button v-else class="dfud-file-card__action" @click="handleRemoveFile('printPackage', file)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 可视化模型区域 -->
        <div class="dfud-upload-section">
          <div class="dfud-upload-section__header">
            <div class="dfud-upload-section__title">
              <span class="dfud-upload-section__num">02</span>
              <span class="dfud-upload-section__name">可视化模型</span>
            </div>
            <div class="dfud-upload-section__meta">
              <span class="dfud-upload-section__badge dfud-upload-section__badge--required">必填</span>
              <span class="dfud-upload-section__badge dfud-upload-section__badge--count">{{ modelFiles.length
              }}</span>
              <el-button link type="primary" size="small" @click="handleClearFiles('model')"
                v-if="modelFiles.length > 0" class="dfud-clear-btn">清空</el-button>
            </div>
          </div>

          <div class="dfud-upload-section__content">
            <el-upload ref="modelUploadRef" :headers="uploadHeaders" :file-list="modelFiles" :multiple="true"
              :limit="maxFiles" accept=".3dpdf,.ply,.stl,.obj,.pdf" :auto-upload="false"
              :http-request="(options: any) => uploadWithBizType(options, 'model', '10.6', orderId)"
              :on-change="(file: FileItem, files: FileItem[]) => handleFileChange(file, files, 'model')"
              :on-remove="(file: FileItem, files: FileItem[]) => handleModelRemove(file, files)"
              :on-exceed="handleExceed" :show-file-list="false" drag class="dfud-upload-dragger-wrap">
              <div class="dfud-drop-zone">
                <div class="dfud-drop-zone__icon dfud-drop-zone__icon--teal">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <div class="dfud-drop-zone__text">
                  <span class="dfud-drop-zone__main">点击或拖拽上传可视化模型</span>
                  <span class="dfud-drop-zone__sub">用于医患沟通展示</span>
                </div>
                <div class="dfud-drop-zone__formats">
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--teal">3DPDF</span>
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--teal">PLY</span>
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--teal">STL</span>
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--teal">OBJ</span>
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--teal">PDF</span>
                </div>
              </div>
            </el-upload>

            <div class="dfud-file-list" v-if="modelFiles.length > 0">
              <div v-for="file in modelFiles" :key="file.uid || file.fileId"
                class="dfud-file-card dfud-file-card--model"
                :class="{ 'dfud-file-card--uploading': file.status === 'uploading' }">
                <div class="dfud-file-card__overlay" v-if="file.status === 'uploading'">
                  <div class="dfud-card-overlay__content">
                    <div class="dfud-card-overlay__bar-wrap">
                      <div class="dfud-card-overlay__bar-track">
                        <div class="dfud-card-overlay__bar-fill" :style="{ width: (file.uploadProgress ?? 0) + '%' }"></div>
                      </div>
                    </div>
                    <span class="dfud-card-overlay__pct">{{ file.uploadProgress ?? 0 }}%</span>
                  </div>
                </div>
                <div class="dfud-file-card__icon-wrap dfud-file-card__icon-wrap--teal">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path
                      d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <div class="dfud-file-card__info">
                  <span class="dfud-file-card__name">{{ file.name || file.fileName }}</span>
                  <div class="dfud-file-card__meta">
                    <span class="dfud-file-card__size" v-if="file.size !== undefined">{{ formatFileSize(file.size)
                    }}</span>
                    <span class="dfud-file-card__size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
                  </div>
                  <div class="dfud-file-card__progress" v-if="file.status === 'uploading'">
                    <div class="dfud-file-card__progress-bar">
                      <div class="dfud-file-card__progress-fill" style="width: 60%;"></div>
                    </div>
                  </div>
                </div>
                <div class="dfud-file-card__status" v-if="file.status === 'uploading'">
                  <div class="dfud-spinner"></div>
                </div>
                <div class="dfud-file-card__status dfud-file-card__status--done"
                  v-else-if="file.status === 'success' || file.response?.code === 200">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div class="dfud-file-card__status dfud-file-card__status--fail"
                  v-else-if="file.status === 'fail' || (file.response?.code && file.response.code !== 200)">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                </div>
                <a v-if="file.isExisting && file.url" :href="file.url" target="_blank" download
                  class="dfud-file-card__action dfud-file-card__action--download" title="下载">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>
                <button v-if="file.isExisting" class="dfud-file-card__action" title="删除"
                  :disabled="file.deleting" @click="handleRemoveFile('model', file)">
                  <svg v-if="file.deleting" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="is-loading">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                </button>
                <button v-else class="dfud-file-card__action" @click="handleRemoveFile('model', file)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 设计报告区域 -->
        <div class="dfud-upload-section">
          <div class="dfud-upload-section__header">
            <div class="dfud-upload-section__title">
              <span class="dfud-upload-section__num">03</span>
              <span class="dfud-upload-section__name">设计报告</span>
            </div>
            <div class="dfud-upload-section__meta">
              <span class="dfud-upload-section__badge dfud-upload-section__badge--required">必填</span>
              <span class="dfud-upload-section__badge dfud-upload-section__badge--count">{{ designReportFiles.length
              }}</span>
              <el-button link type="primary" size="small" @click="handleClearFiles('designReport')"
                v-if="designReportFiles.length > 0" class="dfud-clear-btn">清空</el-button>
            </div>
          </div>

          <div class="dfud-upload-section__content">
            <el-upload ref="designReportUploadRef" :headers="uploadHeaders" :file-list="designReportFiles"
              :multiple="true" :limit="maxFiles" accept=".pdf,.doc,.docx" :auto-upload="false"
              :http-request="(options: any) => uploadWithBizType(options, 'designReport', '10.5', orderId)"
              :on-change="(file: FileItem, files: FileItem[]) => handleFileChange(file, files, 'designReport')"
              :on-remove="(file: FileItem, files: FileItem[]) => handleDesignReportRemove(file, files)"
              :on-exceed="handleExceed" :show-file-list="false" drag class="dfud-upload-dragger-wrap">
              <div class="dfud-drop-zone">
                <div class="dfud-drop-zone__icon dfud-drop-zone__icon--amber">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <div class="dfud-drop-zone__text">
                  <span class="dfud-drop-zone__main">点击或拖拽上传设计报告</span>
                  <span class="dfud-drop-zone__sub">设计说明、设计参数等文档</span>
                </div>
                <div class="dfud-drop-zone__formats">
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">PDF</span>
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">DOC</span>
                  <span class="dfud-drop-zone__format dfud-drop-zone__format--amber">DOCX</span>
                </div>
              </div>
            </el-upload>

            <div class="dfud-file-list" v-if="designReportFiles.length > 0">
              <div v-for="file in designReportFiles" :key="file.uid || file.fileId"
                class="dfud-file-card dfud-file-card--report"
                :class="{ 'dfud-file-card--uploading': file.status === 'uploading' }">
                <div class="dfud-file-card__overlay" v-if="file.status === 'uploading'">
                  <div class="dfud-card-overlay__content">
                    <div class="dfud-card-overlay__bar-wrap">
                      <div class="dfud-card-overlay__bar-track">
                        <div class="dfud-card-overlay__bar-fill" :style="{ width: (file.uploadProgress ?? 0) + '%' }"></div>
                      </div>
                    </div>
                    <span class="dfud-card-overlay__pct">{{ file.uploadProgress ?? 0 }}%</span>
                  </div>
                </div>
                <div class="dfud-file-card__icon-wrap dfud-file-card__icon-wrap--amber">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div class="dfud-file-card__info">
                  <span class="dfud-file-card__name">{{ file.name || file.fileName }}</span>
                  <div class="dfud-file-card__meta">
                    <span class="dfud-file-card__size" v-if="file.size !== undefined">{{ formatFileSize(file.size)
                    }}</span>
                    <span class="dfud-file-card__size" v-else-if="file.fileSizeText">{{ file.fileSizeText }}</span>
                  </div>
                  <div class="dfud-file-card__progress" v-if="file.status === 'uploading'">
                    <div class="dfud-file-card__progress-bar">
                      <div class="dfud-file-card__progress-fill" style="width: 60%;"></div>
                    </div>
                  </div>
                </div>
                <div class="dfud-file-card__status" v-if="file.status === 'uploading'">
                  <div class="dfud-spinner"></div>
                </div>
                <div class="dfud-file-card__status dfud-file-card__status--done"
                  v-else-if="file.status === 'success' || file.response?.code === 200">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div class="dfud-file-card__status dfud-file-card__status--fail"
                  v-else-if="file.status === 'fail' || (file.response?.code && file.response.code !== 200)">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                </div>
                <a v-if="file.isExisting && file.url" :href="file.url" target="_blank" download
                  class="dfud-file-card__action dfud-file-card__action--download" title="下载">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>
                <button v-if="file.isExisting" class="dfud-file-card__action" title="删除"
                  :disabled="file.deleting" @click="handleRemoveFile('designReport', file)">
                  <svg v-if="file.deleting" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="is-loading">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                </button>
                <button v-else class="dfud-file-card__action" @click="handleRemoveFile('designReport', file)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 说明提示 -->
        <div class="dfud-tips-bar">
          <svg class="dfud-tips-bar__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>打印文件（数据包）为必填项，每个数据包对应生成一份指令单和一份图纸</span>
        </div>
      </div>
    </div>


    <template #footer-btn>
      <el-button @click="handleClose" class="btn btn-ghost">取消</el-button>
      <el-button type="primary" class="btn btn-primary" @click="handleConfirm" :loading="submitting"
        :disabled="printPackageFiles.length === 0 || modelFiles.length === 0 || designReportFiles.length === 0">
        完成上传
      </el-button>
    </template>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadFile, UploadRawFile, UploadInstance } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import { Session } from '@/utils/storage'
import {
  designPackageList,
  designModelList,
  designModelLink,
  designReportGet,
  designPackageDelete,
  designModelDelete,
  designReportDelete,
  type PackageListItem,
  type ModelListItem,
} from '@/api/design'

interface FileUploadResponse {
  code?: number
  message?: string
  data?: { id?: number | string }
}

interface FileItem extends UploadFile {
  fileId?: number | string
  fileName?: string
  fileSizeText?: string
  response?: FileUploadResponse
  packageNo?: string
  /** 标记为已从服务器拉取的文件 */
  isExisting?: boolean
  /** 已上传文件的下载地址 */
  url?: string
  /** 标记为正在删除中 */
  deleting?: boolean
  /** 上传进度 0-100 */
  uploadProgress?: number
}

defineOptions({ name: 'DesignFileUploadDialog' })

const props = defineProps<{
  modelValue: boolean
  orderId: number | null
  orderCode?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const subtitle = computed(() => props.orderCode ? `订单号：${props.orderCode}` : '')
const width = '960px'

const token = Session.get('token') || ''
const uploadHeaders = ref<Record<string, string>>({ satoken: token })
const maxFiles = ref(20)
const maxFileSize = 500 * 1024 * 1024

const printPackageFiles = ref<FileItem[]>([])
const designReportFiles = ref<FileItem[]>([])
const modelFiles = ref<FileItem[]>([])
const printPackageUploadRef = ref<UploadInstance>()
const designReportUploadRef = ref<UploadInstance>()
const modelUploadRef = ref<UploadInstance>()

const submitting = ref(false)
const uploading = ref(false)

const totalFileCount = computed(() =>
  printPackageFiles.value.length + designReportFiles.value.length + modelFiles.value.length
)

const isAnyUploading = computed(() =>
  printPackageFiles.value.some(f => f.status === 'uploading') ||
  designReportFiles.value.some(f => f.status === 'uploading') ||
  modelFiles.value.some(f => f.status === 'uploading')
)

const allFilesUploaded = computed(() => {
  if (totalFileCount.value === 0) return false
  return printPackageFiles.value.every(f => f.status === 'success' || f.response?.code === 200) &&
    modelFiles.value.every(f => f.status === 'success' || f.response?.code === 200) &&
    designReportFiles.value.every(f => f.status === 'success' || f.response?.code === 200)
})

watch(isAnyUploading, (val) => {
  uploading.value = val
})

/** 防抖：防止 el-upload onChange 多次触发导致重复请求 */
let modelUploadTimer: ReturnType<typeof setTimeout> | null = null
const modelUploadPending: FileItem[] = []

const allowedExtMap: Record<string, string[]> = {
  printPackage: ['.zip', '.tar', '.rar', '.7z'],
  designReport: ['.pdf', '.doc', '.docx'],
  model: ['.3dpdf', '.ply', '.stl', '.obj', '.pdf'],
}

const beforeUpload = (file: UploadRawFile, type: 'printPackage' | 'designReport' | 'model') => {
  const allowedExts = allowedExtMap[type]
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  if (!allowedExts.includes(ext)) {
    ElMessage.warning(`不支持的文件格式，请上传 ${allowedExts.join('、')} 格式的文件`)
    return false
  }
  if (file.size > maxFileSize) {
    ElMessage.warning('文件大小不能超过 500MB')
    return false
  }
  return true
}

const handleFileChange = (
  file: FileItem,
  files: FileItem[],
  type: 'printPackage' | 'designReport' | 'model'
) => {
  const fileList = type === 'printPackage'
    ? printPackageFiles
    : type === 'designReport'
      ? designReportFiles
      : modelFiles

  const validFiles: FileItem[] = []
  for (const f of files) {
    if (!f.raw) continue
    if (beforeUpload(f.raw, type) === false) continue
    validFiles.push(f)
  }
  const existingSuccessful = fileList.value.filter(
    f => f.status === 'success' || f.response?.code === 200
  )
  fileList.value = [...existingSuccessful, ...validFiles]

  if (type === 'model') {
    // 模型走批量上传，el-upload onChange 每次只传入当前操作的文件，缓存在数组中，防抖后一次性上传
    for (const f of validFiles) {
      if (!modelUploadPending.some(p => p.uid === f.uid)) {
        modelUploadPending.push(f)
      }
    }
    if (modelUploadTimer) clearTimeout(modelUploadTimer)
    modelUploadTimer = setTimeout(() => {
      if (modelUploadPending.length > 0) {
        uploadModelFilesBatch([...modelUploadPending], '10.6', props.orderId)
        modelUploadPending.length = 0
      }
    }, 150)
    return
  }

  for (const f of validFiles) {
    uploadWithBizType(
      { file: f, onProgress: () => { }, onSuccess: () => { }, onError: () => { } },
      type,
      type === 'printPackage' ? '20.1' : type === 'designReport' ? '10.5' : '10.6',
      props.orderId
    )
  }
}

const uploadWithBizType = (
  options: any,
  type: 'printPackage' | 'designReport' | 'model',
  bizType: string,
  orderId?: number | null
) => {
  const { file, onSuccess, onError } = options
  // file here is the FileItem (not file.raw), so we have the uid
  const fileItem = file as FileItem
  const fileUid = fileItem.uid
  const list = type === 'printPackage'
    ? printPackageFiles
    : type === 'designReport'
      ? designReportFiles
      : modelFiles

  // 找到文件并标记为上传中，初始进度 0
  const updateFile = (patch: Partial<FileItem>) => {
    const idx = list.value.findIndex(f => f.uid === fileUid)
    if (idx !== -1) {
      list.value[idx] = { ...list.value[idx], ...patch }
    }
  }

  updateFile({ status: 'uploading', uploadProgress: 0 })

  const formData = new FormData()
  // fileItem.raw is the native File object for the actual upload
  formData.append('file', fileItem.raw!)

  const xhr = new XMLHttpRequest()

  xhr.upload.addEventListener('progress', (e) => {
    if (e.lengthComputable) {
      const pct = Math.min(99, Math.round((e.loaded / e.total) * 100))
      updateFile({ uploadProgress: pct })
    }
  })

  xhr.addEventListener('load', () => {
    try {
      const data = JSON.parse(xhr.responseText)
      if (data.code === 200) {
        updateFile({ status: 'success', response: data, uploadProgress: 100 })
        onSuccess(data, file, [])
      } else {
        removeFileFromList(list, fileUid)
        ElMessage.error(`${fileItem.name || fileItem.fileName} 上传失败: ${data.message || '未知错误'}`)
        onError(new Error(data.message), file)
      }
    } catch {
      removeFileFromList(list, fileUid)
      ElMessage.error(`${fileItem.name || fileItem.fileName} 上传失败`)
      onError(new Error(), file)
    }
  })

  xhr.addEventListener('error', () => {
    removeFileFromList(list, fileUid)
    ElMessage.error(`${fileItem.name || fileItem.fileName} 上传失败`)
    onError(new Error(), file)
  })

  xhr.addEventListener('loadend', () => {
    const stillUploading = list.value.some(f => f.status === 'uploading')
    uploading.value = stillUploading
  })

  if (type === 'printPackage' && orderId) {
    xhr.open('POST', `/yi/design/package/upload?orderId=${orderId}`)
    xhr.setRequestHeader('satoken', uploadHeaders.value.satoken || '')
  } else {
    formData.append('bizType', bizType)
    formData.append('bizId', String(orderId ?? ''))
    xhr.open('POST', '/yi/basic/file/upload-and-link')
    Object.entries(uploadHeaders.value).forEach(([k, v]) => xhr.setRequestHeader(k, v))
  }

  xhr.send(formData)
}

/** 批量上传可视化模型文件（一次请求携带所有文件），成功后再关联到订单 */
const uploadModelFilesBatch = (
  files: FileItem[],
  bizType: string,
  orderId?: number | null
) => {
  if (files.length === 0) return

  const formData = new FormData()
  for (const f of files) {
    if (f.raw) formData.append('files', f.raw)
  }

  // 标记所有文件为上传中，初始进度 0
  const markUploading = () => {
    for (const f of files) {
      const idx = modelFiles.value.findIndex(
        mf => mf.uid === f.uid
      )
      if (idx !== -1) {
        modelFiles.value[idx] = { ...modelFiles.value[idx], status: 'uploading', uploadProgress: 0 }
      }
    }
  }

  const updateProgress = (pct: number) => {
    for (const f of files) {
      const idx = modelFiles.value.findIndex(mf => mf.uid === f.uid)
      if (idx !== -1) {
        modelFiles.value[idx] = { ...modelFiles.value[idx], uploadProgress: pct }
      }
    }
  }

  const markSuccess = (data: any) => {
    const fileItems: any[] = Array.isArray(data.data) ? data.data : []
    const fileIds = fileItems.map((item: any) => String(item.id))
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      const idx = modelFiles.value.findIndex(mf => mf.uid === f.uid)
      if (idx !== -1) {
        modelFiles.value[idx] = {
          ...modelFiles.value[idx],
          status: 'success',
          response: data,
          fileId: fileIds[i] ?? fileIds[0],
          uploadProgress: 100,
        }
      }
    }
  }

  const markFailed = () => {
    for (const f of files) {
      removeFileFromList(modelFiles, f.uid)
    }
  }

  markUploading()

  const xhr = new XMLHttpRequest()

  xhr.upload.addEventListener('progress', (e) => {
    if (e.lengthComputable) {
      updateProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)))
    }
  })

  xhr.addEventListener('load', () => {
    try {
      const data = JSON.parse(xhr.responseText)
      if (data.code === 200) {
        markSuccess(data)
      } else {
        markFailed()
        ElMessage.error(`可视化模型上传失败: ${data.message || '未知错误'}`)
      }
    } catch {
      markFailed()
      ElMessage.error('可视化模型上传失败')
    }
  })

  xhr.addEventListener('error', () => {
    markFailed()
    ElMessage.error('可视化模型上传失败')
  })

  xhr.addEventListener('loadend', () => {
    const stillUploading = modelFiles.value.some(f => f.status === 'uploading')
    uploading.value = stillUploading
  })

  xhr.open('POST', `/yi/basic/file/upload-multiple?bizType=${bizType}`)
  Object.entries(uploadHeaders.value).forEach(([k, v]) => xhr.setRequestHeader(k, v))
  xhr.send(formData)
}

const removeFileFromList = (list: typeof printPackageFiles, uid: number | string) => {
  list.value = list.value.filter(f => (f.raw as any)?.uid !== uid && f.uid !== uid)
}

const handleRemoveFile = async (type: 'printPackage' | 'designReport' | 'model', file: FileItem) => {
  if (file.isExisting && file.id) {
    const actionMap = {
      printPackage: { api: designPackageDelete, label: '数据包' },
      designReport: { api: designReportDelete, label: '设计报告' },
      model: { api: designModelDelete, label: '可视化模型' },
    } as const
    const { api, label } = actionMap[type]
    try {
      await ElMessageBox.confirm(`确定要删除该${label}吗？删除后无法恢复。`, `删除${label}`, {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger',
      })
    } catch {
      return
    }
    const id = Number(file.id)
    const order = props.orderId!
    file.deleting = true
    try {
      await api(id, order)
      if (type === 'printPackage') {
        printPackageFiles.value = printPackageFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
      } else if (type === 'designReport') {
        designReportFiles.value = designReportFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
      } else {
        modelFiles.value = modelFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
      }
      ElMessage.success(`${label}删除成功`)
    } catch {
    } finally {
      file.deleting = false
    }
  } else {
    if (type === 'printPackage') {
      printPackageFiles.value = printPackageFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
    } else if (type === 'designReport') {
      designReportFiles.value = designReportFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
    } else {
      modelFiles.value = modelFiles.value.filter(f => f.uid !== file.uid && f.fileId !== file.fileId)
    }
  }
}

const handlePrintPackageRemove = (file: FileItem, fileList: FileItem[]) => {
  printPackageFiles.value = [...fileList]
}

const handleDesignReportRemove = (file: FileItem, fileList: FileItem[]) => {
  designReportFiles.value = [...fileList]
}

const handleModelRemove = (file: FileItem, fileList: FileItem[]) => {
  modelFiles.value = [...fileList]
}

const handleExceed = () => {
  ElMessage.warning(`最多只能上传 ${maxFiles.value} 个文件`)
}

const handleClearFiles = (type: 'printPackage' | 'designReport' | 'model') => {
  if (type === 'printPackage') {
    printPackageFiles.value = []
    printPackageUploadRef.value?.clearFiles()
  } else if (type === 'designReport') {
    designReportFiles.value = []
    designReportUploadRef.value?.clearFiles()
  } else {
    modelFiles.value = []
    modelUploadRef.value?.clearFiles()
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getUploadedFileIds = (fileList: FileItem[]): string[] => {
  return fileList
    .filter(f => f.status === 'success' || f.response?.code === 200)
    .flatMap(f => {
      if (f.fileId) return [String(f.fileId)]
      if (Array.isArray(f.response?.data)) {
        return (f.response.data as any[]).map(item => String(item.id))
      }
      if (f.response?.data?.id) return [String(f.response.data.id)]
      return [String(f.uid)]
    })
}

/** 获取本次新上传的可视化模型 fileId（排除从服务器拉取的已有关件） */
const getPendingModelFileIds = (): string[] => {
  return modelFiles.value
    .filter(f => (f.status === 'success' || f.response?.code === 200) && f.isExisting !== true)
    .map(f => String(f.fileId ?? f.uid))
    .filter(id => id && id !== 'undefined' && id !== 'null')
}

const handleConfirm = async () => {
  const successfulPrintFiles = printPackageFiles.value.filter(
    f => f.status === 'success' || f.response?.code === 200
  )
  if (successfulPrintFiles.length === 0) {
    ElMessage.warning('请至少上传一个打印文件包')
    return
  }

  const hasUploading = isAnyUploading.value
  if (hasUploading) {
    ElMessage.warning('请等待所有文件上传完成后再提交')
    return
  }

  try {
    submitting.value = true

    // 对新上传的可视化模型调用关联接口（已上传成功的才关联，已有文件跳过）
    const newModelFileIds = getPendingModelFileIds()
    if (newModelFileIds.length > 0 && props.orderId) {
      try {
        await designModelLink(props.orderId, newModelFileIds)
      } catch (e) {
        console.warn('[designModelLink] failed', e)
      }
    }

    ElMessage.success('设计文件上传成功')
    emit('success')
    emit('update:modelValue', false)
  } catch (err: any) {
    ElMessage.error(err.message || '上传失败')
  } finally {
    submitting.value = false
  }
}

const handleClose = () => {
  emit('update:modelValue', false)
}

const resetFileLists = () => {
  printPackageFiles.value = []
  designReportFiles.value = []
  modelFiles.value = []
  printPackageUploadRef.value?.clearFiles()
  designReportUploadRef.value?.clearFiles()
  modelUploadRef.value?.clearFiles()
}

/** 从服务器拉取已上传的文件并注入到各列表 */
const fetchExistingFiles = async (orderId: number) => {
  try {
    // 1. 数据包（API已直接返回数组）
    const packages = await designPackageList(orderId)
    printPackageFiles.value = packages.map((pkg: PackageListItem) => ({
      uid: -pkg.id,
      id: pkg.id,
        name: pkg.fileName,
      fileName: pkg.fileName,
      status: 'success' as const,
      size: pkg.fileSize,
      url: pkg.fileUrl,
      fileId: pkg.fileId,
      fileSizeText: formatFileSize(pkg.fileSize),
      packageNo: `包 ${pkg.packageSeq ?? 1}`,
      response: { code: 200 } as FileUploadResponse,
      isExisting: true,
    }))

    // 2. 可视化模型（API已直接返回数组）
    const models = await designModelList(orderId)
    modelFiles.value = models.map((m: ModelListItem) => ({
      uid: -m.id,
      id: m.id,
        name: m.fileName,
      fileName: m.fileName,
      status: 'success' as const,
      size: m.fileSize,
      url: m.fileUrl,
      fileId: m.fileId,
      fileSizeText: formatFileSize(m.fileSize),
      response: { code: 200 } as FileUploadResponse,
      isExisting: true,
    }))

    // 3. 设计报告（API已直接返回对象）
    const report = await designReportGet(orderId)
    if (report) {
      designReportFiles.value = [{
        uid: -Number(report.id),
        id: Number(report.id),
        name: report.fileName,
        fileName: report.fileName,
        status: 'success' as const,
        size: report.fileSize,
        url: report.fileUrl,
        fileId: report.id,
        fileSizeText: formatFileSize(report.fileSize),
        response: { code: 200 } as FileUploadResponse,
        isExisting: true,
      }]
    }
  } catch (e) {
    console.error('[fetchExistingFiles]', e)
  }
}

watch(visible, async (val) => {
  if (val) {
    resetFileLists()
    if (props.orderId) {
      await fetchExistingFiles(props.orderId)
    }
  }
}, { immediate: true })

defineExpose({
  getPrintPackageFileIds: () => getUploadedFileIds(printPackageFiles.value),
  getDesignReportFileIds: () => getUploadedFileIds(designReportFiles.value),
  getModelFileIds: () => getUploadedFileIds(modelFiles.value),
})
</script>

<style scoped lang="scss">

// ─── Per-File Card Overlay ────────────────────────────────
.dfud-file-card__overlay {
  position: absolute;
  inset: 0;
  background: rgba(238, 243, 249, 0.88);
  backdrop-filter: blur(3px);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.dfud-card-overlay__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 75%;
}

.dfud-card-overlay__bar-wrap {
  width: 100%;
}

.dfud-card-overlay__bar-track {
  width: 100%;
  height: 5px;
  background: rgba(200, 218, 238, 0.7);
  border-radius: 9999px;
  overflow: hidden;
}

.dfud-card-overlay__bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #1e6fd9, #60a5fa);
  border-radius: 9999px;
  transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.45) 50%,
      transparent 100%
    );
    animation: dfud-shimmer 1.4s ease-in-out infinite;
  }
}

@keyframes dfud-shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

.dfud-card-overlay__pct {
  font-family: 'DM Mono', 'Courier New', monospace;
  font-size: 13px;
  font-weight: 700;
  color: #1e6fd9;
  letter-spacing: 0.5px;
}

// ─── Body ─────────────────────────────────────────────────
.dfud-body {
  display: flex;
  flex: 1;
  overflow:hidden;
  max-height: 600px;
}

// ─── Info Panel (Left) ────────────────────────────────────
.dfud-info-panel {
  width: 260px;
  flex-shrink: 0;
  // border-right: 1px solid #d0dfe9;
  background: #f4f8fd;
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
}

.dfud-info-panel__section {
  padding: 16px 18px 14px;
  border-bottom: 1px solid #d0dfe9;
}

.dfud-info-panel__eyebrow {
  font-size: 10px;
  font-weight: 700;
  color: #1e6fd9;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.dfud-info-panel__eyebrow::before {
  content: '';
  width: 10px;
  height: 2px;
  background: #1e6fd9;
  border-radius: 1px;
}

.dfud-info-panel__title {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
  letter-spacing: -0.3px;
  line-height: 1.3;
}

.dfud-info-panel__sub {
  font-size: 12px;
  color: #4a6a8a;
  line-height: 1.5;
}

.dfud-info-panel__bar {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dfud-order-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dfud-order-field__label {
  font-size: 10px;
  font-weight: 600;
  color: #7a9ab8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dfud-order-field__value {
  font-size: 12.5px;
  font-weight: 600;
  color: #1e3a5f;
}

.dfud-order-field__value--mono {
  font-family: 'DM Mono', monospace;
  font-size: 11.5px;
  color: #1557b0;
}

.dfud-order-field__value--muted {
  color: #7a9ab8;
}

.dfud-order-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
}

.dfud-order-tag {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
}

.dfud-order-tag--teal {
  background: #e0f5f3;
  color: #0f766e;
}

.dfud-order-tag--amber {
  background: #dbeeff;
  color: #1557b0;
}

.dfud-order-tag--gray {
  background: #d0dfe9;
  color: #4a6a8a;
  border: 1px solid #d0dfe9;
}

// ─── Stats Panel ────────────────────────────────────────────
.dfud-stats-panel {
  padding: 14px 18px;
  border-top: 1px solid #d0dfe9;
  flex: 1;
}

.dfud-stats-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.dfud-stats-panel__title {
  font-size: 10px;
  font-weight: 700;
  color: #7a9ab8;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.dfud-stats-panel__total {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #7a9ab8;
  background: #d0dfe9;
  padding: 1px 7px;
  border-radius: 9999px;
  transition: all 0.3s ease;

  &--done {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stats-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dfud-stat-card {
  background: #ffffff;
  border: 1.5px solid #d0dfe9;
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: #d0dfe9;
    border-radius: 0 2px 2px 0;
    transition: background 0.25s ease;
  }

  &--active {
    border-color: #aec5db;
    background: #f8faff;

    &::before {
      background: #1e6fd9;
    }
  }

  &--done {
    border-color: #a3d9a5;
    background: #f0faf2;

    &::before {
      background: #059669;
    }
  }
}

.dfud-stat-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dfud-stat-card__icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #d0dfe9;
  color: #4a6a8a;
  transition: all 0.2s ease;
}

.dfud-stat-card__icon--pkg {
  .dfud-stat-card--active & {
    background: #dbeeff;
    color: #1557b0;
  }

  .dfud-stat-card--done & {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stat-card__icon--model {
  .dfud-stat-card--active & {
    background: #d1fae5;
    color: #0f766e;
  }

  .dfud-stat-card--done & {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stat-card__icon--report {
  .dfud-stat-card--active & {
    background: #fef3c7;
    color: #b45309;
  }

  .dfud-stat-card--done & {
    background: #d1fae5;
    color: #059669;
  }
}

.dfud-stat-card__count {
  font-family: 'DM Mono', monospace;
  font-size: 16px;
  font-weight: 700;
  color: #d0dfe9;
  line-height: 1;
  transition: color 0.25s ease;

  .dfud-stat-card--active & {
    color: #1e6fd9;
  }

  .dfud-stat-card--done & {
    color: #059669;
  }
}

.dfud-stat-card__name {
  font-size: 11px;
  color: #4a6a8a;
  font-weight: 500;
  margin-top: -2px;
}

.dfud-stat-card__bar {
  height: 3px;
  background: #e8eef5;
  border-radius: 9999px;
  overflow: hidden;
}

.dfud-stat-card__bar-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  width: 0;

  &--pkg {
    background: linear-gradient(90deg, #1e6fd9, #3b8af5);

    .dfud-stat-card--done & {
      background: linear-gradient(90deg, #059669, #10b981);
    }
  }

  &--model {
    background: linear-gradient(90deg, #0d9488, #14b8a6);

    .dfud-stat-card--done & {
      background: linear-gradient(90deg, #059669, #10b981);
    }
  }

  &--report {
    background: linear-gradient(90deg, #d97706, #f59e0b);

    .dfud-stat-card--done & {
      background: linear-gradient(90deg, #059669, #10b981);
    }
  }
}

// ─── Upload Panel (Right) ────────────────────────────────
.dfud-upload-panel {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 600px;
}

.dfud-upload-section {
  animation: dfud-slide-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;

  &:nth-child(1) {
    animation-delay: 0.05s;
  }

  &:nth-child(2) {
    animation-delay: 0.12s;
  }

  &:nth-child(3) {
    animation-delay: 0.19s;
  }
}

@keyframes dfud-slide-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dfud-upload-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.dfud-upload-section__title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dfud-upload-section__num {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #1557b0;
  background: #dbeeff;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.dfud-upload-section__name {
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 0.3px;
  text-transform: uppercase;
}

.dfud-upload-section__meta {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dfud-upload-section__badge {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
}

.dfud-upload-section__badge--required {
  background: #fee2e2;
  color: #dc2626;
}

.dfud-upload-section__badge--optional {
  background: #d0dfe9;
  color: #4a6a8a;
  border: 1px solid #d0dfe9;
}

.dfud-upload-section__badge--count {
  background: #dbeeff;
  color: #1557b0;
  font-family: 'DM Mono', monospace;
}

.dfud-clear-btn {
  font-size: 12px !important;
  font-weight: 500 !important;
  padding: 2px 6px !important;
  color: #78716c !important;
  transition: color 0.15s;

  &:hover {
    color: #dc2626 !important;
  }
}

// ─── Drop Zone ────────────────────────────────────────────
.dfud-upload-dragger-wrap {
  width: 100%;
}

.dfud-drop-zone {
  border: 2px dashed #aec5db;
  border-radius: 12px;
  background: #f4f8fd;
  padding: 28px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;
}

.dfud-drop-zone:hover {
  border-color: #1e6fd9;
  background: #f4f8fd;
  box-shadow: 0 0 0 4px rgba(30, 111, 217, 0.06), 0 2px 8px rgba(28, 25, 23, 0.06);
  transform: translateY(-1px);
}

.dfud-drop-zone__icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: linear-gradient(135deg, #dbeeff, #f0f8ff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1e6fd9;
  flex-shrink: 0;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.dfud-drop-zone:hover .dfud-drop-zone__icon {
  background: linear-gradient(135deg, #1e6fd9, #1557b0);
  color: white;
  transform: scale(1.08) translateY(-2px);
  box-shadow: 0 4px 16px rgba(30, 111, 217, 0.3);
}

.dfud-drop-zone__icon--teal {
  background: linear-gradient(135deg, #d1fae5, #ecfdf5);
  color: #0d9488;
}

.dfud-drop-zone:hover .dfud-drop-zone__icon--teal {
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: white;
  box-shadow: 0 4px 16px rgba(13, 148, 136, 0.35);
}

.dfud-drop-zone__icon--amber {
  background: linear-gradient(135deg, #fef3c7, #fffbeb);
  color: #d97706;
}

.dfud-drop-zone:hover .dfud-drop-zone__icon--amber {
  background: linear-gradient(135deg, #d97706, #1557b0);
  color: white;
  box-shadow: 0 4px 16px rgba(217, 119, 6, 0.3);
}

.dfud-drop-zone__text {
  text-align: center;
}

.dfud-drop-zone__main {
  font-size: 13.5px;
  font-weight: 600;
  color: #1e3a5f;
  margin-bottom: 3px;
}

.dfud-drop-zone__sub {
  font-size: 11.5px;
  color: #7a9ab8;
}

.dfud-drop-zone__formats {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  justify-content: center;
}

.dfud-drop-zone__format {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #1557b0;
  background: #f0f8ff;
  padding: 1px 5px;
  border-radius: 3px;
  border: 1px solid rgba(30, 111, 217, 0.2);
}

.dfud-drop-zone__format--teal {
  color: #0f766e;
  background: #d1fae5;
}

.dfud-drop-zone__format--amber {
  color: #d97706;
  background: #fef3c7;
}

// ─── File List ────────────────────────────────────────────
.dfud-file-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}

.dfud-file-card {
  background: #ffffff;
  border: 1.5px solid #d0dfe9;
  border-radius: 10px;
  padding: 11px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s ease;
  animation: file-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: #1e6fd9;
    box-shadow: 0 2px 8px rgba(30, 111, 217, 0.08);
    transform: translateX(2px);
  }
}

.dfud-file-card--pkg {
  border-left: 3px solid #1e6fd9;

  .dfud-file-card__icon-wrap {
    background: linear-gradient(135deg, #dbeeff, #f0f8ff);
    color: #1e6fd9;
  }
}

.dfud-file-card--model {
  border-left: 3px solid #0d9488;

  &:hover {
    border-color: #0d9488;
    box-shadow: 0 2px 8px rgba(13, 148, 136, 0.1);
  }

  .dfud-file-card__icon-wrap {
    background: linear-gradient(135deg, #d1fae5, #ecfdf5);
    color: #0d9488;
  }
}

.dfud-file-card--report {
  border-left: 3px solid #d97706;

  &:hover {
    border-color: #d97706;
    box-shadow: 0 2px 8px rgba(217, 119, 6, 0.1);
  }

  .dfud-file-card__icon-wrap {
    background: linear-gradient(135deg, #fef3c7, #fffbeb);
    color: #d97706;
  }
}

@keyframes file-in {
  from {
    opacity: 0;
    transform: translateX(-12px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.dfud-file-card__icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dfud-file-card__icon-wrap--teal {
  background: linear-gradient(135deg, #d1fae5, #ecfdf5);
  color: #0d9488;
}

.dfud-file-card__icon-wrap--amber {
  background: linear-gradient(135deg, #fef3c7, #fffbeb);
  color: #d97706;
}

.dfud-file-card__info {
  flex: 1;
  min-width: 0;
}

.dfud-file-card__name {
  font-size: 12.5px;
  font-weight: 600;
  color: #1e3a5f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 3px;
  display: block;
}

.dfud-file-card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dfud-file-card__size {
  font-family: 'DM Mono', monospace;
  font-size: 10.5px;
  color: #7a9ab8;
}

.dfud-file-card__pkg-tag {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: #1557b0;
  background: #f0f8ff;
  padding: 1px 6px;
  border-radius: 3px;
}

.dfud-file-card__progress {
  margin-top: 5px;
}

.dfud-file-card__progress-bar {
  height: 3px;
  background: #d0dfe9;
  border-radius: 9999px;
  overflow: hidden;
}

.dfud-file-card__progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b8af5, #1e6fd9);
  border-radius: 9999px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.dfud-file-card__status {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.dfud-file-card__status--done {
  color: #0d9488;
}

.dfud-file-card__status--fail {
  color: #dc2626;
}

.dfud-file-card__action {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #7a9ab8;
  transition: all 0.15s;
  flex-shrink: 0;
  text-decoration: none;

  &:hover {
    background: #fee2e2;
    color: #dc2626;
  }
}

.dfud-file-card__action--download {
  &:hover {
    background: #dbeafe;
    color: #1e6fd9;
  }
}

.dfud-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid #dbeeff;
  border-top-color: #1e6fd9;
  border-radius: 50%;
  animation: dfud-spin 0.8s linear infinite;
}

@keyframes dfud-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

// ─── Tips Bar ─────────────────────────────────────────────
.dfud-tips-bar {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  background: #f0f8ff;
  border: 1px solid rgba(30, 111, 217, 0.25);
  border-radius: 8px;
}

.dfud-tips-bar__icon {
  color: #0d9488;
  flex-shrink: 0;
  margin-top: 1px;
}

.dfud-tips-bar span {
  font-size: 12px;
  color: #1557b0;
  line-height: 1.5;
}

// Element Plus overrides
:deep(.el-upload) {
  width: 100%;
}

:deep(.el-upload__input) {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  opacity: 0;
  pointer-events: none;
}

:deep(.el-upload-list) {
  display: none;
}
</style>
<style lang="scss">
.el-upload-dragger {
  border: 0 !important;
  padding: 0 !important;
}
</style>
