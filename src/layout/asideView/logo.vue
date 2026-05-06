<template>
	<!-- 展开态 -->
	<div class="layout-logo-wrap">
		<!-- Logo 图标 + 文字 -->
		<div class="layout-logo">
			<div class="logo-icon">
				<!-- <img src="@/assets/images/logo.png" alt="logo" /> -->
				<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
					<polyline points="9 22 9 12 15 12 15 22"/>
				</svg>
			</div>
			<div class="logo-text">
				<span class="logo-name">医工宝</span>
				<span class="logo-sub">MedTech Platform</span>
			</div>
		</div>
		<!-- 用户卡片 -->
		<div class="user-card">
			<div class="avatar">
				{{ userInitials }}
				<span class="online-dot"></span>
			</div>
			<div class="user-info" @click="handleUserClick">
				<div class="user-name">{{ userName }}</div>
				<div class="user-role">{{ roleName }}</div>
			</div>
			<div class="user-arrow">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
					<polyline points="9 18 15 12 9 6"/>
				</svg>
			</div>
		</div>
	</div>

</template>

<script setup lang="ts" name="layoutLogo">
import { computed } from 'vue';
import { useUserInfo } from '@/stores/userInfo';
import { useRouter } from 'vue-router';
const router = useRouter();

const storesUserInfo = useUserInfo();
const userName = computed(() => storesUserInfo.userInfos.realName || '管理员');
const roleName = computed(() => storesUserInfo.userInfos.roleName || '');
const userInitials = computed(() => {
	const name = userName.value;
	return name.length > 0 ? name.slice(0, 1) : '管';
});

const handleUserClick = () => {
	router.push('/personal');
}
</script>

<style scoped lang="scss">
/* ── Logo 展开态容器 ── */
.layout-logo-wrap {
	width: 100%;
	display: flex;
	flex-direction: column;
	padding: 0 12px 0;
	cursor: pointer;
}

/* ── Logo 区域 ── */
.layout-logo {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 20px 4px 14px;
	border-bottom: 1px solid #f0f0ee;
	user-select: none;
	transition: opacity 0.18s ease;

	&:hover {
		.logo-name { color: #2f5bff; }
	}
}

/* Logo 图标 */
.logo-icon {
	width: 36px;
	height: 36px;
	border-radius: 10px;
	background: linear-gradient(135deg, #1e3a8a 0%, #2f5bff 50%, #93c5fd 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	box-shadow: 0 4px 12px rgba(47, 91, 255, 0.3);

	svg {
		width: 18px;
		height: 18px;
	}
}

.logo-text {
	flex: 1;
	min-width: 0;
}

.logo-name {
	display: block;
	font-family: 'Outfit', 'PingFang SC', sans-serif;
	font-weight: 700;
	font-size: 14.5px;
	color: #111827;
	letter-spacing: -0.2px;
	line-height: 1.2;
	transition: color 0.18s ease;
}

.logo-sub {
	display: block;
	font-size: 9.5px;
	color: #9ca3af;
	font-weight: 500;
	letter-spacing: 0.8px;
	margin-top: 2px;
}

/* ── 用户卡片 ── */
.user-card {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px 14px;
	margin: 10px 0px;
	border-radius: 10px;
	background: #ffffff;
	border: 1px solid #e5e7eb;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);
	cursor: pointer;
	transition: all 0.18s ease;
	position: relative;

	&:hover {
		border-color: rgba(47, 91, 255, 0.25);
		box-shadow: 0 0 0 3px rgba(47, 91, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);

		.user-arrow svg {
			transform: translateX(2px);
		}
	}
}

.avatar {
	width: 36px;
	height: 36px;
	border-radius: 50%;
	background: linear-gradient(135deg, #1e3a8a, #2f5bff);
	display: flex;
	align-items: center;
	justify-content: center;
	font-family: 'Outfit', sans-serif;
	font-weight: 700;
	font-size: 14px;
	color: #fff;
	flex-shrink: 0;
	position: relative;
	box-shadow: 0 2px 8px rgba(47, 91, 255, 0.3);

	.online-dot {
		position: absolute;
		bottom: 1px;
		right: 1px;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: #10b981;
		border: 2px solid #ffffff;
	}
}

.user-info { flex: 1; min-width: 0; }

.user-name {
	font-size: 13px;
	font-weight: 600;
	color: #111827;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.user-role {
	font-size: 11px;
	color: #9ca3af;
	margin-top: 1px;
}

.user-arrow {
	color: #9ca3af;
	flex-shrink: 0;

	svg {
		width: 14px;
		height: 14px;
		transition: transform 0.18s ease;
	}
}

/* ── 折叠态 ── */
.layout-logo-size {
	width: 100%;
	height: 56px;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	background-color: transparent;
	transition: background 0.18s ease;

	&:hover {
		background: rgba(0, 0, 0, 0.04);
	}
}

.logo-icon-sm {
	width: 36px;
	height: 36px;
	border-radius: 10px;
	background: linear-gradient(135deg, #1e3a8a 0%, #2f5bff 50%, #93c5fd 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4px 12px rgba(47, 91, 255, 0.3);

	svg {
		width: 18px;
		height: 18px;
	}
}
</style>
