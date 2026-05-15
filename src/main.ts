import 'element-plus/theme-chalk/dark/css-vars.css'
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)

// init settings store early to apply dark class before render
import { useSettingsStore } from '@/stores/settings'
useSettingsStore()

app.use(router)

app.mount('#app')
