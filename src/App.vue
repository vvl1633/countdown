<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()
</script>

<template>
  <el-config-provider :size="settings.size">
    <RouterView />
  </el-config-provider>
</template>
