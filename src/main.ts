import { createApp } from 'vue';
import App from './App.vue';
// 导入 SVG 精灵图（由插件自动生成）
import 'virtual:svg-icons-register';
// 导入 SVG 图标组件
import SvgIcon from '@/components/SvgIcon/index.vue';

const app = createApp(App);

// 全局注册 SvgIcon 组件
app.component('SvgIcon', SvgIcon);

app.mount('#app');
