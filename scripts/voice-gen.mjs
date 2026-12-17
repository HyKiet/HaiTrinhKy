// Tạo trước giọng nói AI cho NPC bằng ElevenLabs (docs/VOICE-PIPELINE.md). Chạy trên máy nhóm, KHÔNG chạy lúc chơi.
//
//   node scripts/voice-gen.mjs --dry-run        chỉ đếm câu, ký tự, ước tính credit; không gọi API
//   node scripts/voice-gen.mjs                  tạo file còn thiếu
//   node scripts/voice-gen.mjs --only=caiThuyen chỉ một người nói
//   node scripts/voice-gen.mjs "--match=chữ A|chữ B"  chỉ câu chứa một trong các đoạn chữ (nghe thử)
//   node scripts/voice-gen.mjs --force          tạo lại cả file đã có (đổi model, đổi giọng)
//   node scripts/voice-gen.mjs --no-tags        không chèn thẻ cảm xúc [worried]… vào chữ gửi đi
//
// Khóa API đọc từ biến môi trường ELEVENLABS_API_KEY hoặc file .env ở gốc repo (đã nằm trong .gitignore).
// KHÔNG đặt tên VITE_… : biến có tiền tố VITE_ sẽ lọt vào bản build gửi cho người chơi.
// Kết quả: public/audio/voice/<mã>.mp3 và public/audio/voice/manifest.json (game chỉ phát câu có trong manifest).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public', 'audio', 'voice')
const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const only = args.find((a) => a.startsWith('--only='))?.slice(7)
// --match=chữA|chữB: chỉ tạo câu chứa một trong các đoạn chữ (nghe thử vài câu trước khi tạo trọn bộ)
const match = args.find((a) => a.startsWith('--match='))?.slice(8).split('|').filter(Boolean)
const dryRun = flag('dry-run')
const force = flag('force')
const useTags = !flag('no-tags')

try {
  process.loadEnvFile(path.join(root, '.env'))
} catch {
  // không có .env: dùng biến môi trường sẵn có
}

// Nạp dữ liệu TypeScript trong src/ qua Vite (không cần bước build riêng)
const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
let mods
try {
  mods = {
    lines: await vite.ssrLoadModule('/src/content/voiceLines.ts'),
    voices: await vite.ssrLoadModule('/src/content/voices.ts'),
    key: await vite.ssrLoadModule('/src/systems/voiceKey.ts'),
  }
} finally {
  await vite.close()
}
const { voiceLines } = mods.lines
const { VOICES, VOICE_MODEL, EXPRESSION_TAGS } = mods.voices
const { voiceKey } = mods.key

const all = voiceLines()
const wanted = all.filter(
  (l) => VOICES[l.speaker]?.voiced && (!only || l.speaker === only) && (!match || match.some((m) => l.text.includes(m))),
)
const ready = wanted.filter((l) => VOICES[l.speaker].voiceId.trim())
const missingVoice = [...new Set(wanted.filter((l) => !VOICES[l.speaker].voiceId.trim()).map((l) => l.speaker))]

const fileOf = (l) => `${voiceKey(l)}.mp3`
const exists = (l) => fs.existsSync(path.join(outDir, fileOf(l)))
const todo = ready.filter((l) => force || !exists(l))

/** Chữ gửi cho ElevenLabs: thêm thẻ cảm xúc theo biểu cảm (chỉ eleven_v3 hiểu thẻ) */
const spoken = (l) => {
  const tag = useTags && VOICE_MODEL.modelId === 'eleven_v3' ? EXPRESSION_TAGS[l.expr ?? 'calm'] : ''
  return tag ? `${tag} ${l.text}` : l.text
}

const chars = todo.reduce((n, l) => n + spoken(l).length, 0)
// Bảng giá ElevenLabs (12/2026, kiểm tra lại trên trang giá): v3 / multilingual 1 credit mỗi ký tự, flash / turbo 0,5
const perChar = /flash|turbo/.test(VOICE_MODEL.modelId) ? 0.5 : 1
console.log(`Model ${VOICE_MODEL.modelId}, ngôn ngữ ${VOICE_MODEL.languageCode}`)
console.log(`Lượt thoại: ${all.length} tổng, ${wanted.length} cần lồng tiếng, ${ready.length} đã có giọng, ${todo.length} cần tạo`)
console.log(`Ký tự gửi đi: ${chars} (≈ ${Math.ceil(chars * perChar)} credit)`)
const allChars = wanted.reduce((n, l) => n + spoken(l).length, 0)
console.log(`Trọn bộ ${wanted.length} câu cần lồng tiếng: ${allChars} ký tự (≈ ${Math.ceil(allChars * perChar)} credit cho một lần tạo)`)
if (missingVoice.length) console.log(`Chưa có voiceId (bỏ qua): ${missingVoice.join(', ')} — điền ở src/content/voices.ts`)

if (dryRun) {
  for (const l of todo) console.log(`  ${fileOf(l)}  ${l.speaker}/${l.expr ?? 'calm'}  ${spoken(l)}`)
  process.exit(0)
}

const apiKey = process.env.ELEVENLABS_API_KEY?.trim()
if (todo.length && !apiKey) {
  console.error('Thiếu ELEVENLABS_API_KEY: tạo file .env ở gốc repo với dòng ELEVENLABS_API_KEY=... (xem docs/VOICE-PIPELINE.md)')
  process.exit(1)
}

fs.mkdirSync(outDir, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function tts(l) {
  const v = VOICES[l.speaker]
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(v.voiceId.trim())}?output_format=${VOICE_MODEL.outputFormat}`
  const body = {
    text: spoken(l),
    model_id: VOICE_MODEL.modelId,
    language_code: VOICE_MODEL.languageCode,
    voice_settings: { stability: v.stability, similarity_boost: v.similarity, style: v.style, use_speaker_boost: true },
  }
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify(body),
    })
    if (r.ok) return Buffer.from(await r.arrayBuffer())
    const msg = (await r.text()).slice(0, 300)
    // 429: quá nhiều yêu cầu cùng lúc; 5xx: máy chủ bận. Thử lại tối đa 4 lần, chờ lâu dần.
    if ((r.status === 429 || r.status >= 500) && attempt < 4) {
      await sleep(1500 * attempt)
      continue
    }
    throw new Error(`HTTP ${r.status}: ${msg}`)
  }
}

let done = 0
let failed = 0
// 2 yêu cầu song song: vừa với giới hạn đồng thời của gói thấp nhất
const queue = [...todo]
await Promise.all(
  Array.from({ length: Math.min(2, queue.length) }, async () => {
    for (let l = queue.shift(); l; l = queue.shift()) {
      try {
        fs.writeFileSync(path.join(outDir, fileOf(l)), await tts(l))
        done++
        console.log(`✓ ${fileOf(l)}  ${l.speaker}  ${l.text.slice(0, 60)}`)
      } catch (e) {
        failed++
        console.error(`✗ ${l.speaker}  ${l.text.slice(0, 60)}\n    ${e.message}`)
      }
    }
  }),
)

// Manifest: mọi câu hiện có trong game ĐÃ có file trên đĩa (kể cả tạo từ lần trước)
const lines = {}
for (const l of all) if (VOICES[l.speaker]?.voiced && exists(l)) lines[voiceKey(l)] = fileOf(l)
fs.writeFileSync(path.join(outDir, 'manifest.json'), `${JSON.stringify({ version: 1, lines }, null, 2)}\n`)

// File mồ côi: câu đã bị sửa chữ / đổi người nói. Chỉ báo, không xóa (xóa tay khi chắc chắn)
const keep = new Set(Object.values(lines))
const orphans = fs.readdirSync(outDir).filter((f) => f.endsWith('.mp3') && !keep.has(f))
console.log(`\nĐã tạo ${done}, lỗi ${failed}. Manifest có ${Object.keys(lines).length} câu.`)
if (orphans.length) console.log(`File không còn dùng (${orphans.length}), có thể xóa: ${orphans.join(', ')}`)
process.exit(failed ? 1 : 0)
