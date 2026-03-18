<template>
  <div class="page-box">
    <div class="block">
      <el-pagination
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :currentPage="currentPage"
        :page-size="pageSize"
        layout="total,prev, pager, next, jumper, sizes"
        :total="totalCount"
      ></el-pagination>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export interface PageProps {
  totalCount: number;
  currentPage: number;
  pageSize: number;
}
export default defineComponent({
  name: "PageBox",
  props: {
    totalCount: {
      type: Number,
      default: 100,
    },
    currentPage: {
      type: Number,
      default: 1,
    },
    pageSize: {
      type: Number,
      default: 10,
    },
    type: {
      type: String,
      default: 'default' //'default' | 'small'
    }
  },
  emits: ['current-change', 'size-change'],
  setup(_props, context) {
    const handleSizeChange = (val: number) => {
      context.emit("size-change", val);
    };
    const handleCurrentChange = (val: number) => {
      context.emit("current-change", val);
    };
    return {
      // pageSizes,
      handleSizeChange,
      handleCurrentChange,
    };
  },
});
</script>

<style lang="scss" scoped>
.page-box {
  margin-top: 20px;
}
</style>
