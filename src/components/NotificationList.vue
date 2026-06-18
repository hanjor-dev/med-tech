<template>
	<div class="notification-list">
		<el-tabs v-model="activeTab" @tab-change="handleTabChange">
			<el-tab-pane label="全部" name="" />
			<el-tab-pane label="订单" name="ORDER" />
			<el-tab-pane label="审核" name="APPROVAL" />
			<el-tab-pane label="生产" name="PRODUCTION" />
		</el-tabs>

		<el-scrollbar v-loading="loading" height="calc(100vh - 200px)">
			<div
				v-for="msg in messages"
				:key="msg.id"
				:class="['msg-item', { unread: msg.isRead === 0 }]"
				@click="handleClick(msg)"
			>
				<div class="msg-header">
					<span class="msg-title">{{ msg.title }}</span>
					<span class="msg-time">{{ formatTime(msg.createTime) }}</span>
				</div>
				<div v-if="msg.content" class="msg-content">{{ msg.content }}</div>
			</div>

			<el-empty v-if="!loading && !messages.length" description="暂无消息" />
		</el-scrollbar>

		<el-pagination
			v-if="total > 0"
			v-model:current-page="pageNum"
			v-model:page-size="pageSize"
			:total="total"
			layout="total, prev, pager, next"
			small
			@current-change="loadMessages"
		/>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { getNotificationList, markMessageRead } from '@/api/notification';
import { useNotificationStore } from '@/stores/notification';
import type { NotificationMessage } from '@/types/notification';

const router = useRouter();
const notificationStore = useNotificationStore();

const activeTab = ref('');
const messages = ref<NotificationMessage[]>([]);
const pageNum = ref(1);
const pageSize = ref(20);
const total = ref(0);
const loading = ref(false);

async function loadMessages() {
	loading.value = true;
	try {
		const res = await getNotificationList({
			category: activeTab.value || undefined,
			pageNum: pageNum.value,
			pageSize: pageSize.value
		});
		messages.value = res.records || [];
		total.value = res.total || 0;
	} catch (err) {
		console.error('加载消息失败', err);
	} finally {
		loading.value = false;
	}
}

function handleTabChange() {
	pageNum.value = 1;
	loadMessages();
}

async function handleClick(msg: NotificationMessage) {
	if (msg.isRead === 0) {
		try {
			await markMessageRead(msg.id);
			msg.isRead = 1;
			notificationStore.refreshUnreadCount();
		} catch (err) {
			console.error('标记已读失败', err);
		}
	}

	if (msg.jumpUrl) {
		try {
			router.push(msg.jumpUrl);
		} catch (err) {
			console.error('跳转失败', err);
		}
	}
}

function formatTime(time: string) {
	return dayjs(time).format('MM-DD HH:mm');
}

onMounted(loadMessages);
</script>

<style scoped>
.notification-list {
	padding: 16px;
}

.msg-item {
	padding: 12px;
	margin-bottom: 8px;
	border-radius: 4px;
	cursor: pointer;
	transition: background 0.2s;
}

.msg-item:hover {
	background: #f5f7fa;
}

.msg-item.unread {
	background: #ecf5ff;
}

.msg-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 4px;
}

.msg-title {
	font-weight: 500;
	font-size: 14px;
	color: #303133;
}

.msg-time {
	font-size: 12px;
	color: #909399;
	flex-shrink: 0;
	margin-left: 8px;
}

.msg-content {
	font-size: 13px;
	color: #606266;
	line-height: 1.5;
}
</style>
