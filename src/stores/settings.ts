import { useDark, useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'

export const useSettingsStore = defineStore('settings', () => {
  const darkMode = useDark({
    storageKey: 'countdown-dark-mode',
  })
  const size = useStorage<'small' | 'default' | 'large'>('countdown-size', 'default')

  return { darkMode, size }
})
