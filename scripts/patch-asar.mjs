import asar from '@electron/asar'
import { cp, rm, writeFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

const root = fileURLToPath(new URL('..', import.meta.url))
const packageJson = JSON.parse(await (await import('node:fs/promises')).readFile(join(root, 'package.json'), 'utf-8'))
const outputDir = packageJson.build?.directories?.output || 'out'
const asarPath = join(root, outputDir, 'win-unpacked', 'resources', 'app.asar')

if (!existsSync(asarPath)) {
  console.error('app.asar not found at', asarPath)
  process.exit(1)
}

// Create temp dir with only needed files
const appDir = join(root, '.app-temp')
await rm(appDir, { recursive: true, force: true })
await cp(join(root, 'dist'), join(appDir, 'dist'), { recursive: true })
await cp(join(root, 'electron'), join(appDir, 'electron'), { recursive: true })
await writeFile(
  join(appDir, 'package.json'),
  JSON.stringify({ name: 'countdown', main: 'electron/main.cjs' }),
)

// Pack clean asar (overwrites the bloated one)
console.log('Packing clean asar...')
await asar.createPackage(appDir, asarPath)

// Clean
await rm(appDir, { recursive: true, force: true })
await rm(join(root, 'app.asar'), { force: true })

console.log('Clean asar packed. App is ready!')
