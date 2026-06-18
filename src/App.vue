<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useNotificationStore } from '@/stores/notification';
import { useUserInfo } from '@/stores/userInfo';
import NotificationPopup from '@/components/NotificationPopup.vue';

const notificationStore = useNotificationStore();
const userStore = useUserInfo();

onMounted(() => {
	if (userStore.userInfos?.userId) {
		notificationStore.init();
	}
});

onUnmounted(() => {
	notificationStore.disconnect();
});
</script>

<template>
	<router-view />
	<NotificationPopup />
</template>
