import { createApp } from 'vue'
import {
  ElButton,
  ElDatePicker,
  ElDrawer,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElSelect,
  ElTag
} from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import pinia from './store'

const app = createApp(App)

;[ElButton, ElDatePicker, ElDrawer, ElForm, ElFormItem, ElInput, ElOption, ElSelect, ElTag].forEach(
  (component) => {
    app.use(component)
  }
)

app.use(pinia).mount('#app')
