// Đưa model từ Blender vào game.
//   npm run models          xử lý mọi file trong art/models
//   npm run models DaoMau   chỉ xử lý art/models/DaoMau.glb
//   npm run models:watch    tự chạy lại mỗi khi artist xuất file mới từ Blender
//
// Với mỗi art/models/<Ten>.glb:
//   1. gltfjsx --transform: nén Draco, gộp mesh, đổi texture sang WebP (tối đa 1024 px)
//   2. file đã nén  -> public/models/<Ten>.glb
//   3. component    -> src/models/<Ten>.tsx  (dùng: <Ten /> trong scene)
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'art', 'models')
const publicDir = path.join(root, 'public', 'models')
const componentDir = path.join(root, 'src', 'models')
const gltfjsxCli = path.join(root, 'node_modules', 'gltfjsx', 'cli.js')
const SAFE_NAME = /^[A-Za-z][A-Za-z0-9_]*$/

// Đọc các empty trong file gốc (hệ trục game, Y hướng lên):
//   Mark_*  -> <Ten>.marks.ts : điểm mốc gameplay (vị trí, hướng xoay, custom property)
//   Spawn_* -> <Ten>.spawns.ts: chỗ đặt cây, đá, đồ vật (src, vị trí, xoay, tỉ lệ, h, r)
async function writeMarks(input, name) {
  const { NodeIO } = await import('@gltf-transform/core')
  const doc = await new NodeIO().read(input)
  const r3 = (v) => Math.round(v * 1000) / 1000
  const marks = {}
  const spawns = []
  for (const node of doc.getRoot().listNodes()) {
    const n = node.getName()
    if (!n.startsWith('Mark_') && !n.startsWith('Spawn_')) continue
    const position = node.getWorldTranslation().map(r3)
    const [, qy, , qw] = node.getWorldRotation()
    const rotationY = r3(2 * Math.atan2(qy, qw)) // empty chỉ xoay quanh trục đứng
    const extras = node.getExtras()
    if (n.startsWith('Mark_')) marks[n] = { position, rotationY, ...extras }
    else spawns.push({ ...extras, p: position, ry: rotationY, s: r3(node.getWorldScale()[0]) })
  }
  const header = `// Tự sinh bởi scripts/import-models.mjs từ art/models/${name}.glb. Đừng sửa tay: dời empty trong Blender rồi chạy npm run maps.\n\n`
  fs.mkdirSync(componentDir, { recursive: true })
  fs.writeFileSync(
    path.join(componentDir, `${name}.marks.ts`),
    `${header}export const ${name}Marks = ${JSON.stringify(marks, null, 2)} as const\n`,
  )
  if (spawns.length) {
    const lines = spawns.map((s) => '  ' + JSON.stringify(s)).join(',\n')
    fs.writeFileSync(
      path.join(componentDir, `${name}.spawns.ts`),
      `${header}import type { Spawn } from '../engine3d/spawn'\n\nexport const ${name}Spawns: Spawn[] = [\n${lines},\n]\n`,
    )
  }
}

async function convert(name) {
  const input = path.join(srcDir, `${name}.glb`)
  if (!SAFE_NAME.test(name)) {
    console.error(`✗ ${name}.glb: tên file chỉ dùng chữ không dấu, số và _ (ví dụ LaBanKy.glb)`)
    return false
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'htk-model-'))
  // Map (tên bắt đầu bằng Map): giữ từng mesh và tên vật liệu, để game gọi được từng đảo theo tên
  // và đổi màu theo bảng màu. Điểm mốc Mark_* được tách riêng ra <Ten>.marks.ts (bước nén xóa empty).
  const isMap = name.startsWith('Map')
  const mapFlags = isMap ? ['--keepmeshes', '--keepmaterials'] : []
  if (isMap) await writeMarks(input, name)
  const result = spawnSync(
    process.execPath,
    [
      gltfjsxCli,
      input,
      '--transform',
      '--types',
      '--shadows',
      '--keepnames',
      '--meta',
      ...mapFlags,
      '--output',
      path.join(tmp, `${name}.tsx`),
    ],
    { encoding: 'utf8' },
  )
  const glb = path.join(tmp, `${name}-transformed.glb`)
  if (result.status !== 0 || !fs.existsSync(glb)) {
    console.error(`✗ ${name}: gltfjsx lỗi\n${result.stderr || result.stdout}`)
    return false
  }
  fs.mkdirSync(publicDir, { recursive: true })
  fs.mkdirSync(componentDir, { recursive: true })
  fs.copyFileSync(glb, path.join(publicDir, `${name}.glb`))
  const tsx = fixComponent(fs.readFileSync(path.join(tmp, `${name}.tsx`), 'utf8'), name)
  fs.writeFileSync(path.join(componentDir, `${name}.tsx`), tsx)
  fs.rmSync(tmp, { recursive: true, force: true })
  const before = fs.statSync(input).size
  const after = fs.statSync(path.join(publicDir, `${name}.glb`)).size
  console.log(`✓ ${name}: ${kb(before)} → ${kb(after)}  (src/models/${name}.tsx)`)
  return true
}

// Sửa code gltfjsx sinh ra cho hợp React 19 + TypeScript strict của dự án.
function fixComponent(code, name) {
  const url = `/models/${name}.glb`
  let out = code
    .replace(
      /^\/\*[\s\S]*?\*\/\s*/,
      `// Tự sinh bởi scripts/import-models.mjs từ art/models/${name}.glb. Đừng sửa tay: chạy lại npm run models.\n\n`,
    )
    .replace(/^import React.*\n/m, '')
    .replace(/^import \{ GLTF \} from 'three-stdlib'/m, "import type { GLTF } from 'three-stdlib'")
    .replace(/^import \{ useGLTF/m, "import type { ComponentProps } from 'react'\nimport { useGLTF")
    .replace(/JSX\.IntrinsicElements\['group'\]/g, "ComponentProps<'group'>")
    .replace(/useGLTF\((?:preload\()?'[^']*'\)/g, (m) => m.replace(/'[^']*'/, `'${url}'`))
    .replace(/useGLTF\.preload\('[^']*'\)/, `useGLTF.preload('${url}')`)
    .replace(/export function Model\(/, `export function ${name}(`)
    .replace(/\) as GLTFResult/g, ') as unknown as GLTFResult')
  if (out.includes('GLTFAction') && !/type GLTFAction/.test(out)) {
    out = out.replace(/GLTFAction\[\]/g, 'THREE.AnimationClip[]')
  }
  if (!/THREE\./.test(out.replace(/import \* as THREE from 'three'\n/, ''))) {
    out = out.replace(/import \* as THREE from 'three'\n/, '')
  }
  return out
}

const kb = (b) => `${(b / 1024).toFixed(1)} KB`

function listModels() {
  if (!fs.existsSync(srcDir)) return []
  return fs
    .readdirSync(srcDir)
    .filter((f) => f.toLowerCase().endsWith('.glb'))
    .map((f) => f.slice(0, -4))
}

const args = process.argv.slice(2)
if (args.includes('--watch')) {
  console.log(`Đang theo dõi ${path.relative(root, srcDir)}. Xuất từ Blender là game tự cập nhật. Ctrl+C để dừng.`)
  for (const name of listModels()) await convert(name)
  const timers = new Map()
  fs.watch(srcDir, (_event, file) => {
    if (!file || !file.toLowerCase().endsWith('.glb')) return
    const name = file.slice(0, -4)
    clearTimeout(timers.get(name))
    // Blender ghi file theo nhiều đợt: chờ 500 ms cho ghi xong rồi mới xử lý.
    timers.set(
      name,
      setTimeout(() => fs.existsSync(path.join(srcDir, file)) && convert(name), 500),
    )
  })
} else {
  const names = args.length ? args : listModels()
  if (!names.length) console.log('Chưa có file .glb nào trong art/models.')
  let ok = true
  for (const name of names) ok = (await convert(name)) && ok
  process.exit(ok ? 0 : 1)
}
