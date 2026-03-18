import { Session } from "@/utils/storage";
import { defineStore } from "pinia";
interface UserInfoState {
  userInfos: {
    userName: string;
  }
}
export const useUserInfo = defineStore("userInfo", {
  state: (): UserInfoState => ({
    userInfos: {
      userName: "",
    },
  }),
  actions: {
    async setUserInfos(data: UserInfoState) {
      // 存储用户信息到浏览器缓存
      if (Session.get("userInfo")) {
        this.userInfos = Session.get("userInfo");
      } else {
        this.userInfos  = data.userInfos;
      }
    },
  },
});
