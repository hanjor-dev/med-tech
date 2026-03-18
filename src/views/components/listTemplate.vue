<template>
  <div class="main-container">
    <div class="flex-warp">
      <slot name='search' />
      <div class="btn-area">
        <slot />
      </div>
    </div>
    <div class="table-area">
      <slot name="table" :list="tableData" />
    </div>
    <page-box :currentPage="pageInfo.currentPage" :pageSize="pageInfo.pageSize" :totalCount="pageInfo.totalCount"
      @current-change="currentChange" @size-change="sizeChange" />
  </div>
</template>
<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';
import PageBox, { type PageProps } from '@/components/pageBox.vue';
import { cleanSearchParam } from '@/utils/common';
const props = defineProps({
  func: { type: Function, required: true },
  searchParam: { type: Object, default: () => ({}) },
})
const pageInfo = reactive<PageProps>({
  totalCount: 1,
  currentPage: 1,
  pageSize: 10,
});
const emit = defineEmits(['update:list']);
let tableData = ref<any>([])
const query = (func: Function = props.func) => {
  const { currentPage: current, pageSize: size } = pageInfo
  if (props.searchParam.timeRange) {
    if (props.searchParam.timeRange.length > 0) {
      props.searchParam.starTime = props.searchParam.timeRange[0]
      props.searchParam.endTime = props.searchParam.timeRange[1]
    }
    delete props.searchParam.timeRange
  }
  const cleanedSearchParam = cleanSearchParam(props.searchParam);
  func({ current, size, ...cleanedSearchParam }).then((res: any) => {
    const { records, total, current } = res
    tableData.value = records
    emit('update:list', records);
    pageInfo.currentPage = current
    pageInfo.totalCount = total
  })
}
const currentChange = (val: number) => {
  pageInfo.currentPage = val;
  query();
};
const sizeChange = (val: number) => {
  pageInfo.pageSize = val;
  query();
};
onMounted(() => {
  query()
})
defineExpose({
  query,
});

</script>

<style lang="scss" scoped>
.main-container {
  padding: 20px;
  position: relative;
  height: calc(100vh - 105px);
   .btn-area{
    display: flex;
    flex: 1 1 0%;
    justify-content: flex-end;
   }
  .table-area {
    margin-top: 20px;
  }
}
</style>