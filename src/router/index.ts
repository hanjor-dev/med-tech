import { createRouter, createWebHashHistory, RouteRecordRaw } from "vue-router";
import systemRoutes from "./system";
import { useTagsViewRoutes } from "@/stores/tagsViewRoutes";
import pinia from "@/stores";
import authRoutes from "./auth";
import customerRoutes from "./customer";
import basicDataRoutes from "./basicData";
const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    name: "/",
    component: () => import("@/layout/index.vue"),
    redirect: "/home",
    meta: {
      isKeepAlive: true,
    },
    children: [
      {
        path: "/home",
        name: "home",
        component: () => import("@/views/home/index.vue"),
        meta: {
          title: "首页",
          isLink: "",
          isHide: false,
          isKeepAlive: true,
          isAffix: true,
          isIframe: false,
          roles: ["admin", "common"],
          icon: "&#xe62e;",
        },
      },
			...authRoutes,
      ...systemRoutes,
      ...customerRoutes,
      ...basicDataRoutes,
    ],
  },
	{
		path: "/login",
		name: "login",
		component: () => import("@/views/login2.vue"),
		meta: {
			title: "登录",
			isLink: "",
			isHide: true,
		},
	}
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export function formatFlatteningRoutes(arr: any) {
	if (arr.length <= 0) return false;
	for (let i = 0; i < arr.length; i++) {
		if (arr[i].children) {
			arr = arr.slice(0, i + 1).concat(arr[i].children, arr.slice(i + 1));
		}
	}
	return arr;
}
export function formatTwoStageRoutes(arr: any) {
	if (arr.length <= 0) return false;
	const newArr: any = [];
	const cacheList: Array<string> = [];
	arr.forEach((v: any) => {
		if (v.path === '/') {
			newArr.push({ component: v.component, name: v.name, path: v.path, redirect: v.redirect, meta: v.meta, children: [] });
		} else {
			// 判断是否是动态路由（xx/:id/:name），用于 tagsView 等中使用
			// 修复：https://gitee.com/lyt-top/vue-next-admin/issues/I3YX6G
			if (v.path.indexOf('/:') > -1) {
				v.meta['isDynamic'] = true;
				v.meta['isDynamicPath'] = v.path;
			}
			newArr[0].children.push({ ...v });
			// // 存 name 值，keep-alive 中 include 使用，实现路由的缓存
			// // 路径：/@/layout/routerView/parent.vue
			// if (newArr[0].meta.isKeepAlive && v.meta.isKeepAlive) {
			// 	cacheList.push(v.name);
			// 	const stores = useKeepALiveNames(pinia);
			// 	stores.setCacheKeepAlive(cacheList);
			// }
		}
	});
	return newArr;
}
export function setCacheTagsViewRoutes() {
	// 获取有权限的路由，否则 tagsView、菜单搜索中无权限的路由也将显示
	// const stores = useUserInfo(pinia);
	const storesTagsView = useTagsViewRoutes(pinia);
	// 添加到 pinia setTagsViewRoutes 中
	storesTagsView.setTagsViewRoutes(formatTwoStageRoutes(formatFlatteningRoutes(router.options.routes))[0].children);
}

export default router;
