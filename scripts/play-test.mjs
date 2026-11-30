// Chơi thử trọn game bằng Chrome (DevTools Protocol) qua link thực nghiệm ?code=, như một người chơi thật:
// Màn mở đầu → Chương 1 (tự chọn thứ tự B/C; đặt chân lên đảo: khắc chữ sai một lần, đóng 10 cọc, ghi chép, về)
// → Chương 2, 3 (bỏ qua Trang Tưởng niệm 1974) → Chương 4 (xem Trang Tưởng niệm 1988; Diễn đàn: chọn sai một lần)
// → Màn kết. Kiểm tra: khóa Chế độ Thư thả, log thực nghiệm đủ sự kiện GDD 8, mã mới thì bắt đầu lại từ đầu.
// Hoạt động chưa có mini-game thật dùng bản dựng tạm (nút "Làm đúng"). Cần chạy npm run dev trước. Dùng: npm run test:play
// Biến môi trường: CHROME (đường dẫn chrome.exe), BASE (mặc định http://localhost:5173),
//                  SHOTS (thư mục lưu ảnh chụp từng bước, bỏ trống thì không chụp)
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = process.env.BASE || 'http://localhost:5173'
const SHOTS = process.env.SHOTS
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'htk-play-'))
// Cổng ngẫu nhiên: Chrome của lần chạy trước còn sót (Windows) thì không bám nhầm vào nó
const PORT = 9300 + Math.floor(Math.random() * 600)
try {
  await fetch(`http://127.0.0.1:${PORT}/json`)
  console.error(`Cổng ${PORT} đang có Chrome khác chạy, thử lại.`)
  process.exit(2)
} catch {}
const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${profile}`,
  '--window-size=1366,768',
  `--remote-debugging-port=${PORT}`,
  'about:blank',
])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets
for (let i = 0; i < 40 && !targets; i++) {
  await sleep(500)
  try {
    targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
  } catch {}
}
const page = targets.find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
const jsErrors = []
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
  }
  if (m.method === 'Runtime.exceptionThrown') {
    const msg = m.params.exceptionDetails.exception?.description?.split('\n')[0]
    jsErrors.push(msg)
    console.log('  ! lỗi JS:', msg)
  }
})
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id
    pending.set(i, r)
    ws.send(JSON.stringify({ id: i, method, params }))
  })
const evalJs = async (expr) =>
  (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value
const text = () => evalJs('document.body.innerText')
const has = async (s) => !!(await text())?.includes(s)
/** Bấm nút đầu tiên có chữ khớp (chuỗi: chứa; RegExp: khớp mẫu) */
const click = (label) =>
  evalJs(`(() => {
    const m = ${label instanceof RegExp ? label.toString() : JSON.stringify(label)}
    const ok = (t) => typeof m === 'string' ? t.includes(m) : m.test(t)
    const b = [...document.querySelectorAll('button')].find(b => !b.disabled && ok(b.innerText.trim()))
    if (!b) return false
    b.click()
    return true
  })()`)
/** Đợi nút hiện ra (bảng đang chuyển cảnh) rồi bấm */
const clickWait = async (label, ms = 8000) => {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    if (await click(label)) return true
    await sleep(250)
  }
  return false
}
const waitFor = async (pred, ms, label) => {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    if (await pred()) return true
    await sleep(400)
  }
  console.log('  ✗ hết giờ chờ:', label)
  return false
}
const check = (ok, msg) => {
  console.log(ok ? '  ✓' : '  ✗', msg)
  if (!ok) process.exitCode = 1
}
let shotN = 0
const shot = async (name) => {
  if (!SHOTS) return
  fs.mkdirSync(SHOTS, { recursive: true })
  const r = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(SHOTS, `${String(++shotN).padStart(2, '0')}-${name}.png`), Buffer.from(r.result.data, 'base64'))
}
const state = (store) => evalJs(`JSON.stringify(window.__htk.${store}.getState())`).then(JSON.parse)
/** Đứng cách vật dist mét, lùi về phía giữa đảo (chắc chắn là đất liền), mặt nhìn về vật. */
const teleportNear = (x, z, dist = 3) => {
  const len = Math.hypot(x, z) || 1
  const tx = x - (x / len) * dist
  const tz = z - (z / len) * dist
  const yaw = (Math.atan2(-(x - tx), -(z - tz)) * 180) / Math.PI
  return evalJs(`window.__htkTeleport(${tx}, ${tz}, ${yaw})`)
}

await send('Runtime.enable')
await send('Page.enable')

const CODE = 'PLAYTEST1'
const stub = () => clickWait(/Làm đúng|Xem xong/, 15000)
const g = () => state('game')
const nextPage = async (label) => {
  check(await waitFor(() => has('Lật sang trang tiếp'), 10000, `xong ${label}`), `xong ${label}, trang Sổ sáng lên`)
  await shot(`xong-${label}`)
  await clickWait('Lật sang trang tiếp')
}

// ---------- Mở đầu ----------
console.log('1. Màn mở đầu qua link thực nghiệm')
await send('Page.navigate', { url: `${BASE}/?code=${CODE}` })
check(await waitFor(() => has('Soi đèn pin'), 60000, 'màn mở đầu'), 'vào thẳng hoạt động đầu tiên "Soi đèn pin"')
let s = await g()
check(s.isExperimentMode && s.sessionCode === CODE, 'bật chế độ thực nghiệm với mã ' + CODE)
await clickWait('Sổ Hải Trình')
await waitFor(() => has('Cài đặt'), 3000, 'mở Sổ')
check(!(await has('Chế độ Thư thả (')), 'Sổ ẩn nút Chế độ Thư thả khi thực nghiệm')
await shot('so-hai-trinh')
await clickWait('Đóng (Tab)')
await clickWait('Thử làm sai')
check(await waitFor(() => has('Chưa đúng'), 3000, 'báo sai'), 'làm sai thì hiện hậu quả và giải thích, không thua')
await shot('lam-sai')
for (let i = 0; i < 3; i++) await stub()
await nextPage('mo-dau')

// ---------- Chương 1 ----------
console.log('2. Chương 1: hải trình, chọn thứ tự, đặt chân lên đảo')
check(await waitFor(() => has('Hải trình'), 10000, '1A'), 'vào 1A Hải trình')
await stub()
check(await waitFor(() => has('Bạn muốn làm việc nào trước?'), 5000, 'chọn B/C'), 'xong 1A thì được tự chọn B hoặc C')
await shot('chon-thu-tu')
await clickWait('Đo rạn Trường Sa')
await stub()
check(
  await waitFor(async () => (await has('Tới trại nhận lệnh')) && !!(await evalJs('window.__htkTeleport')), 90000, 'vào đảo'),
  'chỉ còn 1B nên vào thẳng khoảnh khắc đặt chân',
)
await clickWait('Đã hiểu')
const marks = JSON.parse(await evalJs(`import('/src/models/MapHoangSa1836.marks.ts').then(m => JSON.stringify(m.MapHoangSa1836Marks))`))
const at = (name) => marks[name].position
await teleportNear(at('Mark_Trai')[0], at('Mark_Trai')[2], 6)
await sleep(800)
check(await clickWait('Gặp Chánh đội trưởng'), 'bấm biểu tượng "Gặp Chánh đội trưởng"')
check(await waitFor(() => has('Nhận cọc, bắt đầu khắc'), 30000, 'lời Chánh đội trưởng'), 'tới trại thì Chánh đội trưởng giao lệnh')
await clickWait('Nhận cọc, bắt đầu khắc')
await waitFor(() => has('Khắc lên cọc'), 5000, 'bảng khắc chữ')
await clickWait('nào đó không rõ')
await clickWait('Chánh đội trưởng Phạm Hữu Nhật')
await clickWait(/^mệnh vua$/)
await clickWait('Khắc lên cọc')
check(await waitFor(() => has('chưa ổn'), 3000, 'giải thích ô sai'), 'khắc sai ô năm thì được giải thích vì sao sai')
check(((await g()).attemptCounts['ch1.markers'] ?? 0) === 1, 'ghi 1 lần sai cho 1B')
await clickWait('Minh Mạng thứ 17')
await clickWait('Khắc lên cọc')
check(await waitFor(() => has('Dòng chữ đã khắc xong'), 3000, 'khắc xong'), 'sửa đúng thì khắc xong')
await clickWait('Mang cọc ra bờ đông')

// Máy thử không canh được nhịp: nới vùng nện như Chế độ Thư thả (đặt thẳng state, vì link thực nghiệm khóa nút này)
await evalJs('window.__htk.game.setState({ isRelaxedMode: true })')
for (let n = 1; n <= 10; n++) {
  const p = at(`Mark_Coc_${n}`)
  await teleportNear(p[0], p[2], 3)
  await sleep(300)
  if (!(await clickWait(new RegExp(`Cọc ${n}$`), 6000))) {
    check(false, `không thấy biểu tượng Cọc ${n}`)
    continue
  }
  if (!(await waitFor(async () => (await state('ch1')).hammerSlot === n, 20000, `bảng đóng cọc ${n}`))) continue
  for (let i = 0; i < 12 && (await state('ch1')).hammerSlot === n; i++) {
    await click('Nện vồ')
    if (n === 1 && i === 1) await shot('dong-coc')
    await sleep(250)
  }
}
await evalJs('window.__htk.game.setState({ isRelaxedMode: false })')
check((await state('ch1')).planted.length === 10, 'đóng đủ 10 cọc')
await teleportNear(at('Mark_Mieu')[0], at('Mark_Mieu')[2], 9)
await clickWait('Miếu Hoàng Sa')
check(await waitFor(() => has('Ghi vào Sổ Hải Trình'), 30000, 'trang ghi chép miếu'), 'tới miếu thì mở trang ghi chép')
await clickWait('Ghi vào Sổ Hải Trình')
await teleportNear(at('Mark_Bia')[0], at('Mark_Bia')[2], 3)
await clickWait('Bia đá')
check(await waitFor(() => has('Ghi vào Sổ Hải Trình'), 30000, 'trang ghi chép bia'), 'tới bia thì mở trang ghi chép')
await clickWait('Ghi vào Sổ Hải Trình')
const sp = at('Mark_Spawn')
await evalJs(`window.__htkTeleport(${sp[0]}, ${sp[2]}, 0)`)
await sleep(300)
check(await clickWait('Lên ghe bầu, trở về'), 'xong hết việc thì được lên ghe bầu')
check(await waitFor(() => has('Trở về sa bàn'), 30000, 'cảnh rời đảo'), 'cảnh rời đảo "Hai năm sau, năm 1838"')
await shot('roi-dao')
await clickWait('Trở về sa bàn')
check(await waitFor(() => has('Đại Nam Nhất Thống Toàn Đồ'), 20000, 'kết chương'), 'về sa bàn, sang hoạt động kết chương')
await stub()
s = await g()
check(s.unlockedNumbers.ten && s.unlockedNumbers.year1838, 'số 10 và 1838 sáng lên')
check(JSON.stringify(s.unlockedCards) === '[1,2,3,4]', 'mở Thẻ Di Sản 1–4')
check(s.badges.includes('nguoi-ve-hai-do'), 'nhận huy hiệu Người Vẽ Hải Đồ')
await nextPage('chuong-1')

// ---------- Chương 2, 3 ----------
console.log('3. Chương 2 và 3 (bản dựng tạm), bỏ qua Trang Tưởng niệm 1974')
for (let i = 0; i < 4; i++) await stub()
check((await g()).unlockedNumbers.station48860, 'số 48860 sáng lên')
await nextPage('chuong-2')
for (let i = 0; i < 4; i++) await stub()
check(await waitFor(() => has('Tưởng niệm Hoàng Sa 1974'), 8000, 'trang tưởng niệm'), 'tới Trang Tưởng niệm 1974')
await shot('tuong-niem')
const expBefore = (await g()).exp
await clickWait(/^Bỏ qua$/)
check((await g()).exp === expBefore, 'Trang Tưởng niệm không tính điểm')
await nextPage('chuong-3')

// ---------- Chương 4 ----------
console.log('4. Chương 4: bản tin, Trang Tưởng niệm 1988, chọn thứ tự, Diễn đàn Luật Biển')
await stub()
check(await waitFor(() => has('Tưởng niệm Gạc Ma 1988'), 8000, 'trang tưởng niệm 1988'), 'tới Trang Tưởng niệm 1988')
await clickWait('Tiếp tục hải trình')
check(await waitFor(() => has('Bạn muốn làm việc nào trước?'), 5000, 'chọn B/D'), 'được tự chọn B hoặc D')
await clickWait('Đảo xanh và số hóa 2026')
await stub()
await stub()
check(await waitFor(() => has('Diễn đàn Luật Biển'), 8000, 'diễn đàn'), 'Diễn đàn Luật Biển luôn ở cuối')
await clickWait('thẻ sai 1 vòng 1')
check(await waitFor(() => has('vì sao thẻ này chưa bác được'), 3000, 'giải thích sai'), 'chọn sai thì hiện giải thích rồi chọn lại')
await shot('dien-dan-sai')
await clickWait('Lịch sử không nói bằng lời đồn')
for (let r = 2; r <= 5; r++) {
  await clickWait('Vòng tiếp theo')
  await clickWait(`thẻ đúng vòng ${r}`)
}
await clickWait('Kết thúc phiên đối đáp')
await nextPage('chuong-4')

// ---------- Màn kết ----------
console.log('5. Màn kết')
await stub()
check(await waitFor(() => has('Thẻ Căn Cước Hải Trình'), 8000, 'thẻ căn cước'), 'hiện Thẻ Căn Cước Hải Trình')
check(!(await has('Bảng xếp hạng')), 'thực nghiệm ẩn bảng xếp hạng và chia sẻ')
await shot('the-can-cuoc')
await clickWait('Tiếp tục')
check(await waitFor(() => has('Lời cam kết của bạn'), 5000, 'lời cam kết'), 'tới lời cam kết')
await clickWait(/^Bỏ qua$/)
check(await waitFor(() => has('Hải trình đã được viết tiếp'), 8000, 'kết thúc'), 'kết thúc game')
await shot('ket-thuc')
s = await g()
check(s.unlockedCards.length === 18, `đủ 18 Thẻ Di Sản (EXP ${s.exp})`)

// ---------- Log ----------
console.log('6. Log thực nghiệm')
const rows = JSON.parse(await evalJs('JSON.stringify(window.__htk.queue.peek(100000))'))
const names = new Set(rows.map((r) => r.event_name))
for (const e of ['session_start', 'activity_start', 'activity_end', 'attempt_fail', 'card_opened', 'optional_opened', 'debate_answer', 'session_end'])
  check(names.has(e), `có sự kiện ${e}`)
check(rows.every((r) => r.session_code === CODE), `mọi dòng log mang mã ${CODE} (${rows.length} dòng)`)
const opt = rows.filter((r) => r.event_name === 'optional_opened').map((r) => r.payload.skipped)
check(opt.includes(true) && opt.includes(false), 'ghi được cả bỏ qua và xem Trang Tưởng niệm')

// ---------- Máy dùng chung ----------
console.log('7. Người tiếp theo trên cùng máy')
await send('Page.navigate', { url: `${BASE}/?code=PLAYTEST2` })
await waitFor(() => has('Soi đèn pin'), 60000, 'màn mở đầu của người mới')
s = await g()
check(s.sessionCode === 'PLAYTEST2' && s.exp === 0 && s.currentScene === 'intro', 'mã mới bắt đầu từ đầu, không dùng save của người trước')

check(jsErrors.length === 0, `không có lỗi JS (${jsErrors.length})`)
ws.close()
// Windows: chrome.kill() chỉ tắt tiến trình cha, các tiến trình con vẫn giữ cổng và hồ sơ
if (process.platform === 'win32') spawn('taskkill', ['/pid', String(chrome.pid), '/T', '/F'])
else chrome.kill()
await sleep(500)
process.exit()
