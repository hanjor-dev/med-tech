import { createApp } from 'vue'
import App from './App.vue'
import router from '@/router';
import pinia from '@/stores/index';
import ElementPlus from 'element-plus';
import locale from 'element-plus/es/locale/lang/zh-cn'

import '@/assets/icons/iconfont.css'
import 'element-plus/dist/index.css'
import '@/assets/style/index.scss'

const app = createApp(App); 
app.use(router).use(pinia).use(ElementPlus, { locale }).mount('#app')
