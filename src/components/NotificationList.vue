<template>
	<div class="notification-list">
		<el-tabs v-model="activeTab" @tab-change="handleTabChange">
			<el-tab-pane label="全部" name="" />
			<el-tab-pane label="订单" name="ORDER" />
			<el-tab-pane label="审核" name="APPROVAL" />
			<el-tab-pane label="生产" name="PRODUCTION" />
			<el-tab-pane label="系统" name="SYSTEM" />
		</el-tabs>

		<el-scrollbar v-loading="loading" height="calc(100vh - 200px)">
			<div
				v-for="msg in messages"
				:key="msg.id"
				:class="['msg-item', { unread: msg.isRead === 0, active: selectedId === msg.id }]"
				@click="handleClick(msg)"
			>
				<div class="msg-header">
					<span :style="{ visibility: msg.isRead === 0 ? 'visible' : 'hidden' }" class="unread-dot" />
					<span class="msg-title">{{ msg.title }}</span>
					<span class="msg-time">{{ formatTime(msg.createTime) }}</span>
				</div>
				<div v-if="msg.content && selectedId === msg.id" class="msg-content">
					<template v-if="parseContent(msg.content)">
						<div v-for="f in parseContent(msg.content)!.fields" :key="f.key" class="msg-field">
							<span class="field-label">{{ f.label }}</span>
							<span class="field-value">{{ f.value }}</span>
						</div>
						<div v-if="parseContent(msg.content)!.remark" class="msg-remark">
							{{ parseContent(msg.content)!.remark }}
						</div>
					</template>
					<template v-else>{{ msg.content }}</template>
					<div v-if="msg.jumpUrl && msg.bizId" class="msg-actions">
						<el-button size="small" type="primary" text @click.stop="handleView(msg)">查看订单</el-button>
					</div>
				</div>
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
import { useRoute, useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { getNotificationList, markMessageRead } from '@/api/notification';
import { useNotificationStore } from '@/stores/notification';
import type { NotificationMessage } from '@/types/notification';

const route = useRoute();
const router = useRouter();
const notificationStore = useNotificationStore();

const activeTab = ref('');
const messages = ref<NotificationMessage[]>([]);
const pageNum = ref(1);
const pageSize = ref(20);
const total = ref(0);
const loading = ref(false);
const selectedId = ref<number | null>(null);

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
	selectedId.value = selectedId.value === msg.id ? null : msg.id;
	if (msg.isRead === 0) {
		try {
			await markMessageRead(msg.id);
			msg.isRead = 1;
			notificationStore.refreshUnreadCount();
		} catch (err) {
			console.error('标记已读失败', err);
		}
	}
}

function handleView(msg: NotificationMessage) {
	if (msg.jumpUrl && msg.bizId) {
		const targetPath = msg.jumpUrl
		const targetQuery = { detailId: String(msg.bizId) }

		if (route.path === targetPath) {
			router.replace({ path: targetPath, query: {} }).then(() => {
				router.push({ path: targetPath, query: targetQuery })
			})
		} else {
			router.push({ path: targetPath, query: targetQuery })
		}
	}
}

function parseContent(content: string) {
	try {
		const parsed = JSON.parse(content)
		return parsed?.fields?.length ? parsed : null
	} catch { return null }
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
	border-radius: 4px;
	cursor: pointer;
	transition: background 0.2s;
	border-bottom: 1px solid #f0f2f5;
}

.msg-item:last-child {
	border-bottom: none;
}

.msg-item:hover {
	background: #f5f7fa;
}

.msg-item.unread {
	background: #ecf5ff;
}

.msg-item.active {
	background: #e6f0ff;
}

.msg-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 4px;
}

.unread-dot {
	width: 7px;
	height: 7px;
	border-radius: 50%;
	background: #409eff;
	flex-shrink: 0;
	margin-right: 6px;
}

.msg-title {
	font-weight: 600;
	font-size: 14px;
	color: #303133;
	flex: 1;
	text-align: left;
}

.msg-time {
	font-size: 12px;
	color: #909399;
	flex-shrink: 0;
	margin-left: 8px;
}

.msg-content {
	margin-top: 6px;
	display: flex;
	flex-direction: column;
	gap: 5px;
}

.msg-field {
	display: flex;
	align-items: baseline;
	gap: 8px;
	font-size: 12.5px;
}

.field-label {
	font-weight: 600;
	color: #303133;
	flex-shrink: 0;
	min-width: 48px;
}

.field-value {
	color: #606266;
}

.msg-remark {
	font-size: 12px;
	color: #52c41a;
	line-height: 1.5;
	margin-top: 4px;
}

.msg-actions {
	display: flex;
	justify-content: flex-end;
	margin-top: 6px;
}
</style>
