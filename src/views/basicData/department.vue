<template>
  <list-template :func="list" :searchParam="searchParam">
    <template #search>
      <el-form :inline="true" :model="searchParam">
        <el-space>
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
        <el-table-column prop="name" label="部门名称" />
        <el-table-column prop="code" label="部门编码" />
        <el-table-column prop="orgId" label="所属机构" />
        <el-table-column prop="manager" label="部门负责人" />
        <el-table-column prop="remark" label="备注说明" />
        
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column prop="createTime" label="操作" />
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
import { resourceList as list } from '@/api/resource';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  name: '',
  type: '',
  code: '',
})

const dialogVisible = ref(false);
const dialogTitle = ref('新增部门');
const dialogWidth = ref('50%');
const formRef = ref();

const close = () => {
  dialogVisible.value = false;
}
const confirm = () => {
  dialogVisible.value = false;
}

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

// 模拟机构列表数据
const orgList = reactive([
  { id: '1', name: '机构1' },
  { id: '2', name: '机构2' },
  { id: '3', name: '机构3' },
]);
</script>
