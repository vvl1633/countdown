# 倒计时

一个简洁的倒计时管理工具，支持多任务倒计时、暗黑模式、桌面端打包。

## 技术栈

**Vue 3** + **TypeScript** + **Vite** + **Element Plus** + **Pinia**

## 功能

- 添加倒计时，设置名称和时长（时/分/秒）
- 实时显示剩余时间，倒计时归零提示"已结束"
- 支持批量选择和删除
- 一键复制任务名称
- 暗黑模式 / 组件尺寸切换
- 数据自动持久化到 localStorage
- 支持 Electron 打包为 Windows 桌面应用

## 环境要求

- Node.js `^20.19.0 || >=22.12.0`
- pnpm `11.x`

## 开始

```sh
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 类型检查 + 生产构建
pnpm build

# ESLint / oxlint 检查
pnpm lint

# 格式化
pnpm format
```

### Electron 桌面端

```sh
# 开发模式（Vite + Electron 同时启动）
pnpm electron:dev

# 打包为 Windows 安装包
pnpm electron:build
```

## 目录结构

```
src/
  views/CountdownView.vue   # 主页面
  stores/countdown.ts       # 倒计时数据 store (Pinia + localStorage)
  stores/settings.ts        # 设置 store (暗黑模式、组件尺寸)
  router/index.ts           # 路由配置
  App.vue                   # 根组件
electron/
  main.cjs                  # Electron 主进程
scripts/
  build-electron.mjs        # Electron 构建脚本
  build-clean.mjs           # 构建清理脚本
  patch-asar.mjs            # asar 补丁脚本
```
