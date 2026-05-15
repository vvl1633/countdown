<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useCountdownStore, type CountdownItem } from "@/stores/countdown";
import { useSettingsStore } from "@/stores/settings";

const store = useCountdownStore();
const settings = useSettingsStore();

const name = ref("");
const timeValue = ref<Date | null>(null);
const selectedRows = ref<CountdownItem[]>([]);

const now = ref(Date.now());
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now();
  }, 1000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});

function formatRemaining(targetTime: number): string {
  const diff = targetTime - now.value;
  if (diff <= 0) return "已结束";

  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  const parts: string[] = [];
  if (h > 0) parts.push(`${h}小时`);
  if (m > 0) parts.push(`${m}分`);
  parts.push(`${s}秒`);
  return parts.join("");
}

function formatTargetTime(targetTime: number): string {
  const d = new Date(targetTime);
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

const isExpired = (targetTime: number) => targetTime - now.value <= 0;

const canAdd = computed(() => {
  if (name.value.trim() === "" || !timeValue.value) return false;
  const t = timeValue.value;
  return t.getHours() + t.getMinutes() + t.getSeconds() > 0;
});

function handleAdd() {
  if (!canAdd.value || !timeValue.value) {
    ElMessage.warning("请输入名称和倒计时时间");
    return;
  }
  const h = timeValue.value.getHours();
  const m = timeValue.value.getMinutes();
  const s = timeValue.value.getSeconds();
  store.addCountdown(name.value.trim(), h, m, s);
  ElMessage.success(`已添加 "${name.value.trim()}" 的倒计时`);
  name.value = "";
  timeValue.value = null;
}

async function handleDelete(id: string, itemName: string) {
  try {
    await ElMessageBox.confirm(`确定要删除 "${itemName}" 的倒计时吗？`, "确认删除", {
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      type: "warning",
    });
    store.removeCountdown(id);
    ElMessage.success("已删除");
  } catch {
    /* user cancelled */
  }
}

async function handleBatchDelete() {
  const count = selectedRows.value.length;
  if (count === 0) return;
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${count} 条倒计时吗？`, "批量删除", {
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      type: "warning",
    });
    store.removeCountdowns(selectedRows.value.map((r) => r.id));
    ElMessage.success(`已删除 ${count} 条`);
  } catch {
    /* user cancelled */
  }
}

function handleSelectionChange(rows: CountdownItem[]) {
  selectedRows.value = rows;
}

async function handleCopy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    ElMessage.success("已复制");
  } catch {
    ElMessage.error("复制失败");
  }
}
</script>

<template>
  <div class="countdown-page">
    <!-- Header -->
    <el-row justify="space-between" align="middle">
      <el-text tag="h2" size="large">倒计时管理</el-text>
      <el-space alignment="center">
        <el-text tag="span">组件尺寸</el-text>
        <el-radio-group v-model="settings.size" size="small">
          <el-radio-button value="small">小</el-radio-button>
          <el-radio-button value="default">默认</el-radio-button>
          <el-radio-button value="large">大</el-radio-button>
        </el-radio-group>
        <el-divider direction="vertical" />
        <el-switch
          v-model="settings.darkMode"
          inline-prompt
          active-text="暗黑"
          inactive-text="浅色"
        />
      </el-space>
    </el-row>

    <!-- Add Form -->
    <el-card>
      <template #header>
        <el-text tag="span">添加倒计时</el-text>
      </template>
      <el-space wrap>
        <el-input v-model="name" placeholder="请输入名称" style="width: 140px" clearable />
        <el-time-picker
          v-model="timeValue"
          format="HH:mm:ss"
          placeholder="选择时长"
          style="width: 140px"
          :default-value="new Date(2024, 0, 1, 0, 0, 0)"
        />
        <el-button type="primary" :disabled="!canAdd" @click="handleAdd"> 添加 </el-button>
      </el-space>
    </el-card>

    <!-- Table -->
    <el-card>
      <template #header>
        <el-row justify="space-between" align="middle" style="height: 24px">
          <el-text tag="span">倒计时列表</el-text>
          <el-button
            v-if="selectedRows.length > 0"
            type="danger"
            size="small"
            @click="handleBatchDelete"
          >
            删除选中 ({{ selectedRows.length }})
          </el-button>
        </el-row>
      </template>
      <el-table
        :data="store.items"
        stripe
        show-overflow-tooltip
        empty-text="暂无倒计时数据"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="40" />
        <el-table-column label="名称" min-width="120">
          <template #default="{ row }">
            <el-space>
              <el-text>{{ row.name }}</el-text>
              <el-button size="small" @click="handleCopy(row.name)">复制</el-button>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column label="剩余时间">
          <template #default="{ row }">
            <el-text :type="isExpired(row.targetTime) ? 'info' : undefined">
              {{ formatRemaining(row.targetTime) }}
            </el-text>
          </template>
        </el-table-column>
        <el-table-column label="目标时间" min-width="130">
          <template #default="{ row }">
            <el-text>{{ formatTargetTime(row.targetTime) }}</el-text>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" size="small" @click="handleDelete(row.id, row.name)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.countdown-page {
  width: 100%;
  max-width: 760px;
  min-width: 390px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 15px;
}
</style>
