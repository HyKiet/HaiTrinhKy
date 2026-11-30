// Chép bộ giải nén Draco từ three vào public/draco, để game tải model được
// cả khi phòng máy không vào được CDN của Google. Chạy tự động sau npm install.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const from = path.join(root, 'node_modules', 'three', 'examples', 'jsm', 'libs', 'draco', 'gltf')
const to = path.join(root, 'public', 'draco')

fs.mkdirSync(to, { recursive: true })
for (const file of fs.readdirSync(from)) fs.copyFileSync(path.join(from, file), path.join(to, file))
console.log(`Đã chép Draco decoder vào ${path.relative(root, to)}`)
