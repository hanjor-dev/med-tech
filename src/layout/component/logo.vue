<template>
	<div class="layout-logo" v-if="!themeConfig.isCollapse" @click="onThemeConfigChange">
		<img src="@/assets/logo.png" class="layout-logo-medium-img" />
		<span>医工宝</span>
	</div>
	<div class="layout-logo-size" v-else @click="onThemeConfigChange">
		<img src="@/assets/logo.png" class="layout-logo-size-img" />
	</div>
</template>

<script setup lang="ts" name="layoutLogo">
import { storeToRefs } from 'pinia';
import { useThemeConfig } from '@/stores/themeConfig';

// 定义变量内容
const storesThemeConfig = useThemeConfig();
const { themeConfig } = storeToRefs(storesThemeConfig);

// logo 点击实现菜单展开/收起
const onThemeConfigChange = () => {
	themeConfig.value.isCollapse = !themeConfig.value.isCollapse;
};
</script>

<style scoped lang="scss">
.layout-logo {
	width: 220px;
	height: 85px;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	box-shadow: rgb(0 21 41 / 10%) 0px 1px 4px;
	color: #ffffff;
	background-color: var(--el-color-primary);
	// background: linear-gradient(135deg, rgba(64, 144, 255, 0.8) 0%, rgba(86, 162, 244, 0.8) 100%);
	font-size: 16px;
	cursor: pointer;
	animation: logoAnimation 0.3s ease-in-out;
	span {
		white-space: nowrap;
		display: inline-block;
	}
	&:hover {
		span {
			color: var(--color-primary-light-2);
		}
	}
	&-medium-img {
		width: 25px;
		margin-bottom: 5px;
	}
}
.layout-logo-size {
	width: 100%;
	height: 50px;
	display: flex;
	cursor: pointer;
	background-color: var(--el-color-primary);
	animation: logoAnimation 0.3s ease-in-out;
	&-img {
		width: 20px;
		margin: auto;
	}
	&:hover {
		img {
			animation: logoAnimation 0.3s ease-in-out;
		}
	}
}
</style>
