<template>
  <div class="todo-wrap">
    <div class="panel-title"><span class="title-bar" />待办事项</div>
    <div v-if="!todos.length" class="empty">暂无待办</div>
    <div v-for="item in todos" :key="item.id" class="todo-item" @click="item.link && $router.push(item.link)">
      <span class="dot" :class="{ urgent: item.urgent }" />
      <span class="todo-name" :class="{ urgent: item.urgent }">{{ item.title }}</span>
      <span v-if="item.count" class="todo-count" :class="{ urgent: item.urgent }">{{ item.count }}</span>
      <el-icon class="arrow"><ArrowRight /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue'
import type { TodoVO } from '@/api/dashboard'
defineProps<{ todos: TodoVO[] }>()
</script>

<style scoped>
.todo-wrap {
  background: linear-gradient(135deg, rgba(0,40,80,.8), rgba(0,20,50,.9));
  border: 1px solid rgba(0,180,255,.2);
  border-radius: 4px;
  padding: 14px;
  flex: 1; min-height: 0; overflow-y: auto;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
}
.panel-title {
  font-size: 12px; letter-spacing: 2px; color: #00c8ff;
  margin-bottom: 10px; padding-bottom: 8px;
  border-bottom: 1px solid rgba(0,180,255,.15);
  display: flex; align-items: center; gap: 8px;
}
.title-bar {
  display: inline-block; width: 3px; height: 13px;
  background: linear-gradient(180deg, #00c8ff, #0050a0);
  border-radius: 1px;
}
.empty { font-size: 12px; color: #2a4060; text-align: center; padding: 20px 0; }
.todo-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(0,180,255,.07);
  cursor: pointer; transition: padding-left .15s;
}
.todo-item:last-child { border-bottom: none; }
.todo-item:hover { padding-left: 4px; }
.todo-item:hover .todo-name { color: #e0f4ff; }
.dot { width: 5px; height: 5px; border-radius: 50%; background: #00c8ff; box-shadow: 0 0 6px rgba(0,200,255,.6); flex-shrink: 0; }
.dot.urgent { background: #ff6b6b; box-shadow: 0 0 6px rgba(255,107,107,.6); }
.todo-name { flex: 1; font-size: 12px; color: #5a8ab0; letter-spacing: .5px; }
.todo-name.urgent { color: #ff9f9f; }
.todo-count {
  font-size: 11px; font-family: 'Courier New', monospace;
  background: rgba(0,180,255,.12);
  color: #00c8ff;
  border: 1px solid rgba(0,180,255,.25);
  border-radius: 2px;
  padding: 0 7px; min-width: 24px; text-align: center;
}
.todo-count.urgent { background: rgba(255,107,107,.12); color: #ff9f9f; border-color: rgba(255,107,107,.25); }
.arrow { font-size: 10px; color: #2a4060; }
</style>
