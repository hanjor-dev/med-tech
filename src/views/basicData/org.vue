<template>
  <list-template :func="getOrgList" :searchParam="searchParam">
    <template #search>
      <el-form :inline="true" :model="searchParam">
        <el-space>
          <el-form-item label="机构名称">
            <el-input v-model="searchParam.name" placeholder="请输入机构名称" clearable />
          </el-form-item>
          <el-form-item label="机构类型">
            <el-select v-model="searchParam.type" placeholder="请选择机构类型" style="width: 200px" clearable>
              <el-option label="全部" value="" />
              <el-option label="医疗机构" value="medical" />
              <el-option label="经销商" value="dealer" />
            </el-select>
          </el-form-item>
        </el-space>
      </el-form>
    </template>
    <template #default>
      <el-button type="primary" @click="dialogVisible = true">新增机构</el-button>
    </template>
    <template #table="{ list }">
      <el-table :data="list" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="id" label="ID" width="120" />
        <el-table-column prop="name" label="机构名称" />
        <el-table-column prop="typeName" label="机构类型" />
        <el-table-column prop="region" label="所属地区" />
        <el-table-column prop="contact" label="联系人" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="statusName" label="状态" />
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
        <!-- 机构基础信息 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="机构名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入机构名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机构类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择机构类型" clearable>
                <el-option label="经销商" value="dealer" />
                <el-option label="医疗机构" value="medical" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属地区" prop="region">
              <el-input v-model="form.region" placeholder="请输入所属地区" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="详细地址" prop="address">
              <el-input v-model="form.address" placeholder="请输入详细地址" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 联系信息 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="form.contact" placeholder="请输入联系人" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入联系邮箱" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮政编码" prop="zipCode">
              <el-input v-model="form.zipCode" placeholder="请输入邮政编码" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 资质信息 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="信用代码" prop="creditCode">
              <el-input v-model="form.creditCode" placeholder="请输入信用代码" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="营业执照" prop="businessLicense">
              <el-input v-model="form.businessLicense" placeholder="请输入营业执照" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="经营许可证" prop="operatingLicense">
              <el-input v-model="form.operatingLicense" placeholder="请输入经营许可证" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="代理区域" prop="agentArea">
              <el-input v-model="form.agentArea" placeholder="请输入代理区域" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="代理产品线" prop="agentProducts">
              <el-input v-model="form.agentProducts" placeholder="请输入代理产品线" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="医院等级" prop="hospitalLevel">
              <el-select v-model="form.hospitalLevel" placeholder="请选择医院等级" clearable>
                <el-option label="三级甲等" value="3a" />
                <el-option label="三级乙等" value="3b" />
                <el-option label="二级甲等" value="2a" />
                <el-option label="二级乙等" value="2b" />
                <el-option label="一级" value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="医院类型" prop="hospitalType">
              <el-select v-model="form.hospitalType" placeholder="请选择医院类型" clearable>
                <el-option label="综合医院" value="general" />
                <el-option label="专科医院" value="specialized" />
                <el-option label="中医医院" value="traditional" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="账户状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择账户状态" clearable>
                <el-option label="启用" value="enabled" />
                <el-option label="禁用" value="disabled" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 状态信息 -->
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
  type: '',
  code: '',
})

const dialogVisible = ref(false);
const dialogTitle = ref('新增机构');
const dialogWidth = ref('60%');
const formRef = ref();
let editingId = ref<string | null>(null);

const handleEdit = (row: any) => {
  editingId.value = row.id;
  Object.assign(form, row);
  dialogTitle.value = '编辑机构';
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
  form.type = '';
  form.region = '';
  form.address = '';
  form.contact = '';
  form.phone = '';
  form.email = '';
  form.zipCode = '';
  form.creditCode = '';
  form.businessLicense = '';
  form.operatingLicense = '';
  form.agentArea = '';
  form.agentProducts = '';
  form.hospitalLevel = '';
  form.hospitalType = '';
  form.status = 'enabled';
  form.remark = '';
};

const form = reactive({
  name: '',
  type: '',
  region: '',
  address: '',
  contact: '',
  phone: '',
  email: '',
  zipCode: '',
  creditCode: '',
  businessLicense: '',
  operatingLicense: '',
  agentArea: '',
  agentProducts: '',
  hospitalLevel: '',
  hospitalType: '',
  status: 'enabled',
  remark: ''
})

const rules = reactive({
  name: [
    { required: true, message: '请输入机构名称', trigger: 'blur' },
  ],
  type: [
    { required: true, message: '请选择机构类型', trigger: 'change' },
  ],
  region: [
    { required: true, message: '请输入所属地区', trigger: 'blur' },
  ],
  address: [
    { required: true, message: '请输入详细地址', trigger: 'blur' },
  ],
  contact: [
    { required: true, message: '请输入联系人', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入联系邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  creditCode: [
    { required: true, message: '请输入信用代码', trigger: 'blur' },
  ],
  businessLicense: [
    { required: true, message: '请输入营业执照', trigger: 'blur' },
  ],
  operatingLicense: [
    { required: true, message: '请输入经营许可证', trigger: 'blur' },
  ],
  status: [
    { required: true, message: '请选择账户状态', trigger: 'change' },
  ],
});

interface Org {
  id: string;
  name: string;
  type: string;
  typeName: string;
  region: string;
  address: string;
  contact: string;
  phone: string;
  email: string;
  zipCode: string;
  creditCode: string;
  businessLicense: string;
  operatingLicense: string;
  agentArea: string;
  agentProducts: string;
  hospitalLevel: string;
  hospitalType: string;
  status: string;
  statusName: string;
  remark: string;
  createTime: string;
}

const mockOrgs: Org[] = [
  {
    id: 'ORG001', name: '北京协和医院', type: 'medical', typeName: '医疗机构', region: '北京市',
    address: '北京市东城区帅府园1号', contact: '张院长', phone: '010-65296114',
    email: 'admin@pumch.cn', zipCode: '100730',
    creditCode: '91110000400000693R', businessLicense: '1100000012345',
    operatingLicense: 'JY1100001', agentArea: '', agentProducts: '',
    hospitalLevel: '3a', hospitalType: 'general', status: 'enabled', statusName: '启用',
    remark: '国内顶级三甲综合医院，整形美容科实力雄厚', createTime: '2024-01-05 09:00:00'
  },
  {
    id: 'ORG002', name: '上海九院', type: 'medical', typeName: '医疗机构', region: '上海市',
    address: '上海市黄浦区制造局路639号', contact: '李主任', phone: '021-23271699',
    email: 'info@9hospital.sh.cn', zipCode: '200011',
    creditCode: '91310101558772867X', businessLicense: '3100000023456',
    operatingLicense: 'JY3100001', agentArea: '', agentProducts: '',
    hospitalLevel: '3a', hospitalType: 'specialized', status: 'enabled', statusName: '启用',
    remark: '国内整形修复重建领域的权威医院', createTime: '2024-01-06 10:30:00'
  },
  {
    id: 'ORG003', name: '广州华美医疗美容医院', type: 'medical', typeName: '医疗机构', region: '广东省广州市',
    address: '广州市天河区黄埔大道西123号', contact: '王院长', phone: '020-38801234',
    email: 'vip@huamei.cn', zipCode: '510620',
    creditCode: '91440101560234892L', businessLicense: '4401005678',
    operatingLicense: 'JY4401001', agentArea: '', agentProducts: '',
    hospitalLevel: '3a', hospitalType: 'specialized', status: 'enabled', statusName: '启用',
    remark: '华南地区知名医疗美容连锁机构', createTime: '2024-01-07 14:20:00'
  },
  {
    id: 'ORG004', name: '成都华西医院', type: 'medical', typeName: '医疗机构', region: '四川省成都市',
    address: '成都市武侯区国学巷37号', contact: '刘主任', phone: '028-85422114',
    email: 'hx_hospital@163.com', zipCode: '610041',
    creditCode: '91510100709258205C', businessLicense: '5100007890',
    operatingLicense: 'JY5100001', agentArea: '', agentProducts: '',
    hospitalLevel: '3a', hospitalType: 'general', status: 'enabled', statusName: '启用',
    remark: '西南地区综合实力最强的医院之一', createTime: '2024-01-08 11:00:00'
  },
  {
    id: 'ORG005', name: '杭州美莱医疗美容医院', type: 'medical', typeName: '医疗机构', region: '浙江省杭州市',
    address: '杭州市拱墅区环城北路208号', contact: '陈院长', phone: '0571-85058888',
    email: 'hz_ml@ml.com', zipCode: '310004',
    creditCode: '91330100589876543A', businessLicense: '3301001234',
    operatingLicense: 'JY3301001', agentArea: '', agentProducts: '',
    hospitalLevel: '2a', hospitalType: 'specialized', status: 'enabled', statusName: '启用',
    remark: '浙江地区知名医美连锁品牌', createTime: '2024-01-09 16:45:00'
  },
  {
    id: 'ORG006', name: '深圳鹏爱医疗美容医院', type: 'medical', typeName: '医疗机构', region: '广东省深圳市',
    address: '深圳市南山区海德三道199号', contact: '周院长', phone: '0755-86913388',
    email: 'sz_pai@payy.cn', zipCode: '518054',
    creditCode: '91440300591898765B', businessLicense: '4403004567',
    operatingLicense: 'JY4403001', agentArea: '', agentProducts: '',
    hospitalLevel: '2a', hospitalType: 'specialized', status: 'enabled', statusName: '启用',
    remark: '深圳地区规模最大的医美机构之一', createTime: '2024-01-10 08:30:00'
  },
  {
    id: 'ORG007', name: '武汉五洲莱美整形医院', type: 'medical', typeName: '医疗机构', region: '湖北省武汉市',
    address: '武汉市江汉区新华路468号', contact: '赵院长', phone: '027-85888888',
    email: 'wh_lm@laimei.cn', zipCode: '430022',
    creditCode: '91420103565432109C', businessLicense: '4201007890',
    operatingLicense: 'JY4201001', agentArea: '', agentProducts: '',
    hospitalLevel: '2b', hospitalType: 'specialized', status: 'enabled', statusName: '启用',
    remark: '华中地区专业整形机构', createTime: '2024-01-11 10:15:00'
  },
  {
    id: 'ORG008', name: '南京鼓楼医院', type: 'medical', typeName: '医疗机构', region: '江苏省南京市',
    address: '南京市鼓楼区中山路321号', contact: '孙主任', phone: '025-83106666',
    email: 'nj_glh@gl_hs.cn', zipCode: '210008',
    creditCode: '91320100MA1N12345D', businessLicense: '3201003456',
    operatingLicense: 'JY3201001', agentArea: '', agentProducts: '',
    hospitalLevel: '3a', hospitalType: 'general', status: 'enabled', statusName: '启用',
    remark: '江苏省综合性三甲医院', createTime: '2024-01-12 13:40:00'
  },
  {
    id: 'ORG009', name: '华东医药股份有限公司', type: 'dealer', typeName: '经销商', region: '浙江省杭州市',
    address: '杭州市莫干山路866号', contact: '钱经理', phone: '0571-89988888',
    email: 'business@hdmpc.com', zipCode: '310011',
    creditCode: '91330000470012345E', businessLicense: '3300001111',
    operatingLicense: 'JY3300001', agentArea: '华东地区（浙江、上海、江苏、安徽、福建）',
    agentProducts: '注射类玻尿酸、童颜针、脂肪溶解针', hospitalLevel: '', hospitalType: '',
    status: 'enabled', statusName: '启用',
    remark: '国内大型医药商业集团，医美产品代理经验丰富', createTime: '2024-01-13 15:20:00'
  }
];

const getOrgList = (params: any) => {
  return new Promise<{ records: Org[]; total: number; current: number }>((resolve) => {
    let filtered = [...mockOrgs];
    if (params.name) {
      filtered = filtered.filter(item => item.name.includes(params.name));
    }
    if (params.type) {
      filtered = filtered.filter(item => item.type === params.type);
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
