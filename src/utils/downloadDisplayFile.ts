import { ElMessage } from 'element-plus'

export function downloadDisplayFile(downloadUrl?: string | null, fileName?: string) {
  if (!downloadUrl) {
    ElMessage.warning('暂无下载地址')
    return
  }
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = fileName || ''
  document.body.appendChild(link)
  link.click()
  link.remove()
}
