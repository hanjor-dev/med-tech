<template>
	<div class="layout-navbars-breadcrumb-index">
		<Breadcrumb />
		<User />
	</div>
</template>

<script setup lang="ts" name="layoutBreadcrumbIndex">
import { defineAsyncComponent } from 'vue';

// 引入组件
const Breadcrumb = defineAsyncComponent(() => import('@/layout/navBars/topBar/breadcrumb.vue'));
const User = defineAsyncComponent(() => import('@/layout/navBars/topBar/user.vue'));

</script>

<style scoped lang="scss">
.layout-navbars-breadcrumb-index {
	height: 50px;
	display: flex;
	align-items: center;
	background: var(--next-bg-topBar);
	border-bottom: 1px solid var(--next-border-color-light);
}
</style>
