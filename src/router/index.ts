import { createRouter, createWebHashHistory, RouteRecordRaw } from "vue-router";
import { useRoutes } from "@/stores/routes";
import pinia from "@/stores";
import authRoutes from "./auth";
import customerRoutes from "./customer";
// const routes: Array<RouteRecordRaw> = [
//   {
//     path: "/",
//     name: "/",
//     component: () => import("@/layout/index.vue"),
//     redirect: "/home",
//     meta: {
//       isKeepAlive: true,
//     },
//     children: [
//       {
//         path: "/home",
//         name: "home",
//         component: () => import("@/views/home/index.vue"),
//         meta: {
//           title: "首页",
//           isLink: "",
//           isHide: false,
//           isKeepAlive: true,
//           isAffix: true,
//           isIframe: false,
//           roles: ["admin", "common"],
//           icon: "&#xe62e;",
//         },
//       },
// 			...authRoutes,
//       // ...systemRoutes,
//       ...customerRoutes,
//       ...basicDataRoutes,
//     ],
//   },
// 	{
// 		path: "/login",
// 		name: "login",
// 		component: () => import("@/views/login2.vue"),
// 		meta: {
// 			title: "登录",
// 			isLink: "",
// 			isHide: true,
// 		},
// 	}
// ];

/** ========== 叶子路由定义 ========== */
const HomeRoute: RouteRecordRaw = {
  path: "/home",
  name: "home",
  component: () => import("@/views/home/index.vue"),
  meta: {
    title: "数据概览",
    icon: "&#xe62e;",
    isHide: false,
    isKeepAlive: true,
    sort: 0,
  },
};

const OrderRoute: RouteRecordRaw = {
  path: "/order",
  name: "order",
  component: () => import("@/views/business/order.vue"),
  meta: {
    title: "订单管理",
    icon: "&#xeb49;",
    sort: 1,
    isHide: false,
    isKeepAlive: true,
  },
};

const DesignRoute: RouteRecordRaw = {
  path: "/design",
  name: "design",
  component: () => import("@/views/business/design.vue"),
  meta: {
    title: "设计管理",
    icon: "&#xe608;",
    sort: 2,
    isHide: false,
    isKeepAlive: true,
  },
};

const AccountRoute: RouteRecordRaw = {
  path: "/account",
  name: "auth-account",
  component: () => import("@/views/auth/account.vue"),
  meta: { title: "账户管理", icon: "&#xe602;", sort: 15 },
};

const RoleRoute: RouteRecordRaw = {
  path: "/role",
  name: "auth-role",
  component: () => import("@/views/auth/role.vue"),
  meta: { title: "角色权限", icon: "&#xe6a0;", sort: 16 },
};

const ResourceRoute: RouteRecordRaw = {
  path: "/resource",
  name: "auth-resource",
  component: () => import("@/views/auth/resource.vue"),
  meta: { title: "资源管理", icon: "&#xe607;", sort: 17 },
};

const DictRoute: RouteRecordRaw = {
  path: "/dict",
  name: "system-dict",
  component: () => import("@/views/system/dict.vue"),
  meta: { title: "字典管理", icon: "&#xe636;", sort: 20 },
};

const ProcessRoute: RouteRecordRaw = {
  path: "/process",
  name: "system-process",
  component: () => import("@/views/system/process.vue"),
  meta: { title: "流程配置管理", icon: "&#xe60c;", sort: 21 },
};

const ParamRoute: RouteRecordRaw = {
  path: "/param",
  name: "system-param",
  component: () => import("@/views/system/param.vue"),
  meta: { title: "系统参数配置", icon: "&#xe60e;", sort: 22 },
};

const LogRoute: RouteRecordRaw = {
  path: "/log",
  name: "system-log",
  component: () => import("@/views/system/log.vue"),
  meta: { title: "操作日志", icon: "&#xe668;", sort: 23 },
};

/** ========== 分组父路由（isHide: true，不渲染视图） ========== */
const HomeGroupRoute: RouteRecordRaw = {
  path: "/home",
  name: "home-group",
  redirect: "/home",
  meta: { title: "首页", icon: "&#xe62e;", sort: 0 },
  children: [HomeRoute],
};

const BusinessGroupRoute: RouteRecordRaw = {
  path: "/business",
  name: "business-group",
  redirect: "/order",
  meta: { title: "业务运营", icon: "&#xeb49;", sort: 1 },
  children: [OrderRoute, DesignRoute],
};

const AuthGroupRoute: RouteRecordRaw = {
  path: "/auth",
  name: "auth-group",
  redirect: "/account",
  meta: { title: "用户和权限", icon: "&#xe602;", sort: 15 },
  children: [AccountRoute, RoleRoute, ResourceRoute],
};

// 客户管理
const HospitalRoute: RouteRecordRaw = {
  path: "/hospital",
  name: "hospital",
  component: () => import("@/views/customer/hospital.vue"),
  meta: { title: "医院管理", icon: "&#xe609;", sort: 15 },
};
// 客户管理
const HospitalTemplateRoute: RouteRecordRaw = {
  path: "/hospitalTemplate",
  name: "hospitalTemplate",
  component: () => import("@/views/customer/hospitalTemplate.vue"),
  meta: { title: "医院模版管理", icon: "&#xe609;", sort: 15 },
};
const DepartmentRoute: RouteRecordRaw = {
  path: "/department",
  name: "department",
  component: () => import("@/views/customer/department.vue"),
  meta: { title: "科室管理", icon: "&#xe60a;", sort: 16 },
};
const DoctorRoute: RouteRecordRaw = {
  path: "/doctor",
  name: "doctor",
  component: () => import("@/views/customer/doctor.vue"),
  meta: { title: "医生管理", icon: "&#xe60b;", sort: 17 },
};
const CustomerGroupRoute: RouteRecordRaw = {
  path: "/customer",
  name: "/customer-group",
  redirect: "/dict",
  meta: { title: "客户管理", icon: "&#xe609;", sort: 20 },
  children: [HospitalRoute, DepartmentRoute, DoctorRoute, HospitalTemplateRoute],
};

const SystemGroupRoute: RouteRecordRaw = {
  path: "/system",
  name: "system-group",
  redirect: "/dict",
  meta: { title: "系统配置", icon: "&#xe636;", sort: 20 },
  children: [DictRoute, ProcessRoute, ParamRoute, LogRoute],
};

// ========== 基础数据 ==========
const OrgRoute: RouteRecordRaw = {
  path: "/basicData/org",
  name: "basicDataOrg",
  component: () => import("@/views/basicData/org.vue"),
  meta: { title: "机构管理", icon: "&#xe609;", sort: 5 },
};
const ProjectRoute: RouteRecordRaw = {
  path: "/basicData/project",
  name: "basicDataProject",
  component: () => import("@/views/basicData/project.vue"),
  meta: { title: "项目管理", icon: "&#xe60a;", sort: 7 },
};
const ProductRoute: RouteRecordRaw = {
  path: "/basicData/product",
  name: "basicDataProduct",
  component: () => import("@/views/basicData/product.vue"),
  meta: { title: "产品管理", icon: "&#xe60a;", sort: 8 },
};
const RegistrationCertificateRoute: RouteRecordRaw = {
  path: "/basicData/registrationCertificate",
  name: "basicDataRegistrationCertificate",
  component: () => import("@/views/basicData/registrationCertificate.vue"),
  meta: { title: "注册证管理", icon: "&#xe60a;", sort: 9 },
};
const MaterialRoute: RouteRecordRaw = {
  path: "/basicData/material",
  name: "basicDataMaterial",
  component: () => import("@/views/basicData/material.vue"),
  meta: { title: "物料管理", icon: "&#xe60a;", sort: 10 },
};
const BasicDataGroupRoute: RouteRecordRaw = {
  path: "/basicData",
  name: "/basicData-group",
  redirect: "/basicData/org",
  meta: { title: "模块管理", icon: "&#xe609;", sort: 5 },
  children: [OrgRoute, ProjectRoute, ProductRoute, RegistrationCertificateRoute, MaterialRoute],
};

/** ========== 根布局路由 ========== */
const rootRoute: RouteRecordRaw = {
  path: "/",
  name: "/",
  component: () => import("@/layout/index.vue"),
  redirect: "/home",
  meta: { isKeepAlive: true },
  children: [
    HomeGroupRoute,
    BusinessGroupRoute,
    AuthGroupRoute,
    SystemGroupRoute,
    CustomerGroupRoute,
    BasicDataGroupRoute,
  ],
};


const LoginRoute: RouteRecordRaw = {
  path: "/login",
  name: "login",
  component: () => import("@/views/login.vue"),
  meta: { title: "登录", icon: "&#xe602;", sort: 15 },
};

/** ========== 所有子路由 ========== */
const childrenRoutes: RouteRecordRaw[] = rootRoute.children!;

/** ========== 创建 router ========== */
const router = createRouter({
  history: createWebHashHistory(),
  routes: [rootRoute, LoginRoute],
});

/** ========== 初始化路由状态 ========== */
const routesStore = useRoutes(pinia);
routesStore.setMenuRoutes(childrenRoutes);
routesStore.setWholeRoutes([rootRoute, LoginRoute]);

/** ========== 导出 ========== */
export { rootRoute, LoginRoute };
export default router;
