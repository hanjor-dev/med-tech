<template>
	<el-dialog
		v-model="visible"
		:title="currentPopup?.title"
		width="500px"
		:close-on-click-modal="false"
		:show-close="false"
	>
		<div v-if="currentPopup">
			<p v-if="currentPopup.content" style="line-height: 1.6; margin-bottom: 16px; color: #606266;">
				{{ currentPopup.content }}
			</p>

			<div v-if="bizData" class="biz-data">
				<div v-for="(value, key) in bizData" :key="key" class="biz-item">
					<span class="label">{{ key }}:</span>
					<span class="value">{{ value }}</span>
				</div>
			</div>
		</div>

		<template #footer>
			<el-button @click="handleViewDetail">查看详情</el-button>
			<el-button type="primary" @click="handleConfirm">确认</el-button>
		</template>
	</el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useNotificationStore } from '@/stores/notification';

const router = useRouter();
const notificationStore = useNotificationStore();

const currentPopup = computed(() => notificationStore.currentPopup);
const visible = computed(() => !!currentPopup.value);

const bizData = computed(() => {
	if (!currentPopup.value?.bizData) return null;
	try {
		return JSON.parse(currentPopup.value.bizData);
	} catch {
		return null;
	}
});

function handleViewDetail() {
	if (currentPopup.value?.jumpUrl) {
		router.push(currentPopup.value.jumpUrl);
	}
	handleConfirm();
}

function handleConfirm() {
	notificationStore.confirmCurrentPopup();
}
</script>

<style scoped>
.biz-data {
	padding: 12px;
	background: #f5f7fa;
	border-radius: 4px;
}

.biz-item {
	margin-bottom: 8px;
}

.biz-item:last-child {
	margin-bottom: 0;
}

.label {
	font-weight: 500;
	color: #303133;
	margin-right: 8px;
}

.value {
	color: #606266;
}
</style>
