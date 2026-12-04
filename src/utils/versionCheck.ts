import { h } from 'vue'
import { ElNotification, ElButton } from 'element-plus'

// ── 版本更新提醒 ─────────────────────────────────────────────────────────
// 打包时 vite 会在 dist 根目录生成 version.json（见 vite.config.ts 的 appVersionPlugin），
// 前端定时轮询该文件，与构建时注入的 __APP_VERSION__ 比对，不一致则提醒用户刷新。

const CHECK_INTERVAL = 5 * 60 * 1000 // 轮询间隔：5 分钟

/** 旧 chunk 加载失败自动刷新的标记（sessionStorage），防止刷新死循环 */
export const CHUNK_RELOAD_FLAG = 'app_chunk_reload_flag'

let notified = false

/** 拉取服务器上的 version.json 与当前构建版本比对 */
const checkUpdate = async () => {
  try {
    // 加时间戳参数绕过浏览器/代理缓存
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return
    const data = await res.json()
    if (data?.version && data.version !== __APP_VERSION__) {
      showUpdateNotification()
    }
  } catch {
    // 网络异常时忽略，等待下次轮询
  }
}

/** 弹出更新提醒（常驻，用户点击按钮刷新页面） */
const showUpdateNotification = () => {
  if (notified) return
  notified = true
  ElNotification({
    title: '系统更新',
    type: 'warning',
    duration: 0,
    message: h('div', { style: 'display:flex;align-items:center;gap:12px;' }, [
      h('span', null, '检测到新版本已发布，请刷新页面获取最新内容。'),
      h(ElButton, {
        type: 'primary',
        size: 'small',
        onClick: () => window.location.reload(),
      }, () => '立即刷新'),
    ]),
  })
}

/**
 * 初始化版本更新检测：
 * 1. 定时轮询 version.json，发现新版本弹窗提醒刷新
 * 2. 切回浏览器标签页时立即检查一次
 */
export const initVersionCheck = () => {
  // 新页面加载成功后清除 chunk 兜底刷新标记，保证下次版本更新仍可自动刷新
  sessionStorage.removeItem(CHUNK_RELOAD_FLAG)

  setInterval(checkUpdate, CHECK_INTERVAL)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkUpdate()
  })
}
