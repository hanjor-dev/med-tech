import { defineStore } from "pinia";
interface ThemeConfigState {
  themeConfig: {
    isCollapse: boolean;
  }
}
export const useThemeConfig = defineStore('themeConfig', {
  state: (): ThemeConfigState => ({
    themeConfig: {
      isCollapse: false,
    }
  }),
  actions: {
    async setThemeConfig(data: ThemeConfigState['themeConfig']) {
      this.themeConfig = data;
    }
  }
})