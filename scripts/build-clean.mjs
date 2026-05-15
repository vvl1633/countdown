import asar from '@electron/asar'
import { cp, rm, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

async function main() {
  const appDir = join(root, '.app-temp')
  await rm(appDir, { recursive: true, force: true })

  // Copy only needed files
  await cp(join(root, 'dist'), join(appDir, 'dist'), { recursive: true })
  await cp(join(root, 'electron'), join(appDir, 'electron'), { recursive: true })
  await writeFile(
    join(appDir, 'package.json'),
    JSON.stringify({ name: 'countdown', main: 'electron/main.cjs' }),
  )

  // Pack clean asar
  console.log('Packing clean asar...')
  await asar.createPackage(appDir, join(root, 'app.asar'))

  // Clean temp
  await rm(appDir, { recursive: true, force: true })
  console.log('Done! app.asar created at project root.')
  console.log('Copy this file to out/win-unpacked/resources/app.asar to replace the bloated one.')
}

main().catch(console.error)
