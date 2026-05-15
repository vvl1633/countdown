import { packager } from '@electron/packager'
import { build } from 'vite'
import { rm, cp } from 'node:fs/promises'

async function main() {
  // 1. Build Vite
  console.log('Building Vite...')
  await build()

  // 2. Clean
  await rm('release-app', { recursive: true, force: true })

  // 3. Package with @electron/packager
  console.log('Packaging Electron app...')
  const appPaths = await packager({
    dir: '.',
    out: 'release-app',
    name: '倒计时',
    overwrite: true,
    ignore: [
      'node_modules',
      'src',
      'public',
      'scripts',
      '.vscode',
      '.git',
      'pnpm-lock.yaml',
      'tsconfig.*',
      'eslint.config.*',
      'vite.config.*',
      'env.d.ts',
      'README.md',
    ],
    win32metadata: {
      CompanyName: '',
      ProductName: '倒计时',
    },
  })

  console.log('Done:', appPaths)
}

main().catch(console.error)
