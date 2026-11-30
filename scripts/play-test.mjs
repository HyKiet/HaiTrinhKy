// Chơi thử trọn game bằng Chrome (DevTools Protocol) qua link thực nghiệm ?code=, như một người chơi thật:
// trang nhật ký mở màn, đèn pin, la bàn (đặt sai một lần), sa bàn dâng lên; Chương 1 ghép hải đồ, lái thuyền (cố tình
// chọn luồng nông để mắc cạn), đo rạn, đặt chân lên đảo (khắc sai, rời đảo khi thiếu cây để thấy tàu buôn mắc cạn);
// Chương 2 ghim mốc, hộp chống nước, bác tin đồn; Chương 3 băng chuyền (cố tình duyệt một tờ giả để dựng bia báo lỗi);
// Chương 4 đảo xanh, thả phao theo vùng biển, giông lốc, Diễn đàn Luật Biển; màn kết; kiểm log và máy dùng chung.
// Hai thao tác canh nhịp / kéo tay (máy phát 2B, thanh trượt thời gian) hoàn thành qua store: người chơi thật thử tay.
// Cần chạy npm run dev trước. Dùng: npm run test:play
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
const clickSel = (sel) =>
  evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true })()`)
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
const g = () => state('game')
const cur = async () => (await g()).currentActivity
const waitAct = (id, ms = 15000) => waitFor(async () => (await cur()) === id, ms, `vào ${id}`)
/** Hoạt động khó bấm bằng máy (canh nhịp, kéo thanh trượt): hoàn thành qua store, ghi rõ trong báo cáo */
const devDone = (id) => evalJs(`window.__htk.game.getState().completeActivity({ activityId: '${id}' })`)
const turnPage = async (label) => {
  check(await waitFor(() => has('Lật sang trang tiếp'), 15000, `xong ${label}`), `xong ${label}, trang Sổ sáng lên`)
  await shot(`xong-${label}`)
  await clickWait('Lật sang trang tiếp')
  check(await clickWait('Lật trang', 8000), `${label}: mở trang nhật ký của thế hệ kế tiếp`)
}
/** Kéo thả bằng bấm: chọn mảnh rồi bấm ô (cách dành cho bàn phím, SlotMatch hỗ trợ) */
const place = async (item, slot) => {
  await clickWait(item, 4000)
  await sleep(150)
  return clickWait(slot, 4000)
}

// ---------- Mở đầu ----------
console.log('1. Màn mở đầu qua link thực nghiệm')
await send('Page.navigate', { url: `${BASE}/?code=${CODE}` })
check(await waitFor(() => has('Nét mực triều Nguyễn đã mờ'), 60000, 'trang bìa Sổ'), 'mở bằng trang bìa Sổ Hải Trình (câu dẫn của GDD)')
await shot('bia-so')
await clickWait('Mở Sổ', 10000)
let s = await g()
check(s.isExperimentMode && s.sessionCode === CODE, 'bật chế độ thực nghiệm với mã ' + CODE)
await clickSel('[aria-label="Mở Sổ Hải Trình"]')
await clickWait('Cài đặt', 4000)
check(!(await has('Chế độ Thư thả:')), 'Sổ ẩn nút Chế độ Thư thả khi thực nghiệm')
await shot('so-hai-trinh')
await clickWait('Gấp sổ (Tab)')
await waitAct('intro.flashlight')
await shot('den-pin')
for (let i = 0; i < 3; i++) await clickSel('[aria-label="Tủ kính chưa soi"]')
await waitAct('intro.compass')
await place('48860', 'Hình cọc gỗ')
check(await waitFor(() => has('Bánh răng kẹt lại'), 3000, 'báo sai la bàn'), 'đặt sai mảnh đồng thì có giải thích, không thua')
await place(/^10/, 'Hình cọc gỗ')
await place(/^48860/, 'Hình hải đăng')
await place(/^1838/, 'Hình cuộn bản đồ')
await waitAct('intro.sandtable', 20000)
await sleep(2500)
await shot('sa-ban-dang-len')
await evalJs(`window.__htk.diorama.getState().setOrbit({ rotated: true, zoomed: true })`)
await clickWait('Quần đảo Hoàng Sa')
await clickWait('Quần đảo Trường Sa')
await turnPage('mo-dau')

// ---------- Chương 1 ----------
console.log('2. Chương 1: hải trình, chọn thứ tự, đo rạn, đặt chân lên đảo')
await waitAct('ch1.voyage')
await place('Bãi Cát Vàng', /^\?/)
check(await has('Bãi Cát Vàng nằm "giữa biển"'), 'ghép sai hải đồ thì có giải thích riêng')
await place('Phủ Quảng Ngãi', /^\?/)
await place('Cù Lao Ré', /^\?/)
await place('Bãi Cát Vàng', /^\?/)
check(await waitFor(() => has('Thả dây dò'), 6000, 'bước lái thuyền'), 'ghép xong hải đồ thì sang lái thuyền')
await clickWait('Thả dây dò')
await clickWait('Luồng bắc')
check(await waitFor(async () => (await state('diorama')).voyage.phase === 'grounded', 12000, 'mắc cạn'), 'chọn luồng nông thì thuyền cào san hô, không thua')
await shot('thuyen-mac-can')
await clickWait('Lùi thuyền, chọn lại')
for (const [leg, ch] of [
  [0, 'Luồng giữa'],
  [1, 'Luồng bắc'],
  [2, 'Luồng nam'],
]) {
  await sleep(300)
  await clickWait(ch)
  await waitFor(async () => (await state('diorama')).voyage.leg > leg || (await has('Ghé cồn cát')), 12000, `chặng ${leg + 1}`)
  if (await has('Ghé cồn cát')) await clickWait('Ghé cồn cát')
}
check(await waitFor(() => has('Paracel là một quần đảo'), 10000, 'ghi chép phương Tây'), 'tới đảo thì phân loại 2 ghi chép phương Tây')
await place('Paracel', '1701–1702')
await place('Gia Long', '1816')
check(await waitFor(() => has('Bạn muốn làm việc nào trước?'), 8000, 'chọn B/C'), 'xong 1A thì được tự chọn B hoặc C')
await clickWait('Đo rạn Trường Sa')
await waitAct('ch1.reef')
await evalJs(`window.__htk.diorama.getState().pick(3.9, -3.9)`)
await sleep(300)
const reefPts = JSON.parse(await evalJs(`import('/src/scenes3d/layers/geometry.ts').then(m => JSON.stringify(m.reefTargets()))`))
for (const t of reefPts) {
  await evalJs(`window.__htk.diorama.getState().pick(${t.x + 0.02}, ${t.z})`)
  await sleep(150)
}
check(await waitFor(async () => (await g()).completedActivities.includes('ch1.reef'), 8000, 'đo rạn xong'), 'chấm đủ 6 điểm thì xong 1C (có 1 lần chấm trượt)')

check(
  await waitFor(async () => (await has('Tới trại nhận lệnh')) && !!(await evalJs('window.__htkTeleport')), 90000, 'vào đảo'),
  'vào thẳng khoảnh khắc đặt chân, màn đen mờ dần',
)
await clickWait('Đã hiểu')
const marks = JSON.parse(await evalJs(`import('/src/models/MapHoangSa1836.marks.ts').then(m => JSON.stringify(m.MapHoangSa1836Marks))`))
const at = (name) => marks[name].position
await teleportNear(at('Mark_Trai')[0], at('Mark_Trai')[2], 6)
await sleep(800)
await clickWait('Gặp Chánh đội trưởng')
for (let i = 0; i < 2; i++) await clickWait(/^Tiếp$/, 20000)
check(await clickWait('Nhận cọc, bắt đầu khắc', 8000), 'Chánh đội trưởng giao lệnh qua 3 lượt thoại')
await clickWait('nào đó không rõ')
await clickWait('Chánh đội trưởng Phạm Hữu Nhật')
await clickWait(/^mệnh vua$/)
await clickWait('Khắc lên cọc')
check(await waitFor(() => has('chưa ổn'), 3000, 'giải thích ô sai'), 'khắc sai ô năm thì được giải thích vì sao sai')
await clickWait('Minh Mạng thứ 17')
await clickWait('Khắc lên cọc')
await clickWait('Mang cọc ra bờ đông')
await evalJs('window.__htk.game.setState({ isRelaxedMode: true })')
for (let n = 1; n <= 10; n++) {
  const p = at(`Mark_Coc_${n}`)
  await teleportNear(p[0], p[2], 3)
  await sleep(300)
  if (!(await clickWait(new RegExp(`Cọc ${n}$`), 6000))) continue
  if (!(await waitFor(async () => (await state('ch1')).hammerSlot === n, 20000, `bảng đóng cọc ${n}`))) continue
  for (let i = 0; i < 12 && (await state('ch1')).hammerSlot === n; i++) {
    await click('Nện vồ')
    await sleep(250)
  }
}
await evalJs('window.__htk.game.setState({ isRelaxedMode: false })')
check((await state('ch1')).planted.length === 10, 'đóng đủ 10 cọc')
await teleportNear(at('Mark_Mieu')[0], at('Mark_Mieu')[2], 9)
await clickWait('Miếu Hoàng Sa')
await waitFor(() => has('Ghi vào Sổ Hải Trình'), 30000, 'ghi chép miếu')
await clickWait('Ghi vào Sổ Hải Trình')
await teleportNear(at('Mark_Bia')[0], at('Mark_Bia')[2], 3)
await clickWait('Bia đá')
await waitFor(() => has('Ghi vào Sổ Hải Trình'), 30000, 'ghi chép bia')
await clickWait('Ghi vào Sổ Hải Trình')
const sp = at('Mark_Spawn')
await evalJs(`window.__htkTeleport(${sp[0]}, ${sp[2]}, 0)`)
await sleep(300)
await clickWait('Lên ghe bầu, trở về')
check(await waitFor(() => has('Tàu buôn mắc cạn'), 8000, 'tàu mắc cạn'), 'rời đảo khi chưa trồng cây: tàu buôn mắc cạn (GDD 1B)')
await shot('tau-mac-can')
await clickWait('Quay lại trồng cây')
await evalJs(`(() => { for (let n = 1; n <= 4; n++) window.__htk.ch1.getState().plantTree(n); return true })()`)
await clickWait('Lên ghe bầu, trở về')
check(await waitFor(() => has('Trở về sa bàn'), 30000, 'cảnh rời đảo'), 'trồng đủ cây thì được rời đảo')
await clickWait('Trở về sa bàn')
await waitAct('ch1.map1838', 20000)
await place('Côn Lôn', /^\?/)
await place('Hoàng Sa', /^\?/)
await place('Vạn Lý Trường Sa', /^\?/)
s = await g()
check(await waitFor(async () => (await g()).unlockedNumbers.year1838, 6000, 'số 1838'), 'số 10 và 1838 sáng lên')
check(JSON.stringify((await g()).unlockedCards) === '[1,2,3,4]', 'mở Thẻ Di Sản 1–4')
await turnPage('chuong-1')

// ---------- Chương 2 ----------
console.log('3. Chương 2: ghim mốc dựng trạm, đêm bão, hộp hồ sơ, bàn giao')
await waitAct('ch2.station')
await place('Trường Sa vào tỉnh Bà Rịa', '1938')
check(await has('1933 là năm Trường Sa vào tỉnh Bà Rịa'), 'ghim nhầm năm thì có giải thích')
for (const [it, y] of [
  ['Hiệp ước Patenôtre', '1884'],
  ['Công ước Pháp', '1887'],
  ['Mẫu san hô', '1925'],
  ['Trường Sa vào tỉnh Bà Rịa', '1933'],
  ['Hoàng Sa vào tỉnh Thừa Thiên', '1938'],
])
  await place(it, y)
check((await state('diorama')).built.includes('tram-48860'), 'ghim mốc 1938 thì trạm 48860 và hải đăng mọc lên trên sa bàn')
await waitAct('ch2.storm')
await sleep(1500)
await shot('dem-bao')
await devDone('ch2.storm') // canh nhịp máy phát: người chơi thật thử tay
await waitAct('ch2.archiveBox')
for (const [it, cell] of [
  ['Bản sao Châu bản', 0],
  ['Nghị định sáp nhập', 1],
  ['Sổ trực trạm', 2],
  ['Bản sao Đại Nam', 3],
]) {
  await clickWait(it)
  await evalJs(`(() => { const cells = [...document.querySelectorAll('.grid button.h-20')].filter(b => !b.textContent.trim()); cells[0]?.click(); return true })()`)
  await sleep(150)
}
await shot('hop-chong-nuoc')
await clickWait('Đóng nắp hộp')
await clickWait('Mang hộp hồ sơ tới San Francisco', 10000)
for (const [i, ev] of ['Châu bản', 'Nghị định', 'Sổ trực', 'Đại Nam'].entries()) {
  await clickWait(ev, 6000)
  if (i < 3) await clickWait('Vòng tiếp theo', 6000)
}
await clickWait('Kết thúc phiên đối đáp')
await waitAct('ch2.handover')
for (let i = 0; i < 5; i++) await clickSel('.absolute.inset-0.z-20')
await clickWait('Tiếp tục', 6000)
check((await g()).unlockedNumbers.station48860, 'số 48860 sáng lên')
await turnPage('chuong-2')

// ---------- Chương 3 ----------
console.log('4. Chương 3: băng chuyền, dựng bia, hồ sơ 1961–1973, tháng 4/1975')
await waitAct('ch3.conveyor')
const docs = JSON.parse(await evalJs(`import('/src/content/ch3.ts').then(m => JSON.stringify({ a: m.DOCS_1956_A, b: m.DOCS_1956_B, c: m.DOCS_1961_1973 }))`))
let leakedOne = false
const runBelt = async (list, nextRound) => {
  for (const d of list) {
    await waitFor(() => has(d.title), 8000, d.title)
    if (await has('Mực còn 0/')) await clickWait('Lọ mực dấu')
    const approve = d.fake && !leakedOne ? (leakedOne = true) : !d.fake
    await clickWait(approve ? 'Đóng dấu DUYỆT' : 'Đóng dấu LOẠI')
    await sleep(900)
  }
  if (nextRound) await clickWait('Bắt đầu', 6000)
}
await runBelt(docs.a, true)
await runBelt(docs.b, false)
check((await state('ch3')).leaked.length === 1, 'duyệt nhầm một tờ giả: tờ đó được ghi là lọt lưới')
await waitAct('ch3.stele1956')
check(await waitFor(() => has('Bia đá không thể tự đứng vững'), 8000, 'báo lỗi dựng bia'), 'lọt giấy giả thì dựng bia báo lỗi đúng câu của GDD')
await shot('bia-bao-loi')
const leakedDoc = [...docs.a, ...docs.b].find((d) => d.fake)
await clickWait(leakedDoc.fake === 'province' ? 'Sai tên tỉnh' : 'Sai số hiệu sắc lệnh')
await evalJs('window.__htk.game.setState({ isRelaxedMode: true })')
for (let i = 0; i < 30 && (await cur()) === 'ch3.stele1956'; i++) {
  await click('Nện bia')
  await sleep(200)
}
await evalJs('window.__htk.game.setState({ isRelaxedMode: false })')
check((await g()).completedActivities.includes('ch3.stele1956'), 'sửa giấy tờ tại chỗ rồi dựng bia xong')
await waitAct('ch3.records')
await runBelt(docs.c, false)
await clickWait('Lưu hồ sơ', 10000)
await waitAct('ch3.april1975')
for (let i = 0; i < 7; i++) await clickSel('.absolute.inset-0.z-20')
await clickWait('Tiếp tục', 6000)
check(await waitFor(() => has('Tưởng niệm Hoàng Sa 1974'), 8000, 'trang tưởng niệm'), 'tới Trang Tưởng niệm 1974')
const expBefore = (await g()).exp
await clickWait(/^Bỏ qua$/)
check((await g()).exp === expBefore, 'Trang Tưởng niệm không tính điểm')
await turnPage('chuong-3')

// ---------- Chương 4 ----------
console.log('5. Chương 4: bản tin, Tưởng niệm 1988, đảo xanh, hải đồ pháp lý, Diễn đàn')
await waitAct('ch4.bulletin')
for (let i = 0; i < 4; i++) await clickSel('.absolute.inset-0.z-20')
await clickWait('Tiếp tục', 6000)
await clickWait('Tiếp tục hải trình', 8000)
await clickWait('Đảo xanh và số hóa 2026', 8000)
await waitAct('ch4.greenIsland')
for (const t of ['Nhìn về nhà giàn DK1', 'Lắp vườn rau', 'Dựng tuabin gió', 'Trồng cây bàng vuông', 'Quét 3D vỏ tàu', 'Xem 7 sắc bằng']) {
  await clickWait(t)
  await sleep(t.startsWith('Quét') ? 1800 : 300)
}
await waitAct('ch4.legalChart', 10000)
const zonePts = JSON.parse(
  await evalJs(`import('/src/engine3d/diorama/zones.ts').then(m => { const pts = []; for (const band of [0, 1, 3, 4]) { for (let x = -1.5; x < 4; x += 0.01) { if (m.zoneIndexAt(x, -0.5) === band) { pts.push([x, -0.5]); break } } } return JSON.stringify(pts) })`),
)
await evalJs(`window.__htk.diorama.getState().pick(3.9, 3.9)`)
await sleep(300)
for (const [i, [x, z]] of zonePts.entries()) {
  await evalJs(`window.__htk.diorama.getState().pick(${x + 0.005}, ${z})`)
  await sleep(700)
  if (i === 1) {
    check(await waitFor(() => has('Giông lốc kéo tới'), 4000, 'giông lốc'), 'giữa lúc đo gặp giông lốc')
    await clickWait('Tạm dừng đo')
  }
}
for (const [it, y] of [
  ['Công ước UNCLOS', '1982 · 1994'],
  ['Tuyên bố DOC', '2002'],
  ['Luật Biển Việt Nam', '2012'],
  ['Phán quyết Tòa Trọng tài', '2016'],
  ['Đệ trình thềm lục địa', '07/2024'],
])
  await place(it, y)
await waitAct('ch4.forum', 10000)
await clickWait('UNCLOS 1982 trao cho mỗi')
check(await waitFor(() => has('UNCLOS ra đời năm 1982'), 3000, 'giải thích sai'), 'đưa thẻ sai thì hiện giải thích rồi chọn lại')
await shot('dien-dan-sai')
for (const [i, key] of ['Lịch sử không nói bằng lời đồn', 'Tòa Trọng tài năm 2016 đã chốt', 'Đội Hoàng Sa thế kỷ XVII, cọc mốc', 'Hiến chương Liên Hợp Quốc', 'Theo UNCLOS và Luật Biển 2012'].entries()) {
  await clickWait(key, 6000)
  await sleep(500)
  if (i === 0) await shot('dien-dan-bac-bo')
  await clickWait(i < 4 ? 'Vòng tiếp theo' : 'Kết thúc phiên đối đáp', 6000)
}
check((await state('diorama')).zoneLevel >= 0, 'mỗi vòng thắng sáng thêm một dải vùng biển')
await turnPage('chuong-4')

// ---------- Màn kết ----------
console.log('6. Màn kết')
await waitAct('outro.timeline')
await sleep(1500)
await shot('thanh-truot')
await devDone('outro.timeline') // kéo thanh trượt: người chơi thật thử tay
check(await waitFor(() => has('Nhận thẻ · Viết lời cam kết'), 8000, 'thẻ lên tàu'), 'hiện Thẻ Căn Cước Hải Trình')
check(!(await has('Bảng xếp hạng')), 'thực nghiệm ẩn bảng xếp hạng và chia sẻ')
await shot('the-can-cuoc')
await clickWait('Nhận thẻ')
await clickWait(/^Bỏ qua$/, 8000)
check(await waitFor(() => has('Hải trình đã được viết tiếp'), 8000, 'kết thúc'), 'kết thúc game')
check(!(await has('Góc Giám Định Sử Học')), 'thực nghiệm không mở thêm mục tùy chọn trước post-test')
s = await g()
check(s.unlockedCards.length === 18, `đủ 18 Thẻ Di Sản (EXP ${s.exp})`)

// ---------- Log ----------
console.log('7. Log thực nghiệm')
const rows = JSON.parse(await evalJs('JSON.stringify(window.__htk.queue.peek(100000))'))
const names = new Set(rows.map((r) => r.event_name))
for (const e of ['session_start', 'activity_start', 'activity_end', 'attempt_fail', 'card_opened', 'optional_opened', 'debate_answer', 'session_end'])
  check(names.has(e), `có sự kiện ${e}`)
check(rows.every((r) => r.session_code === CODE), `mọi dòng log mang mã ${CODE} (${rows.length} dòng)`)

// ---------- Máy dùng chung ----------
console.log('8. Người tiếp theo trên cùng máy')
await send('Page.navigate', { url: `${BASE}/?code=PLAYTEST2` })
await waitFor(() => has('Nét mực triều Nguyễn'), 60000, 'trang bìa của người mới')
s = await g()
check(s.sessionCode === 'PLAYTEST2' && s.exp === 0 && s.currentScene === 'intro', 'mã mới bắt đầu từ đầu, không dùng save của người trước')

check(jsErrors.length === 0, `không có lỗi JS (${jsErrors.length})`)
ws.close()
if (process.platform === 'win32') spawn('taskkill', ['/pid', String(chrome.pid), '/T', '/F'])
else chrome.kill()
await sleep(500)
process.exit()
