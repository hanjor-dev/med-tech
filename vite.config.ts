import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "path";

const pathResolve = (dir: string) => {
  return resolve(__dirname, ".", dir);
};

const alias: Record<string, string> = {
  "@": pathResolve("./src/"),
};

// ── 构建版本号（每次打包唯一），用于线上更新提醒 ─────────────────────────────
const APP_VERSION = `v_${Date.now()}`;

/** 打包时向 dist 根目录输出 version.json，前端轮询该文件与 __APP_VERSION__ 比对 */
function appVersionPlugin(): Plugin {
  return {
    name: "app-version",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify(
          { version: APP_VERSION, buildTime: new Date().toLocaleString("zh-CN") },
          null,
          2
        ),
      });
    },
  };
}

export default defineConfig({
  resolve: { alias },
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },
  plugins: [vue(), appVersionPlugin()],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/assets/style/variables.scss" as *;`
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash:8].js",
        chunkFileNames: "assets/[name]-[hash:8].js",
        assetFileNames: "assets/[name]-[hash:8][extname]"
      }
    }
  },
  server: {
    host: "0.0.0.0",
    proxy: {
      ["/yi"]: {
        // target: "http://yigongbao.hanjor.top/api",
        // target: "http://81.70.104.108:8082/api",
          target: "http://150.158.82.46:8083/yi",
        changeOrigin: true,
        secure: false,
        ws: true,
        rewrite: (path) => path.replace(/^\/yi/, ""),
      },
    },
  },
});
