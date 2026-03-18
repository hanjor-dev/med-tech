<template>
  <div class="layout-navbars-tagsview">
    <el-scrollbar ref="scrollbarRef">
      <ul class="layout-navbars-tagsview-ul tags-style-five" ref="tagsUlRef">
        <li v-for="(v, k) in state.tagsViewList" :key="k" class="layout-navbars-tagsview-ul-li" :data-url="v.url"
          :class="{ 'is-active': isActive(v) }" @click="onTagsClick(v, k)" :ref="(el) => {
            if (el) tagsRefs[k] = el;
          }
            ">
          <i class="iconfont icon-webicon318 layout-navbars-tagsview-ul-li-iconfont" v-if="isActive(v)"></i>
          <span>{{ v.meta.title }}</span>
          <el-icon class="el-icon--right layout-navbars-tagsview-ul-li-icon layout-icon-three" @click.stop="closeCurrentTagsView(v.url)" v-if="!v.meta.isAffix">
            <Close />
          </el-icon>
        </li>
      </ul>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts" name="layoutTagsView">
import { reactive, onMounted, computed, ref, nextTick, onBeforeUpdate, onBeforeMount, onUnmounted, watch, Ref, ComponentPublicInstance } from 'vue';
import { useRoute, useRouter, onBeforeRouteUpdate } from 'vue-router';
import { storeToRefs } from 'pinia';
import { Close } from '@element-plus/icons-vue';
import { useTagsViewRoutes } from '@/stores/tagsViewRoutes';
import { Session } from '@/utils/storage';
import { isObjectValueEqual } from '@/utils/arrayOperation';
import { useKeepALiveNames } from '@/stores/keepAliveNames';
interface TagsViewState<T=any> {
  routeActive: string | T;
  routePath: string | unknown;
  tagsViewList: T[];
  tagsViewRoutesList:T[];
}
// 定义变量内容
const tagsRefs = ref<(Element|ComponentPublicInstance)[]>([]);
const storesTagsViewRoutes = useTagsViewRoutes();
const { tagsViewRoutes } = storeToRefs(storesTagsViewRoutes);
const storesKeepALiveNames = useKeepALiveNames();

const route = useRoute();
const router = useRouter();
const state = reactive<TagsViewState>({
  routeActive: '',
  routePath: route.path,
  tagsViewList: [],
  tagsViewRoutesList: [],
});

// 设置 tagsView 高亮
const isActive = (v: RouteItem) => {
  if ((v.query && Object.keys(v.query).length) || (v.params && Object.keys(v.params).length)) {
    return v.url ? v.url === state.routeActive : v.path === state.routeActive;
  } else {
    return v.path === state.routePath;
  }
};
// 存储 tagsViewList 到浏览器临时缓存中，页面刷新时，保留记录
const addBrowserSetSession = (tagsViewList: Array<object>) => {
  Session.set('tagsViewList', tagsViewList);
};
// 获取 pinia 中的 tagsViewRoutes 列表
const getTagsViewRoutes = async () => {
  state.routeActive = await setTagsViewHighlight(route);
  state.routePath = (await route.meta.isDynamic) ? route.meta.isDynamicPath : route.path;
  state.tagsViewList = [];
  state.tagsViewRoutesList = tagsViewRoutes.value;
  initTagsView();
};
// pinia 中获取路由信息：如果是设置了固定的（isAffix），进行初始化显示
const initTagsView = async () => {
  console.log(Session.get('tagsViewList'), '999');
  if (Session.get('tagsViewList')) {
    state.tagsViewList = await Session.get('tagsViewList');
  } else {
    await state.tagsViewRoutesList.map((v: RouteItem) => {
      if (v.meta?.isAffix && !v.meta.isHide) {
        v.url = setTagsViewHighlight(v);
        state.tagsViewList.push({ ...v });
        storesKeepALiveNames.addCachedView(v);
      }
    });
    await addTagsView(route.path, <RouteToFrom>route);
  }
};
// 处理可开启多标签详情，单标签详情（动态路由（xxx/:id/:name"），普通路由处理）
const solveAddTagsView = async (path: string, to?: RouteToFrom) => {
  let isDynamicPath = to?.meta?.isDynamic ? to.meta.isDynamicPath : path;
  let current = state.tagsViewList.filter(
    (v: RouteItem) =>
      v.path === isDynamicPath &&
      isObjectValueEqual(
        to?.meta?.isDynamic ? (v.params ? v.params : null) : v.query ? v.query : null,
        to?.meta?.isDynamic ? (to?.params ? to?.params : null) : to?.query ? to?.query : null
      )
  );
  if (current.length <= 0) {
    // 防止：Avoid app logic that relies on enumerating keys on a component instance. The keys will be empty in production mode to avoid performance overhead.
    let findItem = state.tagsViewRoutesList.find((v: RouteItem) => v.path === isDynamicPath);
    if (!findItem) return false;
    if (findItem.meta.isAffix) return false;
    if (findItem.meta.isLink && !findItem.meta.isIframe) return false;
    to?.meta?.isDynamic ? (findItem.params = to.params) : (findItem.query = to?.query);
    findItem.url = setTagsViewHighlight(findItem);
    state.tagsViewList.push({ ...findItem });
    await storesKeepALiveNames.addCachedView(findItem);
    addBrowserSetSession(state.tagsViewList);
  }
};
// // 处理单标签时，第二次的值未覆盖第一次的 tagsViewList 值（Session Storage）
// const singleAddTagsView = (path: string, to?: RouteToFrom) => {
//   let isDynamicPath = to?.meta?.isDynamic ? to.meta.isDynamicPath : path;
//   state.tagsViewList.forEach((v) => {
//     if (
//       v.path === isDynamicPath &&
//       !isObjectValueEqual(
//         to?.meta?.isDynamic ? (v.params ? v.params : null) : v.query ? v.query : null,
//         to?.meta?.isDynamic ? (to?.params ? to?.params : null) : to?.query ? to?.query : null
//       )
//     ) {
//       to?.meta?.isDynamic ? (v.params = to.params) : (v.query = to?.query);
//       v.url = setTagsViewHighlight(v);
//       addBrowserSetSession(state.tagsViewList);
//     }
//   });
// };
// 1、添加 tagsView：未设置隐藏（isHide）也添加到在 tagsView 中（可开启多标签详情，单标签详情）
const addTagsView = (path: string, to?: RouteToFrom) => {
  // 防止拿取不到路由信息
  nextTick(async () => {
    let item: RouteItem;
    if (to?.meta?.isDynamic) {
      // 动态路由（xxx/:id/:name"）：参数不同，开启多个 tagsview
      await solveAddTagsView(path, to);
      if (state.tagsViewList.some((v: RouteItem) => v.path === to?.meta?.isDynamicPath)) {
        // 防止首次进入界面时(登录进入) tagsViewList 不存浏览器中
        addBrowserSetSession(state.tagsViewList);
        return false;
      }
      item = state.tagsViewRoutesList.find((v: RouteItem) => v.path === to?.meta?.isDynamicPath);
    } else {
      // 普通路由：参数不同，开启多个 tagsview
      await solveAddTagsView(path, to);
      if (state.tagsViewList.some((v: RouteItem) => v.path === path)) {
        // 防止首次进入界面时(登录进入) tagsViewList 不存浏览器中
        addBrowserSetSession(state.tagsViewList);
        return false;
      }
      item = state.tagsViewRoutesList.find((v: RouteItem) => v.path === path);
    }
    if (!item) return false;
    if (item?.meta?.isLink && !item.meta.isIframe) return false;
    if (to?.meta?.isDynamic) item.params = to?.params ? to?.params : route.params;
    else item.query = to?.query ? to?.query : route.query;
    item.url = setTagsViewHighlight(item);
    // await storesKeepALiveNames.addCachedView(item);
    await state.tagsViewList.push({ ...item });
    await addBrowserSetSession(state.tagsViewList);
  });
};
// 3、关闭当前 tagsView：如果是设置了固定的（isAffix），不可以关闭
const closeCurrentTagsView = (path: string) => {
  state.tagsViewList.map((v: RouteItem, k: number, arr: RouteItems) => {
    if (!v.meta?.isAffix) {
      if (v.url === path) {
        storesKeepALiveNames.delCachedView(v);
        state.tagsViewList.splice(k, 1);
        setTimeout(() => {
          if (state.tagsViewList.length === k && state.routeActive === path) {
            // 最后一个且高亮时
            if (arr[arr.length - 1].meta.isDynamic) {
              // 动态路由（xxx/:id/:name"）
              if (k !== arr.length) router.push({ name: arr[k].name, params: arr[k].params });
              else router.push({ name: arr[arr.length - 1].name, params: arr[arr.length - 1].params });
            } else {
              // 普通路由
              if (k !== arr.length) router.push({ path: arr[k].path, query: arr[k].query });
              else router.push({ path: arr[arr.length - 1].path, query: arr[arr.length - 1].query });
            }
          } else {
            // 非最后一个且高亮时，跳转到下一个
            if (state.tagsViewList.length !== k && state.routeActive === path) {
              if (arr[k].meta.isDynamic) {
                // 动态路由（xxx/:id/:name"）
                router.push({ name: arr[k].name, params: arr[k].params });
              } else {
                // 普通路由
                router.push({ path: arr[k].path, query: arr[k].query });
              }
            }
          }
        }, 0);
      }
    }
  });
  addBrowserSetSession(state.tagsViewList);
};
// 当前的 tagsView 项点击时
const onTagsClick = (v: RouteItem, k: number) => {
  router.push(v);
};
// 处理 tagsView 高亮（多标签详情时使用，单标签详情未使用）
const setTagsViewHighlight = (v: RouteToFrom) => {
  let params = v.query && Object.keys(v.query).length > 0 ? v.query : v.params;
  if (!params || Object.keys(params).length <= 0) return v.path;
  let path = '';
  for (let i in params) {
    path += params[i];
  }
  // 判断是否是动态路由（xxx/:id/:name"）
  return `${v.meta?.isDynamic ? v.meta.isDynamicPath : v.path}-${path}`;
};
// 页面更新时
onBeforeUpdate(() => {
  tagsRefs.value = [];
});
// 页面加载时
onMounted(() => {
  // 初始化 pinia 中的 tagsViewRoutes 列表
  getTagsViewRoutes();
});
// 路由更新时（组件内生命钩子）
onBeforeRouteUpdate(async (to) => {
  state.routeActive = setTagsViewHighlight(to);
  state.routePath = to.meta.isDynamic ? to.meta.isDynamicPath : to.path;
  await addTagsView(to.path, <RouteToFrom>to);
});
// 监听路由的变化，动态赋值给 tagsView
watch(
  () => tagsViewRoutes.value,
  (val) => {
    if (val.length === state.tagsViewRoutesList.length) return false;
    getTagsViewRoutes();
  },
  {
    deep: true,
  }
);
</script>

<style scoped lang="scss">
.layout-navbars-tagsview {
  background-color: var(--el-color-white);
  border-bottom: 1px solid var(--next-border-color-light);
  position: relative;
  z-index: 4;

  :deep(.el-scrollbar__wrap) {
    overflow-x: auto !important;
  }

  &-ul {
    list-style: none;
    margin: 0;
    padding: 0;
    height: 34px;
    display: flex;
    align-items: center;
    color: var(--el-text-color-regular);
    font-size: 12px;
    white-space: nowrap;
    padding: 0 15px;

    &-li {
      height: 26px;
      line-height: 26px;
      display: flex;
      align-items: center;
      border: 1px solid var(--el-border-color-lighter);
      padding: 0 15px;
      margin-right: 5px;
      border-radius: 2px;
      position: relative;
      z-index: 0;
      cursor: pointer;
      justify-content: space-between;

      &:hover {
        background-color: var(--el-color-primary-light-9);
        color: var(--el-color-primary);
        border-color: var(--el-color-primary-light-5);
      }

      &-iconfont {
        position: relative;
        left: -5px;
        font-size: 12px;
      }

      &-icon {
        border-radius: 100%;
        position: relative;
        height: 14px;
        width: 14px;
        text-align: center;
        line-height: 14px;
        right: -5px;

        &:hover {
          color: var(--el-color-white);
          background-color: var(--el-color-primary-light-3);
        }
      }

      .layout-icon-active {
        display: block;
      }

      .layout-icon-three {
        display: none;
      }
    }

    .is-active {
      color: var(--el-color-white);
      background: var(--el-color-primary);
      border-color: var(--el-color-primary);
      transition: border-color 3s ease;
    }
  }
}

.tags-style-five {
  align-items: flex-end;

  .tags-style-five-svg {
    -webkit-mask-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzAiIGhlaWdodD0iNzAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgZmlsbD0ibm9uZSI+CgogPGc+CiAgPHRpdGxlPkxheWVyIDE8L3RpdGxlPgogIDxwYXRoIHRyYW5zZm9ybT0icm90YXRlKC0wLjEzMzUwNiA1MC4xMTkyIDUwKSIgaWQ9InN2Z18xIiBkPSJtMTAwLjExOTE5LDEwMGMtNTUuMjI4LDAgLTEwMCwtNDQuNzcyIC0xMDAsLTEwMGwwLDEwMGwxMDAsMHoiIG9wYWNpdHk9InVuZGVmaW5lZCIgc3Ryb2tlPSJudWxsIiBmaWxsPSIjRjhFQUU3Ii8+CiAgPHBhdGggZD0ibS0wLjYzNzY2LDcuMzEyMjhjMC4xMTkxOSwwIDAuMjE3MzcsMC4wNTc5NiAwLjQ3Njc2LDAuMTE5MTljMC4yMzIsMC4wNTQ3NyAwLjI3MzI5LDAuMDM0OTEgMC4zNTc1NywwLjExOTE5YzAuMDg0MjgsMC4wODQyOCAwLjM1NzU3LDAgMC40NzY3NiwwbDAuMTE5MTksMGwwLjIzODM4LDAiIGlkPSJzdmdfMiIgc3Ryb2tlPSJudWxsIiBmaWxsPSJub25lIi8+CiAgPHBhdGggZD0ibTI4LjkyMTM0LDY5LjA1MjQ0YzAsMC4xMTkxOSAwLDAuMjM4MzggMCwwLjM1NzU3bDAsMC4xMTkxOWwwLDAuMTE5MTkiIGlkPSJzdmdfMyIgc3Ryb2tlPSJudWxsIiBmaWxsPSJub25lIi8+CiAgPHJlY3QgaWQ9InN2Z180IiBoZWlnaHQ9IjAiIHdpZHRoPSIxLjMxMTA4IiB5PSI2LjgzNTUyIiB4PSItMC4wNDE3MSIgc3Ryb2tlPSJudWxsIiBmaWxsPSJub25lIi8+CiAgPHJlY3QgaWQ9InN2Z181IiBoZWlnaHQ9IjEuNzg3ODQiIHdpZHRoPSIwLjExOTE5IiB5PSI2OC40NTY1IiB4PSIyOC45MjEzNCIgc3Ryb2tlPSJudWxsIiBmaWxsPSJub25lIi8+CiAgPHJlY3QgaWQ9InN2Z182IiBoZWlnaHQ9IjQuODg2NzciIHdpZHRoPSIxOS4wNzAzMiIgeT0iNTEuMjkzMjEiIHg9IjM2LjY2ODY2IiBzdHJva2U9Im51bGwiIGZpbGw9Im5vbmUiLz4KIDwvZz4KPC9zdmc+'),
      url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzAiIGhlaWdodD0iNzAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgZmlsbD0ibm9uZSI+CiA8Zz4KICA8dGl0bGU+TGF5ZXIgMTwvdGl0bGU+CiAgPHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoLTg5Ljc2MjQgNy4zMzAxNCA1NS4xMjUyKSIgc3Ryb2tlPSJudWxsIiBpZD0ic3ZnXzEiIGZpbGw9IiNGOEVBRTciIGQ9Im02Mi41NzQ0OSwxMTcuNTIwODZjLTU1LjIyOCwwIC0xMDAsLTQ0Ljc3MiAtMTAwLC0xMDBsMCwxMDBsMTAwLDB6IiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGZpbGwtcnVsZT0iZXZlbm9kZCIvPgogIDxwYXRoIGQ9Im0tMC42Mzc2Niw3LjMxMjI4YzAuMTE5MTksMCAwLjIxNzM3LDAuMDU3OTYgMC40NzY3NiwwLjExOTE5YzAuMjMyLDAuMDU0NzcgMC4yNzMyOSwwLjAzNDkxIDAuMzU3NTcsMC4xMTkxOWMwLjA4NDI4LDAuMDg0MjggMC4zNTc1NywwIDAuNDc2NzYsMGwwLjExOTE5LDBsMC4yMzgzOCwwIiBpZD0ic3ZnXzIiIHN0cm9rZT0ibnVsbCIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Im0yOC45MjEzNCw2OS4wNTI0NGMwLDAuMTE5MTkgMCwwLjIzODM4IDAsMC4zNTc1N2wwLDAuMTE5MTlsMCwwLjExOTE5IiBpZD0ic3ZnXzMiIHN0cm9rZT0ibnVsbCIgZmlsbD0ibm9uZSIvPgogIDxyZWN0IGlkPSJzdmdfNCIgaGVpZ2h0PSIwIiB3aWR0aD0iMS4zMTEwOCIgeT0iNi44MzU1MiIgeD0iLTAuMDQxNzEiIHN0cm9rZT0ibnVsbCIgZmlsbD0ibm9uZSIvPgogIDxyZWN0IGlkPSJzdmdfNSIgaGVpZ2h0PSIxLjc4Nzg0IiB3aWR0aD0iMC4xMTkxOSIgeT0iNjguNDU2NSIgeD0iMjguOTIxMzQiIHN0cm9rZT0ibnVsbCIgZmlsbD0ibm9uZSIvPgogIDxyZWN0IGlkPSJzdmdfNiIgaGVpZ2h0PSI0Ljg4Njc3IiB3aWR0aD0iMTkuMDcwMzIiIHk9IjUxLjI5MzIxIiB4PSIzNi42Njg2NiIgc3Ryb2tlPSJudWxsIiBmaWxsPSJub25lIi8+CiA8L2c+Cjwvc3ZnPg=='),
      url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><rect rx='8' width='100%' height='100%' fill='%23F8EAE7'/></svg>");
    -webkit-mask-size: 18px 30px, 20px 30px, calc(100% - 30px) calc(100% + 17px);
    -webkit-mask-position: right bottom, left bottom, center top;
    -webkit-mask-repeat: no-repeat;
  }

  .layout-navbars-tagsview-ul-li {
    padding: 0 5px;
    border-width: 15px 27px 15px;
    border-style: solid;
    border-color: transparent;
    margin: 0 -15px;

    .layout-icon-active,
    .layout-navbars-tagsview-ul-li-iconfont,
    .layout-navbars-tagsview-ul-li-refresh {
      display: none;
    }

    .layout-icon-three {
      display: block;
    }

    &:hover {
      @extend .tags-style-five-svg;
      background: var(--el-color-primary-light-9);
      color: unset;
    }
  }

  .is-active {
    @extend .tags-style-five-svg;
    background: var(--el-color-primary-light-9) !important;
    color: var(--el-color-primary) !important;
    z-index: 1;
  }
}

.layout-navbars-tagsview-shadow {
  box-shadow: rgb(0 21 41 / 4%) 0px 1px 4px;
}
</style>
