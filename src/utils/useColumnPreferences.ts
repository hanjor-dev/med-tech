import { ref } from 'vue'
import { ElMessage } from 'element-plus'

/** Finish pending drag saves before clearing this user's preferences. */
export function useColumnPreferences(clear: () => Promise<unknown>, reload: () => Promise<void>) {
  const resettingColumns = ref(false)
  let pending = Promise.resolve()

  function saveColumnOrder(save: () => Promise<unknown>) {
    if (resettingColumns.value) return
    pending = pending.then(async () => {
      await save()
    }).catch(() => { ElMessage.error('列顺序保存失败') })
  }

  async function restoreColumns() {
    if (resettingColumns.value) return
    resettingColumns.value = true
    try {
      await pending
      await clear()
      await reload()
    } catch {
      ElMessage.error('恢复默认列失败')
    } finally {
      resettingColumns.value = false
    }
  }

  return { resettingColumns, saveColumnOrder, restoreColumns }
}
