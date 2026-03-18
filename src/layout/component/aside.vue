<template>
	<div class="h100">
		<el-aside class="layout-aside" :class="setCollapseStyle">
			<Logo />
			<el-scrollbar class="flex-auto" ref="layoutAsideScrollbarRef">
				<Vertical :menuList="state.menuList" />
			</el-scrollbar>
		</el-aside>
	</div>
</template>

<script setup lang="ts" name="layoutAside">
import { computed, defineAsyncComponent, onMounted, reactive, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoutesList } from '@/stores/routesList';
import { RouteRecordRaw } from 'vue-router';
import routes, { setCacheTagsViewRoutes } from '@/router/index';
import { useThemeConfig } from '@/stores/themeConfig';

// 引入组件
const Logo = defineAsyncComponent(() => import('@/layout/component/logo.vue'));
const Vertical = defineAsyncComponent(() => import('@/layout/navMenu/vertical.vue'));

// 定义变量内容
const stores = useRoutesList();
const { routesList } = storeToRefs(stores);
interface AsideState {
	menuList: RouteRecordRaw[];
	clientWidth: number;
};
const state = reactive<AsideState>({
	menuList: [],
	clientWidth: 0,
});
const setFilterRoutes = () => {
	// state.menuList = filterRoutesFun(routesList.value);
	state.menuList = routes.options.routes.filter((item) => item.children)[0].children;
	console.log(state.menuList, '22');
	stores.setRoutesList(state.menuList);
	setCacheTagsViewRoutes()
};
const storesThemeConfig = useThemeConfig();
const { themeConfig } = storeToRefs(storesThemeConfig);
// 设置菜单展开/收起时的宽度
const setCollapseStyle = computed(() => {
	const { isCollapse } = themeConfig.value;
	return isCollapse ? 'layout-aside-pc-64' : 'layout-aside-pc-220';
});
watch(
	() => routesList.value,
	() => {
		setFilterRoutes();
	}
);
onMounted(() => {
	setFilterRoutes()
})
</script>
