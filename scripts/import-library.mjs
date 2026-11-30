// Nhập kho model 3D phụ tải từ mạng (Kenney, Quaternius, Poly Pizza...).
//
//   1. Tải gói về, giải nén vào art/library/<ten-goi>/   (ví dụ art/library/kenney-nature/)
//   2. npm run library            nhập mọi gói (bỏ qua file đã nhập, chỉ làm file mới)
//      npm run library kenney-nature   chỉ nhập một gói
//   3. Mở http://localhost:5173/?gallery để xem, chọn model, rồi dùng trong scene:
//      <LibraryModel src="kenney-nature/tree_palm" position={[0, 0.2, 0]} />
//
// Mỗi model: FBX/OBJ được Blender đổi sang GLB, rồi nén Draco + texture WebP 512 px,
// ghi vào public/library/<goi>/<ten>.glb và danh sách public/library/manifest.json.
// Một model có nhiều định dạng thì lấy GLB > GLTF > FBX > OBJ.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const libDir = path.join(root, 'art', 'library')
const outDir = path.join(root, 'public', 'library')
const cli = path.join(root, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js')
// --force: làm lại cả model đã nhập (khi đổi thiết lập nén)
const FORCE = process.argv.includes('--force')
const PRIORITY = ['.glb', '.gltf', '.fbx', '.obj']

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER
  const base = 'C:\\Program Files\\Blender Foundation'
  if (fs.existsSync(base)) {
    const versions = fs.readdirSync(base).sort().reverse()
    for (const v of versions) {
      const exe = path.join(base, v, 'blender.exe')
      if (fs.existsSync(exe)) return exe
    }
  }
  return 'blender'
}

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .toLowerCase()

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : [p]
  })
}

/** Mỗi tên model chọn đúng một file, theo thứ tự ưu tiên định dạng. */
function pickModels(packDir) {
  const best = new Map()
  for (const file of walk(packDir)) {
    const ext = path.extname(file).toLowerCase()
    const rank = PRIORITY.indexOf(ext)
    if (rank < 0) continue
    const name = slug(path.basename(file, path.extname(file)))
    const cur = best.get(name)
    if (!cur || rank < cur.rank) best.set(name, { file, rank, ext })
  }
  return best
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' })
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || '').trim().split('\n').slice(-5).join('\n'))
}

function importPack(pack) {
  const packDir = path.join(libDir, pack)
  const models = pickModels(packDir)
  const packOut = path.join(outDir, pack)
  fs.mkdirSync(packOut, { recursive: true })
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'htk-lib-'))
  let made = 0
  let skipped = 0
  let failed = 0
  for (const [name, { file, ext }] of models) {
    const out = path.join(packOut, `${name}.glb`)
    if (!FORCE && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) {
      skipped++
      continue
    }
    try {
      let input = file
      if (ext === '.fbx' || ext === '.obj') {
        input = path.join(tmp, `${name}.glb`)
        run(findBlender(), [
          '--background',
          '--factory-startup',
          '--python',
          path.join(root, 'tools', 'blender', 'convert_to_glb.py'),
          '--',
          file,
          input,
        ])
      }
      run(process.execPath, [
        cli,
        'optimize',
        input,
        out,
        '--compress',
        'draco',
        '--texture-compress',
        'webp',
        '--texture-size',
        '512',
        '--simplify',
        'false',
        '--palette',
        'false',
      ])
      made++
    } catch (e) {
      failed++
      console.error(`  ✗ ${pack}/${name}: ${e.message}`)
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true })
  console.log(`✓ ${pack}: ${made} mới, ${skipped} đã có, ${failed} lỗi (tổng ${models.size} model)`)
  return failed === 0
}

function writeManifest() {
  const items = []
  if (fs.existsSync(outDir)) {
    for (const pack of fs.readdirSync(outDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const f of fs.readdirSync(path.join(outDir, pack.name)).filter((f) => f.endsWith('.glb'))) {
        const name = f.slice(0, -4)
        items.push({
          pack: pack.name,
          name,
          src: `${pack.name}/${name}`,
          kb: Math.round(fs.statSync(path.join(outDir, pack.name, f)).size / 1024),
        })
      }
    }
  }
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(items, null, 1))
  console.log(`Danh sách: public/library/manifest.json (${items.length} model)`)
}

if (!fs.existsSync(libDir)) fs.mkdirSync(libDir, { recursive: true })
const args = process.argv.slice(2).filter((a) => a !== '--force')
const packs = args.length
  ? args
  : fs
      .readdirSync(libDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
if (!packs.length) console.log('Chưa có gói nào trong art/library. Giải nén gói tải về vào art/library/<ten-goi>/')
let ok = true
for (const p of packs) ok = importPack(p) && ok
writeManifest()
process.exit(ok ? 0 : 1)
