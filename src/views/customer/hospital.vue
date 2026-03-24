<template>
  <div class="hospital-customer">
    <div class="search-bar">
      <el-form :inline="true" :model="searchParam">
        <el-form-item label="医院名称">
          <el-input v-model="searchParam.name" placeholder="请输入医院名称" clearable />
        </el-form-item>
        <el-form-item label="医院类型">
          <el-select v-model="searchParam.type" placeholder="请选择类型" clearable>
            <el-option label="三甲医院" value="gradeA" />
            <el-option label="三乙医院" value="gradeB" />
            <el-option label="二甲医院" value="gradeC" />
            <el-option label="二乙医院" value="gradeD" />
            <el-option label="专科医院" value="specialized" />
            <el-option label="私立医院" value="private" />
          </el-select>
        </el-form-item>
        <el-form-item label="所在地区">
          <el-cascader v-model="searchParam.region" :options="regionOptions" placeholder="请选择地区" clearable />
        </el-form-item>
        <el-form-item label="合作状态">
          <el-select v-model="searchParam.coopStatus" placeholder="请选择状态" clearable>
            <el-option label="已合作" value="active" />
            <el-option label="洽谈中" value="negotiating" />
            <el-option label="已终止" value="terminated" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <div class="action-bar">
      <el-button type="primary" @click="openDialog('add')">新增医院</el-button>
      <el-button @click="exportData">导出数据</el-button>
    </div>

    <div class="table-content">
      <el-table :data="tableData" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="code" label="医院编码" width="130" />
        <el-table-column prop="name" label="医院名称" min-width="200" />
        <el-table-column prop="typeName" label="医院类型" width="100" />
        <el-table-column prop="level" label="等级" width="80" />
        <el-table-column prop="regionFull" label="所在地区" width="150" />
        <el-table-column prop="deptCount" label="科室数" width="80" align="center" />
        <el-table-column prop="doctorCount" label="医生数" width="80" align="center" />
        <el-table-column prop="coopStatus" label="合作状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getCoopStatusType(row.coopStatus)" size="small">
              {{ getCoopStatusText(row.coopStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contact" label="联系电话" width="120" />
        <el-table-column prop="manager" label="客户经理" width="100" />
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog('edit', row)">编辑</el-button>
            <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
            <el-button type="danger" link @click="deleteRow(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" width="700px" @modal-close="closeDialog" @modal-confirm="confirm">
      <template #default>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="医院名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入医院名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="医院类型" prop="type">
                <el-select v-model="form.type" placeholder="请选择类型">
                  <el-option label="三甲医院" value="gradeA" />
                  <el-option label="三乙医院" value="gradeB" />
                  <el-option label="二甲医院" value="gradeC" />
                  <el-option label="二乙医院" value="gradeD" />
                  <el-option label="专科医院" value="specialized" />
                  <el-option label="私立医院" value="private" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="医院等级">
                <el-select v-model="form.level" placeholder="请选择等级">
                  <el-option label="三级甲等" value="三级甲等" />
                  <el-option label="三级乙等" value="三级乙等" />
                  <el-option label="二级甲等" value="二级甲等" />
                  <el-option label="二级乙等" value="二级乙等" />
                  <el-option label="一级" value="一级" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="contact">
                <el-input v-model="form.contact" placeholder="请输入联系电话" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所在省份">
                <el-input v-model="form.province" placeholder="请输入省份" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所在城市">
                <el-input v-model="form.city" placeholder="请输入城市" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="详细地址">
                <el-input v-model="form.address" placeholder="请输入详细地址" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="客户经理">
                <el-select v-model="form.managerId" placeholder="请选择客户经理">
                  <el-option v-for="m in managerOptions" :key="m.id" :label="m.name" :value="m.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="合作状态">
                <el-select v-model="form.coopStatus" placeholder="请选择状态">
                  <el-option label="已合作" value="active" />
                  <el-option label="洽谈中" value="negotiating" />
                  <el-option label="已终止" value="terminated" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="合作日期">
                <el-date-picker v-model="form.coopDate" type="date" placeholder="请选择合作日期" value-format="YYYY-MM-DD" />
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
    <DialogModal :visible.sync="detailDialogVisible" title="医院详情" width="800px" @modal-close="detailDialogVisible = false">
      <template #default>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="医院编码">{{ currentRow?.code }}</el-descriptions-item>
          <el-descriptions-item label="医院名称">{{ currentRow?.name }}</el-descriptions-item>
          <el-descriptions-item label="医院类型">{{ currentRow?.typeName }}</el-descriptions-item>
          <el-descriptions-item label="医院等级">{{ currentRow?.level }}</el-descriptions-item>
          <el-descriptions-item label="所在地区">{{ currentRow?.regionFull }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentRow?.contact }}</el-descriptions-item>
          <el-descriptions-item label="详细地址" :span="2">{{ currentRow?.address }}</el-descriptions-item>
          <el-descriptions-item label="合作状态">
            <el-tag :type="getCoopStatusType(currentRow?.coopStatus)" size="small">
              {{ getCoopStatusText(currentRow?.coopStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="合作日期">{{ currentRow?.coopDate }}</el-descriptions-item>
          <el-descriptions-item label="客户经理">{{ currentRow?.manager }}</el-descriptions-item>
          <el-descriptions-item label="科室数量">{{ currentRow?.deptCount }}</el-descriptions-item>
          <el-descriptions-item label="医生数量">{{ currentRow?.doctorCount }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentRow?.remark }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </DialogModal>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  name: '',
  type: '',
  region: [] as string[],
  coopStatus: '',
});

const regionOptions = [
  { value: 'beijing', label: '北京市', children: [{ value: 'dongcheng', label: '东城区' }, { value: 'xicheng', label: '西城区' }] },
  { value: 'shanghai', label: '上海市', children: [{ value: 'huangpu', label: '黄浦区' }, { value: 'xuhui', label: '徐汇区' }] },
  { value: 'guangdong', label: '广东省', children: [{ value: 'guangzhou', label: '广州市' }, { value: 'shenzhen', label: '深圳市' }] },
  { value: 'zhejiang', label: '浙江省', children: [{ value: 'hangzhou', label: '杭州市' }, { value: 'ningbo', label: '宁波市' }] },
  { value: 'sichuan', label: '四川省', children: [{ value: 'chengdu', label: '成都市' }, { value: 'mianyang', label: '绵阳市' }] },
  { value: 'jiangsu', label: '江苏省', children: [{ value: 'nanjing', label: '南京市' }, { value: 'suzhou', label: '苏州市' }] },
];

const managerOptions = ref([
  { id: 'M001', name: '张伟' },
  { id: 'M002', name: '李娜' },
  { id: 'M003', name: '王芳' },
  { id: 'M004', name: '刘洋' },
  { id: 'M005', name: '陈静' },
]);

interface Hospital {
  id: string;
  code: string;
  name: string;
  type: string;
  typeName: string;
  level: string;
  province: string;
  city: string;
  regionFull: string;
  address: string;
  contact: string;
  managerId: string;
  manager: string;
  coopStatus: string;
  coopDate: string;
  deptCount: number;
  doctorCount: number;
  remark: string;
  createTime: string;
}

const tableData = ref<Hospital[]>([
  { id: 'H001', code: 'H2024001', name: '北京协和医院', type: 'gradeA', typeName: '三甲医院', level: '三级甲等', province: '北京市', city: '北京市', regionFull: '北京市-东城区', address: '东城区东单北大街1号', contact: '010-65296114', managerId: 'M001', manager: '张伟', coopStatus: 'active', coopDate: '2023-01-15', deptCount: 45, doctorCount: 320, remark: '国内顶级医院，重点合作客户', createTime: '2023-01-15' },
  { id: 'H002', code: 'H2024002', name: '上海第九人民医院', type: 'gradeA', typeName: '三甲医院', level: '三级甲等', province: '上海市', city: '上海市', regionFull: '上海市-黄浦区', address: '黄浦区制造局路639号', contact: '021-23271699', managerId: 'M002', manager: '李娜', coopStatus: 'active', coopDate: '2023-03-20', deptCount: 38, doctorCount: 280, remark: '整形修复权威医院', createTime: '2023-03-20' },
  { id: 'H003', code: 'H2024003', name: '广州华美医疗美容医院', type: 'private', typeName: '私立医院', level: '-', province: '广东省', city: '广州市', regionFull: '广东省-广州市', address: '天河区黄埔大道西108号', contact: '020-38899999', managerId: 'M003', manager: '王芳', coopStatus: 'active', coopDate: '2023-05-10', deptCount: 12, doctorCount: 45, remark: '连锁医疗美容机构', createTime: '2023-05-10' },
  { id: 'H004', code: 'H2024004', name: '成都华西医院', type: 'gradeA', typeName: '三甲医院', level: '三级甲等', province: '四川省', city: '成都市', regionFull: '四川省-成都市', address: '武侯区国学巷37号', contact: '028-85422114', managerId: 'M001', manager: '张伟', coopStatus: 'active', coopDate: '2023-02-28', deptCount: 52, doctorCount: 350, remark: '西部地区顶级医院', createTime: '2023-02-28' },
  { id: 'H005', code: 'H2024005', name: '杭州美莱医疗美容医院', type: 'private', typeName: '私立医院', level: '-', province: '浙江省', city: '杭州市', regionFull: '浙江省-杭州市', address: '西湖区莫干山路228号', contact: '0571-88223333', managerId: 'M004', manager: '刘洋', coopStatus: 'negotiating', coopDate: '', deptCount: 8, doctorCount: 28, remark: '洽谈中，预计下季度签约', createTime: '2024-01-05' },
  { id: 'H006', code: 'H2024006', name: '深圳鹏爱医疗美容医院', type: 'private', typeName: '私立医院', level: '-', province: '广东省', city: '深圳市', regionFull: '广东省-深圳市', address: '南山区南山大道1122号', contact: '0755-26608888', managerId: 'M005', manager: '陈静', coopStatus: 'terminated', coopDate: '2022-06-15', deptCount: 10, doctorCount: 35, remark: '合作已终止', createTime: '2022-06-15' },
  { id: 'H007', code: 'H2024007', name: '南京鼓楼医院', type: 'gradeA', typeName: '三甲医院', level: '三级甲等', province: '江苏省', city: '南京市', regionFull: '江苏省-南京市', address: '鼓楼区中山路321号', contact: '025-83106666', managerId: 'M002', manager: '李娜', coopStatus: 'active', coopDate: '2023-08-01', deptCount: 42, doctorCount: 290, remark: '', createTime: '2023-08-01' },
  { id: 'H008', code: 'H2024008', name: '武汉五洲莱美整形医院', type: 'specialized', typeName: '专科医院', level: '-', province: '湖北省', city: '武汉市', regionFull: '湖北省-武汉市', address: '洪山区珞喻路88号', contact: '027-87659999', managerId: 'M003', manager: '王芳', coopStatus: 'active', coopDate: '2023-09-15', deptCount: 6, doctorCount: 22, remark: '连锁医疗美容机构', createTime: '2023-09-15' },
]);

const dialogVisible = ref(false);
const detailDialogVisible = ref(false);
const dialogTitle = ref('新增医院');
const formRef = ref();
const currentRow = ref<Hospital>();

const form = reactive({
  name: '',
  type: '',
  level: '',
  province: '',
  city: '',
  address: '',
  contact: '',
  managerId: '',
  coopStatus: 'negotiating',
  coopDate: '',
  remark: '',
});

const rules = reactive({
  name: [{ required: true, message: '请输入医院名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择医院类型', trigger: 'change' }],
  contact: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
});

const getCoopStatusType = (status: string) => {
  const map: Record<string, string> = {
    active: 'success',
    negotiating: 'warning',
    terminated: 'info',
  };
  return map[status] || 'info';
};

const getCoopStatusText = (status: string) => {
  const map: Record<string, string> = {
    active: '已合作',
    negotiating: '洽谈中',
    terminated: '已终止',
  };
  return map[status] || status;
};

const openDialog = (type: string, row?: Hospital) => {
  if (type === 'add') {
    dialogTitle.value = '新增医院';
    resetForm();
  } else {
    dialogTitle.value = '编辑医院';
    Object.assign(form, {
      name: row?.name,
      type: row?.type,
      level: row?.level,
      province: row?.province,
      city: row?.city,
      address: row?.address,
      contact: row?.contact,
      managerId: row?.managerId,
      coopStatus: row?.coopStatus,
      coopDate: row?.coopDate,
      remark: row?.remark,
    });
  }
  dialogVisible.value = true;
};

const closeDialog = () => {
  dialogVisible.value = false;
  resetForm();
};

const confirm = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      console.log('提交医院数据:', form);
      dialogVisible.value = false;
      resetForm();
    }
  });
};

const resetForm = () => {
  form.name = '';
  form.type = '';
  form.level = '';
  form.province = '';
  form.city = '';
  form.address = '';
  form.contact = '';
  form.managerId = '';
  form.coopStatus = 'negotiating';
  form.coopDate = '';
  form.remark = '';
};

const viewDetail = (row: Hospital) => {
  currentRow.value = row;
  detailDialogVisible.value = true;
};

const deleteRow = (row: Hospital) => {
  console.log('删除医院:', row);
};

const exportData = () => {
  console.log('导出数据');
};
</script>

<style lang="scss" scoped>
.hospital-customer {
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
</style>
