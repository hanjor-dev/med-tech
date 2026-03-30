<template>
	<el-header class="layout-header">
		<div class="layout-navbars-container">
			<div class="layout-navbars-breadcrumb-index">
				<Breadcrumb />
				<User />
			</div>
		</div>

	</el-header>
</template>

<script setup lang="ts" name="layoutHeader">
import Breadcrumb from '../headerView/breadcrumb.vue';
import User from '../headerView/user.vue';
</script>

<style scoped lang="scss">
.layout-navbars-container {
	display: flex;
	flex-direction: column;
	width: 100%;
	height: 100%;
}

.layout-navbars-breadcrumb-index {
	height: 50px;
	display: flex;
	align-items: center;
	background: var(--next-bg-topBar);
	border-bottom: 1px solid var(--next-border-color-light);
}
</style>
