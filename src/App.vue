<script setup lang="ts">
import { watch } from 'vue';
import { useNotificationStore } from '@/stores/notification';
import { useUserInfo } from '@/stores/userInfo';
import notificationPopup from '@/components/notificationPopup.vue';

const notificationStore = useNotificationStore();
const userStore = useUserInfo();

watch(
	() => userStore.userInfos?.id,
	(id) => {
		if (id) {
			notificationStore.init();
		} else {
			notificationStore.disconnect();
		}
	},
	{ immediate: true }
);
</script>

<template>
	<router-view />
	<notificationPopup />
</template>
