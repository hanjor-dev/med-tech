<template>
	<div class="layout-parent">
		<router-view v-slot="{ Component }">
			<keep-alive>
				<component :is="Component" class="w100" />
			</keep-alive>
		</router-view>
	</div>
</template>

<script setup lang="ts" name="layoutParentView">


</script>
