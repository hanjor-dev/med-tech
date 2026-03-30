<template>
  <el-dialog :append-to-body="true" :close-on-click-modal="false" v-bind="$attrs" destroy-on-close>
    <template #header>
      <div class="my-header">
        <slot name="title">
          <h2 style="margin-bottom: 5px;">{{ dialogTitle }}</h2>
        </slot>
        <span v-if="dialogSubtitle" style="color: #606266;">{{ dialogSubtitle }}</span>
      </div>
    </template>
    <slot></slot>
    <template #footer v-if="showFooter">
      <span class="dialog-footer">
        <slot name="footer-btn">
          <el-button class="outline" @click="close" v-if="isShowCancelBtn">取消</el-button>
          <el-button type="primary" @click="confirm" v-if="isShowConfirmBtn">确认</el-button>
        </slot>
      </span>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { computed, useAttrs } from 'vue'

defineOptions({
  name: "DialogModal",
  inheritAttrs: false
})

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  isShowCancelBtn: {
    type: Boolean,
    default: true
  },
  isShowConfirmBtn: {
    type: Boolean,
    default: true
  },
  showFooter: {
    type: Boolean,
    default: true
  }
})

const attrs = useAttrs()
const dialogTitle = computed(() => props.title || String(attrs.title ?? ''))
const dialogSubtitle = computed(() => props.subtitle || String(attrs.subtitle ?? ''))

const emit = defineEmits<{
  (e: 'modal-close'): void
  (e: 'modal-confirm'): void
}>()

const close = () => {
  emit('modal-close')
}

const confirm = () => {
  emit('modal-confirm')
}
</script>
