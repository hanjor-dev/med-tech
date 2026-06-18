import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getNotificationList, getUnreadCount, confirmMessage } from '@/api/notification'
import { NotificationWebSocket } from '@/utils/websocket'
import $axios from '@/utils/http'
import type { NotificationMessage, WebSocketMessage } from '@/types/notification'

export const useNotificationStore = defineStore('notification', () => {
  const unreadCount = ref(0)
  const popupQueue = ref<NotificationMessage[]>([])
  const currentPopup = ref<NotificationMessage | null>(null)

  let wsInstance: NotificationWebSocket | null = null

  const hasUnread = computed(() => unreadCount.value > 0)

  /** 初始化通知系统 */
  async function init() {
    await refreshUnreadCount()

    const saved = localStorage.getItem('notification_popup_queue')
    if (saved) {
      try {
        popupQueue.value = JSON.parse(saved)
        showNextPopup()
      } catch (err) {
        console.error('恢复弹窗队列失败', err)
      }
    }

    try {
      const res = await getNotificationList({
        messageType: 'POPUP',
        isConfirmed: 0,
        pageSize: 100
      })
      if (res.records?.length) {
        popupQueue.value = res.records
        localStorage.setItem('notification_popup_queue', JSON.stringify(res.records))
        showNextPopup()
      }
    } catch (err) {
      console.error('拉取离线弹窗失败', err)
    }

    connectWebSocket()
  }

  /** 刷新未读数 */
  async function refreshUnreadCount() {
    try {
      const res = await getUnreadCount()
      unreadCount.value = res.total
    } catch (err) {
      console.error('获取未读数失败', err)
    }
  }

  /** 连接 WebSocket */
  function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const base = $axios.defaults.baseURL || '/yi'
    const wsUrl = import.meta.env.VITE_WS_URL || `${protocol}//${window.location.host}${base}/notification/websocket`

    wsInstance = new NotificationWebSocket(wsUrl, handleWebSocketMessage)
    wsInstance.connect()
  }

  /** WebSocket 消息处理 */
  function handleWebSocketMessage(msg: WebSocketMessage) {
    if (msg.type === 'NEW_MESSAGE') {
      refreshUnreadCount()

      if (msg.data.messageType === 'POPUP') {
        popupQueue.value.push(msg.data)
        localStorage.setItem('notification_popup_queue', JSON.stringify(popupQueue.value))
        if (!currentPopup.value) {
          showNextPopup()
        }
      }
    }
  }

  /** 显示下一个弹窗 */
  function showNextPopup() {
    if (popupQueue.value.length === 0) {
      currentPopup.value = null
      localStorage.removeItem('notification_popup_queue')
      return
    }
    currentPopup.value = popupQueue.value.shift()!
    localStorage.setItem('notification_popup_queue', JSON.stringify(popupQueue.value))
  }

  /** 确认当前弹窗 */
  async function confirmCurrentPopup() {
    if (!currentPopup.value) return

    try {
      await confirmMessage(currentPopup.value.id)
      await refreshUnreadCount()
      showNextPopup()
    } catch (err) {
      console.error('确认弹窗失败', err)
    }
  }

  /** 断开 WebSocket */
  function disconnect() {
    wsInstance?.disconnect()
    wsInstance = null
  }

  return {
    unreadCount,
    hasUnread,
    currentPopup,
    popupQueue,
    init,
    refreshUnreadCount,
    confirmCurrentPopup,
    disconnect
  }
})
