import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

export interface CountdownItem {
  id: string
  name: string
  targetTime: number
}

function loadFromStorage(): CountdownItem[] {
  try {
    const raw = localStorage.getItem('countdown-items')
    if (raw) return JSON.parse(raw)
  } catch { /* corrupted data, reset */ }
  return []
}

function saveToStorage(items: CountdownItem[]) {
  localStorage.setItem('countdown-items', JSON.stringify(items))
}

export const useCountdownStore = defineStore('countdown', () => {
  const items = ref<CountdownItem[]>(loadFromStorage())

  const sortedItems = computed(() =>
    [...items.value].sort((a, b) => a.targetTime - b.targetTime),
  )

  watch(items, (val) => saveToStorage(val), { deep: true })

  function addCountdown(name: string, hours: number, minutes: number, seconds: number) {
    const durationMs = ((hours * 3600) + (minutes * 60) + seconds) * 1000
    const targetTime = Date.now() + durationMs
    const id = crypto.randomUUID()
    items.value.push({ id, name, targetTime })
  }

  function removeCountdown(id: string) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function removeCountdowns(ids: string[]) {
    const idSet = new Set(ids)
    items.value = items.value.filter((item) => !idSet.has(item.id))
  }

  return { items: sortedItems, addCountdown, removeCountdown, removeCountdowns }
})
