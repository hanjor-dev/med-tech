<template>
  <div class="registration-certificate">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchParam">
        <el-form-item label="注册证号">
          <el-input v-model="searchParam.certNo" placeholder="请输入注册证号" clearable />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="searchParam.name" placeholder="请输入产品名称" clearable />
        </el-form-item>
        <el-form-item label="产品分类">
          <el-select v-model="searchParam.categoryId" placeholder="请选择分类" clearable>
            <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchParam.status" placeholder="请选择状态" clearable>
            <el-option label="有效" value="valid" />
            <el-option label="过期" value="expired" />
            <el-option label="注销" value="cancelled" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="openDialog('add')">新增注册证</el-button>
    </div>

    <!-- 表格 -->
    <div class="table-content">
      <el-table :data="tableData" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="certNo" label="注册证号" width="180" />
        <el-table-column prop="name" label="产品名称" min-width="200" />
        <el-table-column prop="categoryName" label="产品分类" width="120" />
        <el-table-column prop="specification" label="规格型号" width="150" />
        <el-table-column prop="manufacturer" label="生产企业" min-width="200" />
        <el-table-column prop="validUntil" label="有效期至" width="120" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog('edit', row)">编辑</el-button>
            <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" :width="dialogWidth" @modal-close="close" @modal-confirm="confirm">
      <template #default>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="注册证号" prop="certNo">
                <el-input v-model="form.certNo" placeholder="请输入注册证号" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="产品名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入产品名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="产品分类" prop="categoryId">
                <el-select v-model="form.categoryId" placeholder="请选择分类">
                  <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="规格型号" prop="specification">
                <el-input v-model="form.specification" placeholder="请输入规格型号" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="生产企业" prop="manufacturer">
                <el-input v-model="form.manufacturer" placeholder="请输入生产企业名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="生产地址">
                <el-input v-model="form.manufacturerAddress" placeholder="请输入生产地址" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="有效期开始" prop="validFrom">
                <el-date-picker v-model="form.validFrom" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="有效期至" prop="validUntil">
                <el-date-picker v-model="form.validUntil" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="注册代理">
                <el-input v-model="form.agent" placeholder="请输入注册代理" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态" prop="status">
                <el-select v-model="form.status" placeholder="请选择状态">
                  <el-option label="有效" value="valid" />
                  <el-option label="过期" value="expired" />
                  <el-option label="注销" value="cancelled" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="适用范围">
                <el-input v-model="form.scope" type="textarea" :rows="2" placeholder="请输入适用范围" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" clearable />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>
    </DialogModal>

    <!-- 详情弹窗 -->
    <DialogModal :visible.sync="detailDialogVisible" title="注册证详情" width="700px" @modal-close="detailDialogVisible = false">
      <template #default>
        <div class="detail-content">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="注册证号">{{ currentRow?.certNo }}</el-descriptions-item>
            <el-descriptions-item label="产品名称">{{ currentRow?.name }}</el-descriptions-item>
            <el-descriptions-item label="产品分类">{{ currentRow?.categoryName }}</el-descriptions-item>
            <el-descriptions-item label="规格型号">{{ currentRow?.specification }}</el-descriptions-item>
            <el-descriptions-item label="生产企业" :span="2">{{ currentRow?.manufacturer }}</el-descriptions-item>
            <el-descriptions-item label="生产地址" :span="2">{{ currentRow?.manufacturerAddress }}</el-descriptions-item>
            <el-descriptions-item label="注册代理">{{ currentRow?.agent }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentRow?.status)" size="small">{{ getStatusText(currentRow?.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="有效期">{{ currentRow?.validFrom }} 至 {{ currentRow?.validUntil }}</el-descriptions-item>
            <el-descriptions-item label="适用范围" :span="2">{{ currentRow?.scope }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ currentRow?.remark }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </template>
    </DialogModal>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  certNo: '',
  name: '',
  categoryId: '',
  status: '',
});

// 产品分类选项
const categoryOptions = ref([
  { id: 'C001', name: '手术支架', code: 'SURGICAL_STENT' },
  { id: 'C002', name: '骨科植入物', code: 'ORTHOPEDIC_IMPLANT' },
  { id: 'C003', name: '挡板/护板', code: 'SHIELD_PLATE' },
  { id: 'C004', name: '穿刺器械', code: 'PUNCTURE' },
  { id: 'C005', name: '吻合器', code: 'STAPLING' },
  { id: 'C006', name: '缝合器', code: 'SUTURING' },
  { id: 'C007', name: '导管/引流管', code: 'CATHETER' },
  { id: 'C008', name: '内固定物', code: 'INTERNAL_FIXATION' },
  { id: 'C009', name: '外固定物', code: 'EXTERNAL_FIXATION' },
  { id: 'C010', name: '人工关节', code: 'JOINT_PROSTHESIS' },
  { id: 'C011', name: '脊柱植入物', code: 'SPINE_IMPLANT' },
  { id: 'C012', name: '钛网/钛板', code: 'TITANIUM' },
  { id: 'C013', name: '螺钉/螺栓', code: 'SCREW_BOLT' },
  { id: 'C014', name: '钢丝/钢缆', code: 'WIRE_CABLE' },
  { id: 'C015', name: '其他耗材', code: 'OTHER_CONSUMABLE' },
]);

// 表格数据
const tableData = ref([
  { id: 'RC001', certNo: '国械注进20243150012', name: '锁定型金属接骨板系统', categoryId: 'C001', categoryName: '手术支架', specification: '直型/锁定孔6-14孔', manufacturer: '美国史赛克医疗器材公司', manufacturerAddress: '美国密歇根州卡拉马祖市', agent: '北京美迪德医疗器械有限公司', validFrom: '2024-01-01', validUntil: '2029-01-01', status: 'valid', scope: '用于骨折内固定', remark: '' },
  { id: 'RC002', certNo: '国械注进20243150013', name: '钛合金颈椎前路钢板', categoryId: 'C012', categoryName: '钛网/钛板', specification: 'CSLP-AN-30~70mm', manufacturer: '强生(上海)医疗器材有限公司', manufacturerAddress: '上海市浦东新区牛顿路', agent: '强生(上海)医疗器材有限公司', validFrom: '2024-02-01', validUntil: '2028-02-01', status: 'valid', scope: '颈椎前路减压融合内固定', remark: '' },
  { id: 'RC003', certNo: '国械注进20233150008', name: '自锁定中空螺钉系统', categoryId: 'C013', categoryName: '螺钉/螺栓', specification: '直径3.5-7.5mm', manufacturer: '瑞士辛迪思医疗器械公司', manufacturerAddress: '瑞士卢塞恩', agent: '上海微创医疗器械有限公司', validFrom: '2023-06-01', validUntil: '2028-06-01', status: 'valid', scope: '四肢骨折内固定', remark: '' },
  { id: 'RC004', certNo: '国械注进20223150021', name: '脊柱后路钉棒系统', categoryId: 'C011', categoryName: '脊柱植入物', specification: '直径5.5-6.0mm，长度30-80mm', manufacturer: '美敦力(上海)管理有限公司', manufacturerAddress: '上海市浦东新区张江高科技园区', agent: '美敦力(上海)管理有限公司', validFrom: '2022-08-01', validUntil: '2027-08-01', status: 'valid', scope: '脊柱侧弯矫正、椎体骨折内固定', remark: '' },
  { id: 'RC005', certNo: '国械注进20213150034', name: '髋关节假体(骨水泥型)', categoryId: 'C010', categoryName: '人工关节', specification: '柄长120-220mm', manufacturer: '德国拜尔医疗股份公司', manufacturerAddress: '德国柏林', agent: '北京纳通科技集团有限公司', validFrom: '2021-11-01', validUntil: '2026-11-01', status: 'valid', scope: '髋关节初次置换及翻修', remark: '' },
  { id: 'RC006', certNo: '国械注进20203150045', name: '可吸收止血挡板', categoryId: 'C003', categoryName: '挡板/护板', specification: '50×70mm、70×100mm', manufacturer: '强生(上海)医疗器材有限公司', manufacturerAddress: '上海市浦东新区牛顿路', agent: '强生(上海)医疗器材有限公司', validFrom: '2020-05-01', validUntil: '2025-05-01', status: 'expired', scope: '神经外科手术中硬脑膜保护', remark: '' },
  { id: 'RC007', certNo: '国械注进20223150056', name: '一次性使用皮肤缝合器', categoryId: 'C006', categoryName: '缝合器', specification: '35W/45W/55W', manufacturer: '美国泰科医疗有限公司', manufacturerAddress: '美国加利福尼亚州', agent: '上海康德莱医疗器械股份有限公司', validFrom: '2022-03-01', validUntil: '2027-03-01', status: 'valid', scope: '皮肤切口缝合', remark: '' },
  { id: 'RC008', certNo: '国械注进20233150067', name: '膝关节假体(CR型)', categoryId: 'C010', categoryName: '人工关节', specification: '股骨组件XS-XL', manufacturer: '瑞士捷迈邦美医疗有限公司', manufacturerAddress: '瑞士苏黎世', agent: '北京威联德骨科技术有限公司', validFrom: '2023-09-01', validUntil: '2028-09-01', status: 'valid', scope: '膝关节单髁置换', remark: '' },
  { id: 'RC009', certNo: '国械注进20213150078', name: '椎间融合器(PEEK)', categoryId: 'C011', categoryName: '脊柱植入物', specification: '高度8-16mm，宽度12-16mm', manufacturer: '美敦力(上海)管理有限公司', manufacturerAddress: '上海市浦东新区张江高科技园区', agent: '美敦力(上海)管理有限公司', validFrom: '2021-04-01', validUntil: '2026-04-01', status: 'valid', scope: '颈椎/腰椎椎间融合', remark: '' },
  { id: 'RC010', certNo: '国械注进20203150089', name: '一次性使用穿刺器', categoryId: 'C004', categoryName: '穿刺器械', specification: '5mm/10mm/12mm/15mm', manufacturer: '日本奥林巴斯医疗株式会社', manufacturerAddress: '日本东京', agent: '奥林巴斯(北京)销售服务有限公司', validFrom: '2020-07-01', validUntil: '2025-07-01', status: 'expired', scope: '腹腔镜手术建立通道', remark: '' },
]);

// 弹窗相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增注册证');
const dialogWidth = ref('60%');
const formRef = ref();
const isEdit = ref(false);

const categoryDialogVisible = ref(false);
const newCategoryName = ref('');

const detailDialogVisible = ref(false);
const currentRow = ref<any>(null);

const form = reactive({
  certNo: '',
  name: '',
  categoryId: '',
  specification: '',
  manufacturer: '',
  manufacturerAddress: '',
  agent: '',
  validFrom: '',
  validUntil: '',
  status: 'valid',
  scope: '',
  remark: '',
});

const rules = reactive({
  certNo: [
    { required: true, message: '请输入注册证号', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入产品名称', trigger: 'blur' },
  ],
  categoryId: [
    { required: true, message: '请选择产品分类', trigger: 'change' },
  ],
  manufacturer: [
    { required: true, message: '请输入生产企业', trigger: 'blur' },
  ],
  validUntil: [
    { required: true, message: '请选择有效期至', trigger: 'change' },
  ],
});

const getStatusType = (status: string) => {
  switch (status) {
    case 'valid': return 'success';
    case 'expired': return 'danger';
    case 'cancelled': return 'info';
    default: return 'info';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'valid': return '有效';
    case 'expired': return '过期';
    case 'cancelled': return '注销';
    default: return status;
  }
};

const openDialog = (type: string, row?: any) => {
  if (type === 'add') {
    isEdit.value = false;
    dialogTitle.value = '新增注册证';
    resetForm();
  } else {
    isEdit.value = true;
    dialogTitle.value = '编辑注册证';
    Object.assign(form, row);
  }
  dialogVisible.value = true;
};

const viewDetail = (row: any) => {
  currentRow.value = row;
  detailDialogVisible.value = true;
};

const openCategoryDialog = () => {
  categoryDialogVisible.value = true;
};

const addCategory = () => {
  if (!newCategoryName.value) return;
  const newId = 'C' + String(categoryOptions.value.length + 1).padStart(3, '0');
  categoryOptions.value.push({
    id: newId,
    name: newCategoryName.value,
    code: newCategoryName.value.toUpperCase().replace(/\s+/g, '_'),
  });
  newCategoryName.value = '';
};

const editCategoryName = (row: any, index: number) => {
  // 实际应用中应弹出编辑框
  console.log('编辑分类', row, index);
};

const deleteCategory = (row: any, index: number) => {
  categoryOptions.value.splice(index, 1);
};

const handleDelete = (row: any) => {
  console.log('删除:', row);
};

const close = () => {
  dialogVisible.value = false;
  resetForm();
};

const confirm = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      console.log('提交表单数据:', form);
      dialogVisible.value = false;
      resetForm();
    }
  });
};

const resetForm = () => {
  form.certNo = '';
  form.name = '';
  form.categoryId = '';
  form.specification = '';
  form.manufacturer = '';
  form.manufacturerAddress = '';
  form.agent = '';
  form.validFrom = '';
  form.validUntil = '';
  form.status = 'valid';
  form.scope = '';
  form.remark = '';
};
</script>

<style lang="scss" scoped>
.registration-certificate {
  padding: 16px;
  .search-bar {
    margin-bottom: 16px;
  }
  .action-bar {
    margin-bottom: 16px;
  }
  .table-content {
    margin-bottom: 60px;
  }
}

.category-manage {
  .category-add {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }
  .category-list {
    max-height: 400px;
    overflow-y: auto;
  }
}

.detail-content {
  padding: 0 8px;
}
</style>
