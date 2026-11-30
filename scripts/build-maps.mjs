// Dựng lại map từ code Blender rồi đưa vào game, một lệnh:
//   npm run maps           mọi file tools/blender/maps/build_map_*.py
//   npm run maps ch1       chỉ build_map_ch1.py
// Các bước: Blender chạy script -> art/blender/MapXxx.blend -> xuất art/models/MapXxx.glb -> npm run models.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const mapsDir = path.join(root, 'tools', 'blender', 'maps')

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER
  const base = 'C:\\Program Files\\Blender Foundation'
  if (fs.existsSync(base)) {
    for (const v of fs.readdirSync(base).sort().reverse()) {
      const exe = path.join(base, v, 'blender.exe')
      if (fs.existsSync(exe)) return exe
    }
  }
  return 'blender'
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', cwd: root })
  const out = `${r.stdout}\n${r.stderr}`
  if (r.status !== 0 || /Traceback|Error:/.test(out)) {
    console.error(out.trim().split('\n').slice(-15).join('\n'))
    process.exit(1)
  }
  return out
}

const want = process.argv.slice(2)
const scripts = fs
  .readdirSync(mapsDir)
  .filter((f) => /^build_map_.+\.py$/.test(f))
  .filter((f) => !want.length || want.includes(f.slice('build_map_'.length, -3)))
const blender = findBlender()

for (const script of scripts) {
  const out = run(blender, ['--background', '--factory-startup', '--python', path.join(mapsDir, script)])
  const blend = out.match(/saved (.+\.blend)/)?.[1]?.trim()
  if (!blend) {
    console.error(`✗ ${script}: không thấy file .blend được lưu`)
    process.exit(1)
  }
  const exported = run(blender, [
    blend,
    '--background',
    '--factory-startup',
    '--python',
    path.join(root, 'tools', 'blender', 'hai_trinh_ky_export.py'),
    '--',
    '--out',
    path.join(root, 'art', 'models'),
  ])
  const names = [...exported.matchAll(/exported .*[\\/](\w+)\.glb/g)].map((m) => m[1])
  console.log(`✓ ${script} → ${names.join(', ')}`)
  run(process.execPath, [path.join(root, 'scripts', 'import-models.mjs'), ...names])
}
