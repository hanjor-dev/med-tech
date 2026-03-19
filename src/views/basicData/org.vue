<template>
  <list-template :func="list" :searchParam="searchParam">
    <template #search>
      <el-form :inline="true" :model="searchParam">
        <el-space>
          <el-form-item label="机构名称">
            <el-input v-model="searchParam.name" placeholder="请输入机构名称" clearable />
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
        <el-table-column prop="type" label="机构类型" />
        <el-table-column prop="region" label="所属地区" />
        <el-table-column prop="contact" label="联系人" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createTime" label="操作" />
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
import { resourceList as list } from '@/api/resource';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  name: '',
  type: '',
  code: '',
})
const dialogVisible = ref(false);
const dialogTitle = ref('新增机构');
const dialogWidth = ref('50%');

const close = () => {
  console.log('close');
  dialogVisible.value = false;
}
const confirm = () => {
  dialogVisible.value = false;
}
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
  status: '',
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
})
</script>
