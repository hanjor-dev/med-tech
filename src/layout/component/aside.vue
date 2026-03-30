<template>
	<el-aside class="layout-aside">
		<Logo />
		<el-scrollbar class="flex-auto" ref="layoutAsideScrollbarRef">
			<VerticalMenu :menuList="state.menuList" />
		</el-scrollbar>
		<AsideFooter />
	</el-aside>
</template>

<script setup lang="ts" name="layoutAside">
import { reactive, watch, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoutes } from '@/stores/routes';
import VerticalMenu from '../asideView/verticalMenu.vue';
import Logo from '../asideView/logo.vue';
import AsideFooter from '../asideView/asideFooter.vue';

interface AsideState {
	menuList: any[];
}

const state = reactive<AsideState>({
	menuList: [],
});

const routesStore = useRoutes();
const { menuRoutes } = storeToRefs(routesStore);

// 监听动态路由变化，响应式更新侧边栏菜单
watch(
	menuRoutes,
	(val) => {
		state.menuList = val;
	},
	{ immediate: true, deep: true }
);

</script>

<style lang="scss" scoped>
.flex-auto {
	flex: 1;
	overflow-y: auto;
	padding: 6px 10px;
	position: relative;
	z-index: 1;
}
</style>
