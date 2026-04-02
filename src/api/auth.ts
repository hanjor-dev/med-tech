import $axios from '@/utils/http';

/** ========== 登录 ========== */
export interface LoginReq {
  username: string;
  password: string;
}
export interface UserVO {
  id?: number | string;
  username?: string;
  realName?: string;
  phone?: string;
  email?: string;
  sex?: number;
  sexName?: string;
  avatar?: string;
  accountType?: number;
  accountTypeName?: string;
  orgId?: number | string;
  orgName?: string;
  deptId?: number | string;
  deptName?: string;
  roleId?: number | string;
  roleName?: string;
  roleCode?: string;
  hospitalScopeEnabled?: number;
  status?: number;
  statusName?: string;
  remark?: string;
  employeeNo?: string;
  specialty?: string;
  specialtyName?: string;
  qualification?: string;
  settlementType?: number;
  settlementTypeName?: string;
  createTime?: string;
  
}
export interface MenuVO {
  id: number | string;
  resourceName: string;
  path: string;
  icon?: string;
  children?: MenuVO[];
  [key: string]: any;
}
export interface LoginRes {
  token: string;
  user: UserVO;
  menus: MenuVO[];
  permissions: string[];
}

/** ========== 登出 ========== */
export const logoutApi = (): Promise<any> =>
  $axios.post('api/system/auth/logout').then(res => res.data);

/** ========== 获取当前用户信息 ========== */
export interface UserInfoRes {
  user: UserVO;
  menus: MenuVO[];
  permissions: string[];
}
export const getUserInfoApi = (): Promise<UserInfoRes> =>
  $axios.get<UserInfoRes>('api/system/auth/info').then(res => res.data as UserInfoRes);

/** ========== 修改密码 ========== */
export interface ChangePasswordReq {
  oldPassword: string;
  newPassword: string;
}
export const changePasswordApi = (data: ChangePasswordReq): Promise<any> =>
  $axios.put('api/system/auth/password', data).then(res => res.data);
