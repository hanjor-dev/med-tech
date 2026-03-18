<template>
  <list-template :func="list" :searchParam="searchParam">
    <template #search>
      <el-form :inline="true" :model="searchParam">
        <el-space>
          <el-form-item label="资源名称">
            <el-input v-model="searchParam.name" placeholder="请输入资源名称" clearable />
          </el-form-item>
          <el-form-item label="资源类型">
            <el-select v-model="searchParam.type" clearable style="width: 200px" placeholder="请选择资源类型">
              <el-option v-for="(item, code) in resourceType" :key="code" :value="code" :label="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="编码">
            <el-input v-model="searchParam.code" placeholder="请输入编码" clearable />
          </el-form-item>
        </el-space>
      </el-form>
    </template>
    <template #default>
      <el-button type="primary">新建资源</el-button>
    </template>
    <template #table="{ list }">
      <el-table :data="list" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="id" label="ID" width="180" />
        <el-table-column prop="name" label="资源名称" />
        <el-table-column prop="type" label="资源类型" />
        <el-table-column prop="url" label="资源URL" />
      </el-table>
    </template>
  </list-template>
</template>
<script lang="ts" setup>
import { reactive } from 'vue';
import listTemplate from '../components/listTemplate.vue';
import { resourceList as list } from '@/api/resource';
const searchParam = reactive({
  name: '',
  type: '',
  code: '',
})
const resourceType: { [key: string]: string } = {
  menu: '菜单',
  button: '功能'
}
</script>
