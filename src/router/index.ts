import { createRouter, createWebHashHistory } from 'vue-router'
import CountdownView from '../views/CountdownView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'countdown',
      component: CountdownView,
    },
  ],
})

export default router
