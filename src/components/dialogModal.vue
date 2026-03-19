<template>
  <el-dialog
    :append-to-body="true"
    :close-on-click-modal="false"
    :before-close="close"
    v-bind="$attrs"
    destroy-on-close
    :model-value="visible"
    :width="width"
  >
    <slot></slot>
    <template #footer>
      <span class="dialog-footer">
        <el-button class="outline" @click="close" v-if="isShowCancelBtn">取消</el-button>
        <el-button type="primary" @click="confirm" v-if="isShowConfirmBtn">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
name: "DialogModal",
props: {
  isShowCancelBtn: {
    type: Boolean,
    default: true
  },
  isShowConfirmBtn: {
    type: Boolean,
    default: true
  },
  visible: {
    type: Boolean,
    default: false
  },
  width: {
    type: String,
    default: '50%'
  },
},
inheritAttrs: false,
emits: ['modal-close', 'modal-confirm'],
setup(_props, context) {
  const close = () => {
    context.emit("modal-close");
  };
  const confirm = () => {
    context.emit("modal-confirm");
  };
  return {
    close,
    confirm,
  };
},
});
</script>
