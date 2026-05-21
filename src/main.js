import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import pinia from './store'

createApp(App).use(pinia).use(ElementPlus).mount('#app')
