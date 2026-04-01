<template>
  <list-template
    page-class="hospital"
    hero-eyebrow="客户管理"
    hero-title="医院管理"
    hero-desc="管理合作医院信息，支持按地区、等级、类型、状态多条件筛选"
    :stats="stats"
    filter-searchable
    filter-search-placeholder="搜索医院名称..."
    :filter-selects="filterSelects"
    filter-create-label="新建医院"
    @filter-search="searchText = $event"
    @filter-reset="handleReset"
    @filter-create="handleCreate"
    @filter-change="onFilterChange"
  >
    <!-- Table Panel -->
    <div class="page-body-panel panel-flex-2">
      <el-card class="list-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">医院列表</div>
          </div>
        </template>

        <div class="roles-list-wrap list-table-wrap" style="flex: 1; min-height: 0; overflow: hidden;">
          <el-table
            ref="tableRef"
            :data="filteredHospitals"
            highlight-current-row
            @current-change="handleCurrentChange"
            :row-class-name="getRowClassName"
            v-loading="loading"
            :header-cell-style="{ background: '#f9fafb' }"
            height="100%"
          >
            <el-table-column label="医院信息" min-width="200">
              <template #default="{ row }">
                <div class="hospital-info-cell">
                  <div class="hospital-avatar" :style="{ background: getAvatarBg(row.hospitalName) }">
                    {{ getAvatarText(row.hospitalName) }}
                  </div>
                  <div class="hospital-detail">
                    <div class="role-name">{{ row.hospitalName }}</div>
                    <div class="role-description">
                      <span class="role-code-tag" style="font-size: 11px">
                        <span
                          class="hospital-badge"
                          :style="{ background: getTypeStyle(row.hospitalType).bg, color: getTypeStyle(row.hospitalType).text }"
                        >
                          {{ row.hospitalTypeName || '未分类' }}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="所在地区" prop="fullAreaName" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="data-scope-text">{{ row.fullAreaName || '-' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="医院等级" width="120">
              <template #default="{ row }">
                <span class="role-code-tag">{{ row.hospitalLevelName || '-' }}</span>
              </template>
            </el-table-column>

            <el-table-column label="联系方式" width="180">
              <template #default="{ row }">
                <div class="contact-cell">
                  <div>{{ row.contact }}</div>
                  <div class="contact-email">{{ row.phone }}</div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <span class="status-badge" :class="row.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ row.statusName }}
                </span>
              </template>
            </el-table-column>

            <el-table-column label="操作" width="60" fixed="right">
              <template #default="{ row }">
                <el-dropdown trigger="click" @command="(cmd: any) => handleCommand(cmd, row)">
                  <el-button text :icon="MoreFilled" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="edit">
                        <el-icon><Edit /></el-icon>编辑医院
                      </el-dropdown-item>
                      <el-dropdown-item command="view">
                        <el-icon><View /></el-icon>查看详情
                      </el-dropdown-item>
                      <el-dropdown-item command="toggle" :divided="true">
                        <el-icon><Switch /></el-icon>
                        {{ row.status === 1 ? '停用医院' : '启用医院' }}
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <span style="color: #e11d48">
                          <el-icon><Delete /></el-icon>删除医院
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <page-box :currentPage="pageInfo.currentPage" :pageSize="pageInfo.pageSize" :totalCount="pageInfo.totalCount"
          @current-change="currentChange" />
      </el-card>
    </div>

    <!-- Detail Panel -->
    <div class="page-body-panel panel-flex-1 ml-10">
      <div class="detail-column" :class="{ 'detail-column--empty': !selectedHospital }">
        <!-- 空状态 -->
        <div v-if="!selectedHospital" class="detail-empty">
          <el-empty description="请从左侧选择一家医院" :image-size="80" />
        </div>

        <!-- 已选医院详情 -->
        <el-card v-if="selectedHospital" class="detail-card">
          <template #header>
            <div class="card-header">
              <div class="card-title">医院详情</div>
            </div>
          </template>

          <div class="role-detail">
            <div class="detail-header">
              <div class="detail-role-name">{{ selectedHospital.hospitalName }}</div>
              <span class="status-badge"
                :class="selectedHospital.status === 1 ? 'status-badge--active' : 'status-badge--inactive'">
                {{ selectedHospital.statusName }}
              </span>
            </div>

            <span class="role-code-tag" style="margin: 6px 0 12px; display: inline-block;">
              {{ selectedHospital.hospitalCode }}
            </span>

            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">医院类型</p>
                <p class="detail-value">
                  <span
                    class="hospital-badge"
                    :style="{ background: getTypeStyle(selectedHospital.hospitalType).bg, color: getTypeStyle(selectedHospital.hospitalType).text }"
                  >
                    {{ selectedHospital.hospitalTypeName || '未分类' }}
                  </span>
                </p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">医院等级</p>
                <p class="detail-value">{{ selectedHospital.hospitalLevelName || '-' }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">所在地区</p>
                <p class="detail-value">{{ selectedHospital.fullAreaName || '-' }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">详细地址</p>
                <p class="detail-value">{{ selectedHospital.address || '-' }}</p>
              </div>
            </div>
            <div class="detail-stats">
              <div class="detail-stat">
                <p class="detail-label">联系人</p>
                <p class="detail-value">{{ selectedHospital.contact }}</p>
              </div>
              <div class="detail-stat">
                <p class="detail-label">联系电话</p>
                <p class="detail-value">{{ selectedHospital.phone }}</p>
              </div>
            </div>
            <div class="detail-item">
              <p class="detail-label">电子邮箱</p>
              <p class="detail-value">{{ selectedHospital.email || '-' }}</p>
            </div>
            <div class="detail-item" v-if="selectedHospital.remark">
              <p class="detail-label">备注说明</p>
              <p class="detail-value">{{ selectedHospital.remark }}</p>
            </div>
            <div class="detail-item">
              <p class="detail-label">创建时间</p>
              <p class="detail-value">{{ formatDate(selectedHospital.createTime) }}</p>
            </div>
            <div class="detail-actions">
              <el-button style="flex: 1" @click="handleEdit(selectedHospital)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button style="flex: 1" @click="handleView(selectedHospital)">
                <el-icon><View /></el-icon>查看详情
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </list-template>

  <!-- 新建/编辑医院弹窗 -->
  <dialog-modal
    v-model="hospitalDialogVisible"
    :title="editingHospital ? '编辑医院' : '新建医院'"
    subtitle="配置医院基本信息、分类与联系信息"
    width="680px"
    @modal-close="hospitalDialogVisible = false"
    @modal-confirm="handleSaveHospital"
  >
    <div class="hospital-dialog-shell">
      <el-form :model="hospitalForm" label-position="top" :rules="hospitalRules" ref="hospitalFormRef" class="auth-dialog-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="医院名称" prop="hospitalName">
              <el-input v-model="hospitalForm.hospitalName" placeholder="请输入医院名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="hospitalForm.contact" placeholder="请输入联系人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="hospitalForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电子邮箱">
              <el-input v-model="hospitalForm.email" placeholder="请输入电子邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="医院等级">
              <el-select v-model="hospitalForm.hospitalLevel" placeholder="选择医院等级" style="width: 100%">
                <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="医院类型">
              <el-select v-model="hospitalForm.hospitalType" placeholder="选择医院类型" style="width: 100%">
                <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属地区" prop="areaId">
              <el-cascader
                v-model="hospitalForm.areaId"
                :options="areaOptions"
                placeholder="选择省市区"
                :props="{ checkStrictly: true, emitPath: false, value: 'id', label: 'name', children: 'children' }"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="详细地址">
              <el-input v-model="hospitalForm.address" placeholder="请输入医院详细地址" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input v-model="hospitalForm.remark" type="textarea" :rows="2" placeholder="请输入备注信息（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </dialog-modal>

  <!-- 详情查看弹窗 -->
  <dialog-modal
    v-model="detailDialogVisible"
    title="医院详情"
    :subtitle="viewingHospital?.hospitalName || ''"
    width="680px"
    @modal-close="detailDialogVisible = false"
    @modal-confirm="detailDialogVisible = false"
  >
    <div class="hospital-detail-dialog-shell" v-if="viewingHospital">
      <div class="detail-section">
        <div class="detail-section-title">基本信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">医院编码</span>
            <span class="detail-value mono">{{ viewingHospital.hospitalCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">医院名称</span>
            <span class="detail-value strong">{{ viewingHospital.hospitalName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">医院类型</span>
            <span class="detail-value">
              <span class="hospital-badge" :style="{ background: getTypeStyle(viewingHospital.hospitalType).bg, color: getTypeStyle(viewingHospital.hospitalType).text }">
                {{ viewingHospital.hospitalTypeName || '-' }}
              </span>
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">医院等级</span>
            <span class="detail-value">{{ viewingHospital.hospitalLevelName || '-' }}</span>
          </div>
        </div>
      </div>
      <div class="detail-section">
        <div class="detail-section-title">联系信息</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">联系人</span>
            <span class="detail-value">{{ viewingHospital.contact }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">联系电话</span>
            <span class="detail-value mono">{{ viewingHospital.phone }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">电子邮箱</span>
            <span class="detail-value">{{ viewingHospital.email || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">所在地区</span>
            <span class="detail-value">{{ viewingHospital.fullAreaName || '-' }}</span>
          </div>
          <div class="detail-item full-width">
            <span class="detail-label">详细地址</span>
            <span class="detail-value">{{ viewingHospital.address || '-' }}</span>
          </div>
        </div>
      </div>
      <div class="detail-section" v-if="viewingHospital.remark">
        <div class="detail-section-title">备注说明</div>
        <div class="detail-item">
          <span class="detail-value" style="color: var(--text-secondary); line-height: 1.7">
            {{ viewingHospital.remark }}
          </span>
        </div>
      </div>
      <div class="detail-section">
        <div class="detail-section-title">时间记录</div>
        <div class="detail-grid-2">
          <div class="detail-item">
            <span class="detail-label">创建时间</span>
            <span class="detail-value mono">{{ formatDate(viewingHospital.createTime) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间</span>
            <span class="detail-value mono">{{ formatDate(viewingHospital.updateTime) }}</span>
          </div>
        </div>
      </div>
    </div>
  </dialog-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Plus,
  Search,
  Edit,
  Delete,
  MoreFilled,
  Switch,
  View,
  OfficeBuilding,
  CircleCheck,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import dialogModal from '@/components/dialogModal.vue'
import PageBox, { type PageProps } from '@/components/pageBox.vue'
import listTemplate from '@/components/listTemplate.vue'

export type HospitalCommand = 'edit' | 'view' | 'toggle' | 'delete'

// ========== 字典数据 ==========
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

const areaOptions = ref([
  {
    id: 110000, name: '北京市',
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
    id: 310000, name: '上海市',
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
    id: 440000, name: '广东省',
    children: [
      { id: 440100, name: '广州市', children: [
        { id: 440103, name: '荔湾区' },
        { id: 440104, name: '越秀区' },
        { id: 440105, name: '海珠区' },
        { id: 440106, name: '天河区' },
        { id: 440111, name: '白云区' },
        { id: 440112, name: '黄埔区' },
        { id: 440113, name: '番禺区' },
      ]},
      { id: 440300, name: '深圳市', children: [
        { id: 440303, name: '罗湖区' },
        { id: 440304, name: '福田区' },
        { id: 440305, name: '南山区' },
        { id: 440306, name: '宝安区' },
        { id: 440307, name: '龙岗区' },
      ]},
    ],
  },
  {
    id: 330000, name: '浙江省',
    children: [
      { id: 330100, name: '杭州市', children: [
        { id: 330102, name: '上城区' },
        { id: 330105, name: '拱墅区' },
        { id: 330106, name: '西湖区' },
        { id: 330108, name: '滨江区' },
      ]},
      { id: 330200, name: '宁波市', children: [
        { id: 330203, name: '海曙区' },
        { id: 330205, name: '江北区' },
      ]},
      { id: 330300, name: '温州市' },
    ],
  },
  {
    id: 510000, name: '四川省',
    children: [
      { id: 510100, name: '成都市', children: [
        { id: 510104, name: '锦江区' },
        { id: 510105, name: '青羊区' },
        { id: 510106, name: '金牛区' },
        { id: 510107, name: '武侯区' },
        { id: 510108, name: '成华区' },
      ]},
      { id: 510700, name: '绵阳市' },
    ],
  },
  {
    id: 320000, name: '江苏省',
    children: [
      { id: 320100, name: '南京市', children: [
        { id: 320102, name: '玄武区' },
        { id: 320104, name: '秦淮区' },
        { id: 320105, name: '建邺区' },
        { id: 320106, name: '鼓楼区' },
      ]},
      { id: 320500, name: '苏州市' },
    ],
  },
  {
    id: 420000, name: '湖北省',
    children: [
      { id: 420100, name: '武汉市', children: [
        { id: 420102, name: '江岸区' },
        { id: 420103, name: '江汉区' },
        { id: 420104, name: '硚口区' },
        { id: 420105, name: '汉阳区' },
        { id: 420106, name: '武昌区' },
        { id: 420107, name: '青山区' },
        { id: 420111, name: '洪山区' },
      ]},
    ],
  },
  {
    id: 610000, name: '陕西省',
    children: [
      { id: 610100, name: '西安市', children: [
        { id: 610102, name: '新城区' },
        { id: 610103, name: '碑林区' },
        { id: 610104, name: '莲湖区' },
        { id: 610112, name: '雁塔区' },
      ]},
    ],
  },
])

// ========== 数据类型 ==========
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

// ========== 数据 ==========
const loading = ref(false)
const searchText = ref('')
const filterHospitalLevel = ref<number | undefined>()
const filterHospitalType = ref<number | undefined>()
const filterStatus = ref<number | undefined>()
const selectedHospital = ref<HospitalRecord | null>(null)
const tableRef = ref()
const hospitalDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const hospitalFormRef = ref<FormInstance>()
const editingHospital = ref<HospitalRecord | null>(null)
const viewingHospital = ref<HospitalRecord | null>(null)

const pageInfo = reactive<PageProps>({
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
})

const mockData: HospitalRecord[] = [
  {
    id: 1, hospitalName: '北京协和医院', hospitalCode: 'HOS-001',
    areaId: 110101, areaName: '东城区', fullAreaName: '中国,北京,北京市,东城区',
    hospitalLevel: 1, hospitalLevelName: '三级甲等',
    hospitalType: 1, hospitalTypeName: '综合医院',
    contact: '张主任', phone: '010-65296114', email: 'info@pekingunion.com',
    address: '北京市东城区帅府园1号', creditCode: '12100000400000062A',
    status: 1, statusName: '正常',
    remark: '国内顶级三甲医院，重点合作客户',
    createTime: '2026-01-15T10:00:00', updateTime: '2026-03-20T14:30:00',
  },
  {
    id: 2, hospitalName: '上海第九人民医院', hospitalCode: 'HOS-002',
    areaId: 310101, areaName: '黄浦区', fullAreaName: '中国,上海,上海市,黄浦区',
    hospitalLevel: 1, hospitalLevelName: '三级甲等',
    hospitalType: 7, hospitalTypeName: '口腔医院',
    contact: '李医生', phone: '021-23271699', email: 'contact@sh9h.com',
    address: '上海市黄浦区制造局路639号', creditCode: '12310000425012345X',
    status: 1, statusName: '正常',
    remark: '整形修复权威医院，口腔科领先',
    createTime: '2026-02-20T09:00:00', updateTime: '2026-03-18T11:20:00',
  },
  {
    id: 3, hospitalName: '广州华美医疗美容医院', hospitalCode: 'HOS-003',
    areaId: 440106, areaName: '天河区', fullAreaName: '中国,广东,广州市,天河区',
    hospitalLevel: 10, hospitalLevelName: '未定级',
    hospitalType: 11, hospitalTypeName: '美容医院',
    contact: '王经理', phone: '020-38899999', email: 'service@huamei.com',
    address: '广州市天河区黄埔大道西108号', creditCode: '91440101MA59F1234B',
    status: 1, statusName: '正常',
    remark: '连锁医疗美容机构，规模较大',
    createTime: '2026-03-05T15:00:00', updateTime: '2026-03-21T08:45:00',
  },
  {
    id: 4, hospitalName: '四川大学华西医院', hospitalCode: 'HOS-004',
    areaId: 510107, areaName: '武侯区', fullAreaName: '中国,四川,成都市,武侯区',
    hospitalLevel: 1, hospitalLevelName: '三级甲等',
    hospitalType: 1, hospitalTypeName: '综合医院',
    contact: '刘教授', phone: '028-85422114', email: 'hx@scu.edu.cn',
    address: '成都市武侯区国学巷37号', creditCode: '12510000451234567K',
    status: 1, statusName: '正常',
    remark: '西部地区顶级医院，综合实力强',
    createTime: '2025-11-10T11:00:00', updateTime: '2026-03-15T16:00:00',
  },
  {
    id: 5, hospitalName: '深圳鹏爱医疗美容医院', hospitalCode: 'HOS-005',
    areaId: 440305, areaName: '南山区', fullAreaName: '中国,广东,深圳市,南山区',
    hospitalLevel: 10, hospitalLevelName: '未定级',
    hospitalType: 11, hospitalTypeName: '美容医院',
    contact: '陈院长', phone: '0755-26608888', email: 'sz@pangai.com',
    address: '深圳市南山区南山大道1122号', creditCode: '91440300MA5DJ1234C',
    status: 0, statusName: '停用',
    remark: '合作已暂停',
    createTime: '2025-06-15T10:00:00', updateTime: '2026-01-20T14:00:00',
  },
  {
    id: 6, hospitalName: '南京鼓楼医院', hospitalCode: 'HOS-006',
    areaId: 320106, areaName: '鼓楼区', fullAreaName: '中国,江苏,南京市,鼓楼区',
    hospitalLevel: 2, hospitalLevelName: '三级乙等',
    hospitalType: 1, hospitalTypeName: '综合医院',
    contact: '赵主任', phone: '025-83106666', email: 'njglyy@g腔l.com',
    address: '南京市鼓楼区中山路321号', creditCode: '13410000456098765M',
    status: 1, statusName: '正常',
    remark: null,
    createTime: '2026-03-10T09:30:00', updateTime: '2026-03-22T10:00:00',
  },
  {
    id: 7, hospitalName: '武汉五洲莱美整形医院', hospitalCode: 'HOS-007',
    areaId: 420111, areaName: '洪山区', fullAreaName: '中国,湖北,武汉市,洪山区',
    hospitalLevel: 10, hospitalLevelName: '未定级',
    hospitalType: 2, hospitalTypeName: '专科医院',
    contact: '周医生', phone: '027-87659999', email: 'wh@laimei.com',
    address: '武汉市洪山区珞喻路88号', creditCode: '92420000MA49A1234D',
    status: 1, statusName: '正常',
    remark: '连锁医疗美容机构',
    createTime: '2026-01-08T14:00:00', updateTime: '2026-03-19T09:30:00',
  },
  {
    id: 8, hospitalName: '杭州美莱医疗美容医院', hospitalCode: 'HOS-008',
    areaId: 330106, areaName: '西湖区', fullAreaName: '中国,浙江,杭州市,西湖区',
    hospitalLevel: 10, hospitalLevelName: '未定级',
    hospitalType: 11, hospitalTypeName: '美容医院',
    contact: '林经理', phone: '0571-88223333', email: 'hz@mylike.com',
    address: '杭州市西湖区莫干山路228号', creditCode: '91330100MA2B01234E',
    status: 1, statusName: '正常',
    remark: '洽谈中，预计下季度签约扩项',
    createTime: '2026-03-20T10:00:00', updateTime: '2026-03-25T15:00:00',
  },
]

const hospitals = ref<HospitalRecord[]>([...mockData])

const hospitalForm = ref<HospitalForm>({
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

// ========== 筛选 ==========
const filterSelects = [
  {
    modelKey: 'hospitalLevel',
    placeholder: '医院等级',
    options: levelOptions,
  },
  {
    modelKey: 'hospitalType',
    placeholder: '医院类型',
    options: typeOptions,
  },
  {
    modelKey: 'status',
    placeholder: '状态',
    options: [
      { label: '正常', value: 1 },
      { label: '停用', value: 0 },
    ],
  },
]

const onFilterChange = (key: string, value: any) => {
  if (key === 'hospitalLevel') filterHospitalLevel.value = value
  if (key === 'hospitalType') filterHospitalType.value = value
  if (key === 'status') filterStatus.value = value
}

// ========== 计算 ==========
const stats = computed(() => [
  {
    label: '医院总数',
    value: hospitals.value.length.toString(),
    icon: OfficeBuilding,
  },
  {
    label: '正常运营',
    value: hospitals.value.filter(h => h.status === 1).length.toString(),
    icon: CircleCheck,
  },
  {
    label: '已停用',
    value: hospitals.value.filter(h => h.status === 0).length.toString(),
    icon: OfficeBuilding,
  },
  {
    label: '本月新增',
    value: hospitals.value.filter(h => {
      const d = new Date(h.createTime)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    }).length.toString(),
    icon: Plus,
  },
])

const filteredHospitals = computed(() => {
  const s = searchText.value.trim().toLowerCase()
  return hospitals.value.filter((h) => {
    const matchSearch = !s
      || h.hospitalName.toLowerCase().includes(s)
      || h.hospitalCode.toLowerCase().includes(s)
      || h.contact.toLowerCase().includes(s)
    const matchLevel = filterHospitalLevel.value === undefined || h.hospitalLevel === filterHospitalLevel.value
    const matchType = filterHospitalType.value === undefined || h.hospitalType === filterHospitalType.value
    const matchStatus = filterStatus.value === undefined || h.status === filterStatus.value
    return matchSearch && matchLevel && matchType && matchStatus
  })
})

// ========== 工具函数 ==========
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '--'
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const getTypeStyle = (type: number | null | undefined) => {
  if (!type) return { bg: '#f1f5f9', text: '#94a3b8' }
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
    12: { bg: '#f1f5f9', text: '#94a3b8' },
  }
  return map[type] || { bg: '#f1f5f9', text: '#94a3b8' }
}

const getAvatarBg = (name: string): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#c71585', '#f08080', '#20b2aa']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getAvatarText = (name: string): string => {
  if (!name) return '?'
  return name.length >= 2 ? name.slice(0, 2) : name[0]
}

// ========== 方法 ==========
const loadData = () => {
  loading.value = false
  pageInfo.totalCount = filteredHospitals.value.length
  if (!selectedHospital.value && filteredHospitals.value.length > 0) {
    selectedHospital.value = filteredHospitals.value[0]
    tableRef.value?.setCurrentRow(filteredHospitals.value[0])
  }
}

const handleReset = () => {
  searchText.value = ''
  filterHospitalLevel.value = undefined
  filterHospitalType.value = undefined
  filterStatus.value = undefined
}

const currentChange = (val: number) => {
  pageInfo.currentPage = val
}

const handleCurrentChange = (row: HospitalRecord | null) => {
  selectedHospital.value = row
}

const getRowClassName = ({ row }: { row: HospitalRecord }) => {
  return selectedHospital.value?.id === row.id ? 'selected-row' : ''
}

const handleCommand = (command: HospitalCommand, row: HospitalRecord) => {
  switch (command) {
    case 'edit':
      handleEdit(row)
      break
    case 'view':
      handleView(row)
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
  editingHospital.value = null
  hospitalForm.value = {
    hospitalName: '',
    contact: '',
    phone: '',
    email: '',
    areaId: null,
    hospitalLevel: null,
    hospitalType: null,
    address: '',
    remark: '',
  }
  hospitalDialogVisible.value = true
}

const handleEdit = (hospital: HospitalRecord) => {
  editingHospital.value = hospital
  hospitalForm.value = {
    hospitalName: hospital.hospitalName,
    contact: hospital.contact,
    phone: hospital.phone,
    email: hospital.email || '',
    areaId: hospital.areaId,
    hospitalLevel: hospital.hospitalLevel,
    hospitalType: hospital.hospitalType,
    address: hospital.address || '',
    remark: hospital.remark || '',
  }
  hospitalDialogVisible.value = true
}

const handleView = (hospital: HospitalRecord) => {
  viewingHospital.value = hospital
  detailDialogVisible.value = true
}

const handleSaveHospital = async () => {
  if (!hospitalFormRef.value) return
  await hospitalFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (editingHospital.value) {
          const idx = hospitals.value.findIndex(h => h.id === editingHospital.value!.id)
          if (idx !== -1) {
            const levelItem = levelOptions.find(l => l.value === hospitalForm.value.hospitalLevel)
            const typeItem = typeOptions.find(t => t.value === hospitalForm.value.hospitalType)
            const areaItem = areaOptions.value.find(a => a.id === hospitalForm.value.areaId)
            hospitals.value[idx] = {
              ...hospitals.value[idx],
              hospitalName: hospitalForm.value.hospitalName,
              contact: hospitalForm.value.contact,
              phone: hospitalForm.value.phone,
              email: hospitalForm.value.email || null,
              areaId: hospitalForm.value.areaId || 0,
              hospitalLevel: hospitalForm.value.hospitalLevel,
              hospitalLevelName: levelItem?.label || null,
              hospitalType: hospitalForm.value.hospitalType,
              hospitalTypeName: typeItem?.label || null,
              address: hospitalForm.value.address || null,
              remark: hospitalForm.value.remark || null,
              updateTime: new Date().toISOString(),
            }
          }
          ElMessage.success('修改成功')
        } else {
          const newId = Math.max(...hospitals.value.map(h => h.id)) + 1
          const levelItem = levelOptions.find(l => l.value === hospitalForm.value.hospitalLevel)
          const typeItem = typeOptions.find(t => t.value === hospitalForm.value.hospitalType)
          const newHospital: HospitalRecord = {
            id: newId,
            hospitalCode: `HOS-${String(newId).padStart(3, '0')}`,
            hospitalName: hospitalForm.value.hospitalName,
            contact: hospitalForm.value.contact,
            phone: hospitalForm.value.phone,
            email: hospitalForm.value.email || null,
            areaId: hospitalForm.value.areaId || 0,
            areaName: '',
            fullAreaName: '',
            hospitalLevel: hospitalForm.value.hospitalLevel,
            hospitalLevelName: levelItem?.label || null,
            hospitalType: hospitalForm.value.hospitalType,
            hospitalTypeName: typeItem?.label || null,
            address: hospitalForm.value.address || null,
            creditCode: null,
            status: 1,
            statusName: '正常',
            remark: hospitalForm.value.remark || null,
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString(),
          }
          hospitals.value.unshift(newHospital)
          ElMessage.success('创建成功')
        }
        hospitalDialogVisible.value = false
        loadData()
      } catch {
        // error handled by interceptor
      }
    }
  })
}

const handleDelete = async (hospital: HospitalRecord) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除医院「${hospital.hospitalName}」吗？删除后不可恢复。`,
      '提示',
      { type: 'error', customClass: 'auth-confirm-dialog auth-confirm-dialog--danger' }
    )
    hospitals.value = hospitals.value.filter(h => h.id !== hospital.id)
    ElMessage.success('删除成功')
    if (selectedHospital.value?.id === hospital.id) {
      const remaining = filteredHospitals.value.filter(h => h.id !== hospital.id)
      selectedHospital.value = remaining[0] || null
      if (remaining[0]) {
        tableRef.value?.setCurrentRow(remaining[0])
      }
    }
    loadData()
  } catch {
    // user cancel
  }
}

const handleToggleStatus = async (hospital: HospitalRecord) => {
  const newStatus = hospital.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '停用'}医院「${hospital.hospitalName}」吗？`,
      '提示',
      { type: 'warning', customClass: 'auth-confirm-dialog' }
    )
    const idx = hospitals.value.findIndex(h => h.id === hospital.id)
    if (idx !== -1) {
      hospitals.value[idx] = {
        ...hospitals.value[idx],
        status: newStatus,
        statusName: newStatus === 1 ? '正常' : '停用',
        updateTime: new Date().toISOString(),
      }
    }
    ElMessage.success(`${newStatus === 1 ? '启用' : '停用'}成功`)
    loadData()
  } catch {
    // user cancel
  }
}

// ========== 校验规则 ==========
const hospitalRules: FormRules = {
  hospitalName: [{ required: true, message: '请输入医院名称', trigger: 'blur' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^[\d\-]+$/, message: '电话号码格式不正确', trigger: 'blur' },
  ],
  areaId: [{ required: true, message: '请选择所属地区', trigger: 'change' }],
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use '@/assets/style/authCommon.scss' as *;

// ── Hospital 特有样式 ──
.hospital-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  .hospital-avatar {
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

  .hospital-detail {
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

// ── 详情弹窗内部样式 ──
.hospital-detail-dialog-shell {
  padding: 4px 0;
}

.detail-section {
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
}

.detail-section-title {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.detail-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;

  &.full-width {
    grid-column: 1 / -1;
  }
}

.detail-label {
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  letter-spacing: 0.02em;
}

.detail-value {
  font-size: 13px;
  color: #111827;
  font-weight: 500;

  &.strong {
    font-weight: 700;
  }

  &.mono {
    font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
    font-size: 12px;
    color: #6b7280;
  }
}
</style>
