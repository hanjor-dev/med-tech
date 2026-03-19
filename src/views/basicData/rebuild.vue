<template>
  <!-- 重建项目管理 -->
  <list-template :func="list" :searchParam="searchParam">
    <template #search>
      <el-form :inline="true" :model="searchParam">
        <el-space>
          <el-form-item label="项目名称">
            <el-input v-model="searchParam.name" placeholder="请输入项目名称" clearable />
          </el-form-item>
        </el-space>
      </el-form>
    </template>
    <template #default>
      <el-button type="primary">新增部位</el-button>
    </template>
    <template #table="{ list }">
      <el-table :data="list" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="id" label="ID" width="120" />
        <el-table-column prop="name" label="项目名称"/>
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column prop="createTime" label="操作" />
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
</script>
