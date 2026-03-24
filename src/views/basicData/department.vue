<template>
  <list-template :func="getDepartmentList" :searchParam="searchParam">
    <template #search>
      <el-form :inline="true" :model="searchParam">
        <el-space>
          <el-form-item label="所属机构">
            <el-select v-model="searchParam.orgId" placeholder="请选择所属机构" clearable>
              <el-option v-for="org in orgList" :key="org.id" :label="org.name" :value="org.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="部门名称">
            <el-input v-model="searchParam.name" placeholder="请输入部门名称" clearable />
          </el-form-item>
        </el-space>
      </el-form>
    </template>
    <template #default>
      <el-button type="primary" @click="dialogVisible = true">新增部门</el-button>
    </template>
    <template #table="{ list }">
      <el-table :data="list" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="id" label="ID" width="120" />
        <el-table-column prop="code" label="部门编码" />
        <el-table-column prop="name" label="部门名称" />
        <el-table-column prop="orgName" label="所属机构" />
        <el-table-column prop="manager" label="部门负责人" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>
  </list-template>
  <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" :width="dialogWidth" @modal-close="close" @modal-confirm="confirm">
    <template #default>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入部门名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门编码" prop="code">
              <el-input v-model="form.code" placeholder="系统自动生成" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属机构" prop="orgId">
              <el-select v-model="form.orgId" placeholder="请选择所属机构" clearable>
                <el-option v-for="org in orgList" :key="org.id" :label="org.name" :value="org.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门负责人" prop="manager">
              <el-input v-model="form.manager" placeholder="请输入部门负责人" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注说明" prop="remark">
              <el-input v-model="form.remark" placeholder="请输入备注说明" type="textarea" clearable />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </template>
  </DialogModal>
</template>
<script lang="ts" setup>
import { reactive, ref } from 'vue';
import listTemplate from '../components/listTemplate.vue';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  name: '',
  orgId: '',
})

const dialogVisible = ref(false);
const dialogTitle = ref('新增部门');
const dialogWidth = ref('50%');
const formRef = ref();
let editingId = ref<string | null>(null);

const handleEdit = (row: any) => {
  editingId.value = row.id;
  Object.assign(form, row);
  dialogTitle.value = '编辑部门';
  dialogVisible.value = true;
};

const handleDelete = (row: any) => {
  console.log('删除:', row);
};

const close = () => {
  dialogVisible.value = false;
  editingId.value = null;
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
  form.name = '';
  form.code = '';
  form.orgId = '';
  form.manager = '';
  form.remark = '';
};

const form = reactive({
  name: '',
  code: '',
  orgId: '',
  manager: '',
  remark: ''
})

const rules = reactive({
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
  ],
  orgId: [
    { required: true, message: '请选择所属机构', trigger: 'change' },
  ],
})

// 机构列表
const orgList = ref([
  { id: 'ORG001', name: '北京协和医院' },
  { id: 'ORG002', name: '上海九院' },
  { id: 'ORG003', name: '广州华美医疗美容医院' },
  { id: 'ORG004', name: '成都华西医院' },
  { id: 'ORG005', name: '杭州美莱医疗美容医院' },
  { id: 'ORG006', name: '深圳鹏爱医疗美容医院' },
  { id: 'ORG007', name: '武汉五洲莱美整形医院' },
  { id: 'ORG008', name: '南京鼓楼医院' },
  { id: 'ORG009', name: '华东医药股份有限公司' },
  { id: 'ORG010', name: '国药控股股份有限公司' },
]);

interface Department {
  id: string;
  code: string;
  name: string;
  orgId: string;
  orgName: string;
  manager: string;
  remark: string;
  createTime: string;
}

const mockDepartments: Department[] = [
  // 北京协和医院
  { id: 'DEPT001', code: 'PUMCH-PS', name: '整形外科', orgId: 'ORG001', orgName: '北京协和医院', manager: '龙笑', remark: '国家重点科室，整形美容修复', createTime: '2024-01-05 09:00:00' },
  { id: 'DEPT002', code: 'PUMCH-SK', name: '皮肤科', orgId: 'ORG001', orgName: '北京协和医院', manager: '刘跃华', remark: '皮肤疾病诊疗与激光美容', createTime: '2024-01-05 09:10:00' },
  { id: 'DEPT003', code: 'PUMCH-OPT', name: '眼科', orgId: 'ORG001', orgName: '北京协和医院', manager: '李辉', remark: '眼整形与眼眶病', createTime: '2024-01-05 09:20:00' },

  // 上海九院
  { id: 'DEPT004', code: '9H-PL', name: '整复外科', orgId: 'ORG002', orgName: '上海九院', manager: '李青峰', remark: '国内整形修复重建权威', createTime: '2024-01-06 10:30:00' },
  { id: 'DEPT005', code: '9H-OB', name: '口腔颌面外科', orgId: 'ORG002', orgName: '上海九院', manager: '沈国芳', remark: '颌面整形与正颌外科', createTime: '2024-01-06 10:40:00' },
  { id: 'DEPT006', code: '9H-DERM', name: '皮肤科', orgId: 'ORG002', orgName: '上海九院', manager: '徐慧', remark: '激光美容与注射微整', createTime: '2024-01-06 10:50:00' },

  // 广州华美
  { id: 'DEPT007', code: 'GZHM-PS', name: '美容外科', orgId: 'ORG003', orgName: '广州华美医疗美容医院', manager: '高建华', remark: '眼鼻胸整形', createTime: '2024-01-07 14:20:00' },
  { id: 'DEPT008', code: 'GZHM-NS', name: '美容皮肤科', orgId: 'ORG003', orgName: '广州华美医疗美容医院', manager: '李伟', remark: '激光祛斑、嫩肤脱毛', createTime: '2024-01-07 14:30:00' },
  { id: 'DEPT009', code: 'GZHM-INJ', name: '注射美容科', orgId: 'ORG003', orgName: '广州华美医疗美容医院', manager: '张晨', remark: '玻尿酸、肉毒素注射', createTime: '2024-01-07 14:40:00' },

  

  
];

const getDepartmentList = (params: any) => {
  return new Promise<{ records: Department[]; total: number; current: number }>((resolve) => {
    let filtered = [...mockDepartments];
    if (params.orgId) {
      filtered = filtered.filter(item => item.orgId === params.orgId);
    }
    if (params.name) {
      filtered = filtered.filter(item => item.name.includes(params.name));
    }
    setTimeout(() => {
      resolve({
        records: filtered,
        total: filtered.length,
        current: 1,
      });
    }, 300);
  });
};
</script>
