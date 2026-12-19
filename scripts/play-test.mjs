// Chơi thử trọn game bằng Chrome (DevTools Protocol) qua link thực nghiệm ?code=, như một người chơi thật:
// màn hình vào game (mã thực nghiệm, chọn nhân vật), trang nhật ký mở màn, đèn pin, la bàn đồng 3D (đặt sai một lần), sa bàn dâng
// lên; Chương 1 ghép hải đồ (đặt sai một lần), lái thuyền (chọn luồng nông để mắc cạn, luồng sau bấm phao trên sa bàn),
// đo rạn, cận cảnh 3/4 trên đảo (nhận chỉ dụ, đặt miếu, dựng bia, khắc sai, rời đảo khi thiếu cây để thấy tàu mắc cạn);
// Chương 2 ghim mốc, cận cảnh đêm bão (phát một bản tin), hộp chống nước, bác tin đồn; Chương 3 băng chuyền (cố tình duyệt một tờ giả),
// cận cảnh dựng bia (bia không đứng được, sửa giấy tờ tại chỗ, đặt bia và con dấu bằng nhãn);
// Chương 4 cận cảnh đảo xanh (bấm vòng sáng, bàn số hóa: xoay vỏ tàu bằng nút cho laser quét, mở bảy cuộn sắc bằng), thả
// phao theo vùng biển, giông lốc, Diễn đàn Luật Biển; màn kết; kiểm log và máy dùng chung.
// Hai thao tác canh nhịp / kéo tay (máy phát 2B, thanh trượt thời gian) hoàn thành qua store, kéo thả bia 3B và kéo xoay vỏ
// tàu 4D đi đường bấm nhãn / nút: người chơi thật thử tay.
// Cần chạy npm run dev trước. Dùng: npm run test:play
// Biến môi trường: CHROME (đường dẫn chrome.exe), BASE (mặc định http://localhost:5173),
// CAMERA (máy quay cận cảnh: mặc định 34 = máy quay 3/4 để bấm liền tay; tpp = góc thứ ba có dẫn đường như bản chơi thật),
//                  SHOTS (thư mục lưu ảnh chụp từng bước, bỏ trống thì không chụp)
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = process.env.BASE || 'http://localhost:5173'
const CAM = `&camera=${process.env.CAMERA || '34'}`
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
/**
 * Khung thoại chân dung: ghi lại mọi lượt đã hiện (window.__said) và, khi bật, tự sang lượt như người chơi bấm Space.
 * Tắt tự sang lượt ở chỗ cần chụp ảnh khung thoại. Gọi lại sau mỗi lần tải trang.
 */
const autoTalk = (on) =>
  evalJs(`(() => {
    const d = window.__htk.dialogue
    if (!window.__said) {
      window.__said = []
      const log = (s) => { const l = s.queue[s.index]; if (l) window.__said.push(l.speaker + ': ' + l.text) }
      log(d.getState())
      d.subscribe(log)
      setInterval(() => { if (window.__autoTalk && d.getState().queue.length) d.getState().next() }, 350)
    }
    window.__autoTalk = ${on}
  })()`)
/** Đã có lượt thoại chứa đoạn chữ này (tùy chọn: đúng người nói) */
const said = (s, speaker = '') =>
  evalJs(`(window.__said || []).some(t => t.includes(${JSON.stringify(s)}) && t.startsWith(${JSON.stringify(speaker)}))`)
/** Lời báo sai đang hiện có chân dung (tranh thật hoặc tranh tạm) của người này */
const failPortrait = (name) =>
  evalJs(`[...document.querySelectorAll('[role=alert] img, [role=alert] [role=img]')].some(e => (e.alt || e.getAttribute('aria-label') || '').includes(${JSON.stringify(name)}))`)
/** Đứng cách vật dist mét, lùi về phía giữa đảo (chắc chắn là đất liền), mặt nhìn về vật. */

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
/** Khung thoại đầu chương đang mở: sang lượt của NPC (lượt 2, sau Thực tập sinh), đợi chữ hiện hết rồi chụp */
const shotGuide = async (name) => {
  await waitFor(() => evalJs('window.__htk.dialogue.getState().queue.length > 0'), 6000, 'khung thoại đầu chương')
  await evalJs('window.__htk.dialogue.getState().next()')
  await sleep(2600)
  await shot(name)
}
/** Xem đoạn phim phụ đề: phim chờ lời dẫn nói xong mới chạy, bấm cho nhanh tới khi hiện nút Tiếp tục cuối phim */
const watchFilm = async () => {
  await sleep(900)
  for (let i = 0; i < 40; i++) {
    if (await evalJs(`[...document.querySelectorAll('button')].some(b => b.innerText.trim() === 'Tiếp tục')`)) break
    await clickSel('.absolute.inset-0.z-20')
    await sleep(400)
  }
  return clickWait(/^Tiếp tục$/, 6000)
}
/** Kéo thả bằng bấm: chọn mảnh rồi bấm ô (cách dành cho bàn phím, SlotMatch hỗ trợ) */
const place = async (item, slot) => {
  await clickWait(item, 4000)
  await sleep(150)
  return clickWait(slot, 4000)
}

// ---------- Mở đầu ----------
console.log('1. Màn mở đầu qua link thực nghiệm')
await send('Page.navigate', { url: `${BASE}/?code=${CODE}${CAM}` })
check(await waitFor(() => has(`Mã người chơi: ${CODE}`), 60000, 'màn hình vào game'), 'màn hình vào game hiện mã người chơi của link thực nghiệm')
await autoTalk(false)
check(!(await has('Tôi có mã người chơi')), 'thực nghiệm: không có ô nhập mã khác')
await shot('man-vao-game')
await clickWait('Bắt đầu')
check(await waitFor(() => has('Chọn nhân vật'), 4000, 'hồ sơ thực tập sinh'), 'Bắt đầu thì sang hồ sơ thực tập sinh, chọn 1 trong 3 nhân vật (2 nam, 1 nữ)')
check(!(await has('Chế độ Thư thả')), 'thực nghiệm: hồ sơ không có Chế độ Thư thả (GDD 5)')
await clickWait('Nam, kính tròn')
check((await state('profile')).avatar === 'c', 'chọn avatar thì lưu theo mã người chơi')
await clickWait('Vào Phòng Lưu trữ')
check(await waitFor(() => has('Nét mực triều Nguyễn đã mờ'), 20000, 'trang bìa Sổ'), 'mở bằng trang bìa Sổ Hải Trình (câu dẫn của GDD)')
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
check(await waitFor(() => has('Máy quét còn đang chạy dở'), 6000, 'lời vào màn'), 'vào Màn mở đầu: thực tập sinh (avatar đã chọn) nói qua khung thoại chân dung')
check(await has('Rê đèn pin lên ba tủ kính'), 'góc trên ghim dòng nhắc việc cần làm ngay (GDD 6)')
await shot('den-pin')
await autoTalk(true)
for (let i = 0; i < 3; i++) await clickSel('[aria-label="Tủ kính chưa soi"]')
await waitAct('intro.compass')
check(await said('48860. Biển tên', 'intern'), 'soi ra con số nào thì thực tập sinh nói về con số đó')
await place('48860', 'Hình cọc gỗ')
check(await waitFor(() => has('Bánh răng kẹt lại'), 3000, 'báo sai la bàn'), 'đặt sai mảnh đồng thì có giải thích, không thua')
check(await failPortrait('Thực tập sinh'), 'báo sai kèm chân dung lo lắng của thực tập sinh')
await place(/^10/, 'Hình cọc gỗ')
await place(/^48860/, 'Hình hải đăng')
await place(/^1838/, 'Hình cuộn bản đồ')
await waitAct('intro.sandtable', 20000)
await shot('sa-ban-dang-len')
await evalJs(`window.__htk.diorama.getState().setOrbit({ rotated: true, zoomed: true })`)
// Bảng tên chỉ hiện khi sa bàn đã dâng xong. Với card thật mất ~5 giây; SwiftShader chạy ít khung hình nên đo được ~45 giây
check(await clickWait('Quần đảo Hoàng Sa', 90000), 'la bàn mở khóa, mặt bàn tách, sa bàn dâng lên với bảng tên 3D')
await clickWait('Quần đảo Trường Sa')
check(await waitFor(() => said('Trang đầu của Sổ Hải Trình khẽ lật', 'narrator'), 6000, 'lời kết màn'), 'xong sa bàn: thực tập sinh và Sổ Hải Trình nói lời kết màn')
await turnPage('mo-dau')

// ---------- Chương 1 ----------
console.log('2. Chương 1: hải trình, chọn thứ tự, đo rạn, đặt chân lên đảo')
await waitAct('ch1.voyage')
check(await waitFor(() => said('Đứa học việc mới tới đó hả', 'caiThuyen'), 6000, 'lời vào chương'), 'vào Chương 1: thực tập sinh lạc vào ký ức, Cai thuyền gọi lại')
check(await said('mình đang đứng trên thuyền gỗ thật à', 'intern'), 'thực tập sinh nói trước Cai thuyền')
await place('Bãi Cát Vàng', /^\?/)
check(await has('Bãi Cát Vàng nằm "giữa biển"'), 'ghép sai hải đồ thì có giải thích riêng')
check(await failPortrait('Cai thuyền'), 'báo sai kèm chân dung lo lắng của Cai thuyền')
await place('Phủ Quảng Ngãi', /^\?/)
await place('Cù Lao Ré', /^\?/)
await place('Bãi Cát Vàng', /^\?/)
check(await waitFor(() => has('Thả dây dò'), 6000, 'bước lái thuyền'), 'ghép xong hải đồ thì sang lái thuyền')
check(await waitFor(() => has('Mở Thẻ Di Sản 1'), 3000, 'thông báo thẻ'), 'mở thẻ thì hiện thông báo phần thưởng ngay trên màn hình')
check(await waitFor(() => has('Chặng 1/3: thả dây dò'), 3000, 'dòng nhắc chặng'), 'dòng nhắc nhiệm vụ đổi theo từng bước của hải trình')
check(await waitFor(() => said('Gió nồm lên rồi, buồm căng rồi', 'caiThuyen'), 6000, 'lời chặng 1'), 'mỗi chặng Cai thuyền nói về luồng nước trước mặt')
await clickWait('Thả dây dò')
await clickWait('Luồng bắc')
check(await waitFor(async () => (await state('diorama')).voyage.phase === 'grounded', 12000, 'mắc cạn'), 'chọn luồng nông thì thuyền cào san hô, không thua')
await shot('thuyen-mac-can')
await clickWait('Lùi thuyền, chọn lại')
for (const [leg, ch] of [
  [0, 'Luồng giữa'],
  [1, 'phao'],
  [2, 'Luồng nam'],
]) {
  await sleep(300)
  // Chặng 2: bấm phao luồng bắc ngay trên sa bàn (GDD 6: nhấp vào điểm muốn đến)
  if (ch === 'phao') {
    check(await waitFor(() => evalJs(`[...document.querySelectorAll('#html-layer button')].some(b => b.innerText.includes('Luồng bắc'))`), 6000, 'phao luồng'), 'phao luồng bấm được trên sa bàn')
    await evalJs(`[...document.querySelectorAll('#html-layer button')].find(b => b.innerText.includes('Luồng bắc')).click()`)
  } else await clickWait(ch)
  await waitFor(async () => (await state('diorama')).voyage.leg > leg || (await has('Ghé cồn cát')), 12000, `chặng ${leg + 1}`)
  if (await has('Ghé cồn cát')) await clickWait('Ghé cồn cát')
}
check(await waitFor(() => has('Paracel là một quần đảo'), 10000, 'ghi chép phương Tây'), 'tới đảo thì phân loại 2 ghi chép phương Tây')
await place('Paracel', '1701–1702')
await place('Gia Long', '1816')
check(await waitFor(() => has('Bạn muốn làm việc nào trước?'), 8000, 'chọn B/C'), 'xong 1A thì được tự chọn B hoặc C')
check(await waitFor(() => said('Con tính làm cái nào trước', 'caiThuyen'), 4000, 'lời chọn việc'), 'Cai thuyền hỏi người chơi chọn việc nào trước')
await clickWait('Đo rạn Hoàng Sa')
await waitAct('ch1.reef')
await evalJs(`window.__htk.diorama.getState().pick(3.9, -3.9)`)
await sleep(300)
const reefPts = JSON.parse(await evalJs(`import('/src/scenes3d/layers/geometry.ts').then(m => JSON.stringify(m.reefTargets()))`))
for (const t of reefPts) {
  await evalJs(`window.__htk.diorama.getState().pick(${t.x + 0.02}, ${t.z})`)
  await sleep(150)
}
await sleep(400)
await shot('do-ran-hoang-sa')
check(await waitFor(async () => (await g()).completedActivities.includes('ch1.reef'), 8000, 'đo rạn xong'), 'chấm đủ 6 điểm thì xong 1C (có 1 lần chấm trượt)')

check(await waitFor(() => said('Khép kín vòng rạn rồi', 'caiThuyen'), 4000, 'lời xong rạn'), 'đo xong rạn thì Cai thuyền khen')
await autoTalk(false)
check(await waitFor(() => has('Gặp Chánh đội trưởng, nhận chỉ dụ'), 90000, 'vào đảo'), 'sa bàn lướt sát đảo rồi vào cảnh cận cảnh 3/4 (không còn góc nhìn thứ nhất)')
check(await waitFor(() => has('Cát nóng bỏng chân'), 8000, 'lời dẫn Cai thuyền'), 'Cai thuyền nói lời dẫn qua khung thoại chân dung')
await sleep(1500)
await shot('can-canh-1b')
await autoTalk(true)
await clickWait('Đã hiểu')
await sleep(300)
await clickWait('Gặp Chánh đội trưởng, nhận chỉ dụ')
check(await waitFor(() => said('Ra tới đây đâu phải để ngắm biển'), 6000, 'giảng chỉ dụ'), 'Cai thuyền giảng chỉ dụ qua khung thoại')
for (let i = 0; i < 12 && !(await state('ch1')).ordered; i++) {
  await clickSel('[role=log]')
  await sleep(250)
}
check((await state('ch1')).ordered && (await g()).unlockedCards.includes(2), 'nghe hết lời giảng thì nhận chỉ dụ, ghi chép trại (mở Thẻ 2)')
await clickWait('Đặt miếu')
check(await waitFor(() => has('Ghi vào Sổ Hải Trình'), 6000, 'ghi chép miếu'), 'đặt miếu thì miếu nảy lên, mở trang ghi chép')
await shot('dat-mieu')
await clickWait('Ghi vào Sổ Hải Trình')
await sleep(400)
await clickWait('Dựng bia đá')
await waitFor(() => has('Ghi vào Sổ Hải Trình'), 6000, 'ghi chép bia')
await clickWait('Ghi vào Sổ Hải Trình')
await sleep(400)
await clickWait('Khắc chữ lên cọc')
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
  if (!(await clickWait(new RegExp(`Cọc ${n}$`), 6000))) continue
  if (!(await waitFor(async () => (await state('ch1')).hammerSlot === n, 8000, `bảng đóng cọc ${n}`))) continue
  if (n === 1) await shot('dong-coc')
  for (let i = 0; i < 12 && (await state('ch1')).hammerSlot === n; i++) {
    await click('Nện vồ')
    await sleep(250)
  }
}
await evalJs('window.__htk.game.setState({ isRelaxedMode: false })')
check((await state('ch1')).planted.length === 10, 'đóng đủ 10 cọc')
await clickWait('Lên ghe bầu, trở về')
check(await waitFor(() => has('Tàu buôn mắc cạn'), 15000, 'tàu mắc cạn'), 'rời đảo khi chưa trồng cây: tàu buôn lao vào rạn trên cảnh 3D, rồi hiện hậu quả (GDD 1B)')
await shot('tau-mac-can')
await clickWait('Quay lại trồng cây')
for (let i = 0; i < 4; i++) {
  await clickWait(/Trồng cây$/)
  // Bổ cuốc 3 nhát rồi cây con mới mọc (~2 s)
  await waitFor(async () => (await state('ch1')).trees.length > i, 5000, `cây thứ ${i + 1} bén đất`)
}
check((await state('ch1')).trees.length === 4, 'trồng đủ cây quanh miếu ngay tại chỗ')
check(await waitFor(() => said('Cọc cắm xong, cây cũng bén đất rồi', 'caiThuyen'), 4000, 'lời xong đảo'), 'xong mọi việc trên đảo thì Cai thuyền giục ra ghe bầu')
await clickWait('Lên ghe bầu, trở về')
check(await waitFor(() => has('bẻ lái tránh rạn'), 4000, 'tàu tránh rạn'), 'đủ cây và cọc: tàu buôn nhận ra đảo, tránh rạn (GDD 1B)')
check(await waitFor(() => has('Trở về sa bàn'), 30000, 'cảnh rời đảo'), 'trồng đủ cây thì được rời đảo')
await clickWait('Trở về sa bàn')
await waitAct('ch1.map1838', 20000)
await place('Côn Lôn', /^\?/)
await place('Hoàng Sa', /^\?/)
await place('Vạn Lý Trường Sa', /^\?/)
s = await g()
check(await waitFor(async () => (await g()).unlockedNumbers.year1838, 6000, 'số 1838'), 'số 10 và 1838 sáng lên')
check(await said('Hai cái tên ngoài biển', 'caiThuyen'), 'ghép xong Toàn đồ 1838: Cai thuyền và thực tập sinh nói lời kết chương')
check(JSON.stringify((await g()).unlockedCards) === '[1,2,3,4]', 'mở Thẻ Di Sản 1–4')
await clickSel('[aria-label="Mở Sổ Hải Trình"]')
await sleep(800)
await clickWait(/^Thẻ Di Sản \d+\/18$/, 3000) // Sổ nhớ tab đang mở (lúc đầu đã mở Cài đặt)
// Bấm ô thẻ trong Sổ (thông báo "Mở Thẻ Di Sản" cũng là nút có tên thẻ)
await evalJs(`[...document.querySelectorAll('[aria-label="Sổ Hải Trình"] button')].find(b => b.innerText.includes('Bản đồ cổ: Hồng Đức'))?.click()`)
check(await waitFor(() => has('Gấp thẻ lại'), 3000, 'mở thẻ 1') && !(await has('Lưu ảnh thẻ')), 'thực nghiệm: thẻ không có nút lưu ảnh để chia sẻ (GDD 9)')
await clickWait('Gấp thẻ lại')
await clickWait('Gấp sổ (Tab)')
await autoTalk(false)
await turnPage('chuong-1')

// ---------- Chương 2 ----------
console.log('3. Chương 2: ghim mốc dựng trạm, đêm bão, hộp hồ sơ, bàn giao')
await waitAct('ch2.station')
await shotGuide('chuong-2-ky-thuat-vien')
await autoTalk(true)
check(await waitFor(() => said('Người mới ra đảo', 'kyThuatVien'), 6000, 'lời vào Chương 2'), 'Chương 2: thực tập sinh lên tiếng rồi Kỹ thuật viên dẫn chuyện qua khung thoại')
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
// 2B cận cảnh 3/4 trạm 48860 đêm bão: sa bàn lướt xuống, mái nhấc lên, Kỹ thuật viên dẫn chuyện, bảng tự mở bên phải
check(await waitFor(() => evalJs("window.__htk.closeup.getState().view === 'closeup'"), 8000, 'cận cảnh 2B'), '2B: sa bàn lướt xuống cận cảnh trạm 48860 giữa đêm bão')
check(await waitFor(() => said('Bấm Quay máy khi kim nằm trong vùng xanh', 'kyThuatVien'), 9000, 'lời dẫn 2B'), '2B: Kỹ thuật viên dẫn chuyện khi mái nhà trạm nhấc lên')
check(await waitFor(() => has('Bản tin 1/3'), 8000, 'bảng máy phát 2B'), '2B: nói xong thì bảng máy phát + điện đài tự mở, không cần nhấp gì trong cảnh')
await shot('dem-bao-mat-cat')
// Còn điện (bắt đầu 70%, tụt 9%/giây) thì phát ngay bản tin 1: tàu đánh cá phía bắc đảo bẻ lái vào chỗ trú
check(await click('G9-NE'), '2B: bấm mã G9-NE cho tàu đánh cá phía bắc đảo')
check(await waitFor(() => has('Bản tin 2/3'), 3000, 'bản tin 2'), '2B: phát đúng mã thì sang bản tin của con tàu thứ hai')
await sleep(2500)
await shot('dem-bao-tau-vao-cho-tru')
await devDone('ch2.storm') // canh nhịp máy phát cho hai bản tin còn lại: người chơi thật thử tay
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
check(await said('Bốn tin đồn, bốn tờ giấy', 'kyThuatVien'), 'bác xong bốn tin đồn thì Kỹ thuật viên nói lời kết')
await waitAct('ch2.handover')
check(await watchFilm(), 'xem hết đoạn phim bàn giao')
check(await waitFor(async () => (await g()).unlockedNumbers.station48860, 8000, 'số 48860'), 'số 48860 sáng lên')
check(await said('Hộp hồ sơ đã đóng dấu bàn giao', 'kyThuatVien'), 'hết phim bàn giao thì Kỹ thuật viên nói lời kết chương')
await autoTalk(false)
await turnPage('chuong-2')

// ---------- Chương 3 ----------
console.log('4. Chương 3: băng chuyền, dựng bia, hồ sơ 1961–1973, tháng 4/1975')
await waitAct('ch3.conveyor')
// Băng chuyền đứng yên khi Chuyên viên đang nói: để khung thoại mở lâu hơn một lượt băng chuyền (9 giây)
check(await waitFor(() => evalJs('window.__htk.dialogue.getState().queue.length > 0'), 6000, 'lời vào Chương 3'), 'Chương 3 mở đầu bằng khung thoại')
await shotGuide('chuong-3-chuyen-vien')
await sleep(8000)
check(!(await g()).attemptCounts['ch3.conveyor'], 'nhân vật đang nói thì băng chuyền dừng, không tờ nào tự trôi qua')
await autoTalk(true)
check(await waitFor(() => said('Hộp hồ sơ từ trạm 48860 đã về văn khố', 'chuyenVien'), 6000, 'Chuyên viên nói'), 'Chuyên viên văn khố dẫn chuyện Chương 3')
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
check(await waitFor(() => evalJs("window.__htk.closeup.getState().view === 'closeup'"), 8000, 'cận cảnh 3B'), '3B: sa bàn lướt xuống cận cảnh đảo Trường Sa, bệ đá và thùng gỗ chở bia')
check(await waitFor(() => said('Kéo bia từ thùng gỗ thả lên bệ đá', 'chuyenVien'), 9000, 'lời dẫn 3B'), 'Chuyên viên Văn khố dẫn cách dựng bia khi máy quay đã xuống cận cảnh')
await shot('dung-bia-can-canh')
// Đặt bằng cách bấm nhãn rồi bấm bệ (dùng được bằng bàn phím); kéo thả bằng chuột là thao tác người chơi thử tay
const steleOf = async () => (await state('ch3')).stele
check((await clickWait('Bia chủ quyền', 6000)) && (await clickWait('Đặt bia lên bệ', 3000)), 'bấm nhãn bia chủ quyền rồi bấm bệ đá để đặt bia')
check(await waitFor(() => has('Bia đá không thể tự đứng vững'), 8000, 'báo lỗi dựng bia'), 'lọt giấy giả: bia không đứng được trên bệ, bảng báo lỗi đúng câu của GDD')
check(await waitFor(() => said('Bia đá không thể tự đứng vững', 'chuyenVien'), 8000, 'cảnh báo qua khung thoại'), 'Chuyên viên văn khố cảnh báo qua khung thoại ngay tại chỗ dựng bia (GDD 3B)')
check(!(await steleOf()).placed, 'hồ sơ còn giấy giả thì bia chưa đứng trên bệ')
await shot('bia-bao-loi')
const leakedDoc = [...docs.a, ...docs.b].find((d) => d.fake)
await clickWait(leakedDoc.fake === 'province' ? 'Sai tên tỉnh' : 'Sai số hiệu sắc lệnh')
await clickWait('Bia chủ quyền', 6000)
await clickWait('Đặt bia lên bệ', 3000)
check(await waitFor(async () => (await steleOf()).placed, 3000, 'bia đứng'), 'sửa giấy tờ xong thì dựng tiếp tại chỗ: bia đứng trên bệ')
await clickWait('Con dấu xác nhận', 6000)
await clickWait('Đóng dấu lên bệ', 3000)
check(await waitFor(async () => (await steleOf()).sealed, 3000, 'đóng dấu'), 'đóng con dấu xác nhận lên bệ')
check(await waitFor(() => has('Bia lún 0/3'), 6000, 'bảng nện bia'), 'đóng dấu xong thì mở bảng nện bia')
await evalJs('window.__htk.game.setState({ isRelaxedMode: true })')
for (let i = 0; i < 30 && (await cur()) === 'ch3.stele1956'; i++) {
  await click('Nện bia')
  await sleep(200)
}
await evalJs('window.__htk.game.setState({ isRelaxedMode: false })')
check(await waitFor(async () => (await g()).completedActivities.includes('ch3.stele1956'), 8000, 'dựng bia xong'), 'sửa giấy tờ tại chỗ rồi dựng bia xong')
await waitAct('ch3.records')
await runBelt(docs.c, false)
await clickWait('Lưu hồ sơ', 10000)
await waitAct('ch3.april1975')
check(await watchFilm(), 'xem hết đoạn phim tháng 4/1975')
check(await waitFor(() => has('Tưởng niệm Hoàng Sa 1974'), 8000, 'trang tưởng niệm'), 'tới Trang Tưởng niệm 1974')
const expBefore = (await g()).exp
await clickWait(/^Bỏ qua$/)
check((await g()).exp === expBefore, 'Trang Tưởng niệm không tính điểm')
await autoTalk(false)
await turnPage('chuong-3')

// ---------- Chương 4 ----------
console.log('5. Chương 4: bản tin, Tưởng niệm 1988, đảo xanh, hải đồ pháp lý, Diễn đàn')
await waitAct('ch4.bulletin')
await shotGuide('chuong-4-khao-sat-vien')
await autoTalk(true)
check(await waitFor(() => said('Chào đồng nghiệp', 'khaoSatVien'), 8000, 'lời vào Chương 4'), 'Khảo sát viên trẻ dẫn chuyện Chương 4')
check(await watchFilm(), 'nghe xong lời dẫn rồi xem hết bản tin 1982–1994')
await clickWait('Tiếp tục hải trình', 8000)
await clickWait('Đảo xanh và số hóa 2026', 8000)
await waitAct('ch4.greenIsland')
check(await waitFor(() => evalJs("window.__htk.closeup.getState().view === 'closeup'"), 8000, 'cận cảnh 4D'), '4D: sa bàn lướt xuống cận cảnh đảo Trường Sa 2026')
check(await waitFor(() => said('Bấm vòng sáng trên đảo', 'khaoSatVien'), 9000, 'lời dẫn 4D'), 'Khảo sát viên dẫn cách làm khi máy quay đã xuống cận cảnh')
await shot('dao-xanh-can-canh')
const islandOf = async () => (await state('ch4')).island
// Bấm nhãn của vòng sáng (dùng được bằng bàn phím); ba cây bàng vuông chỉ hiện nhãn ở cây chưa trồng đầu tiên
for (const t of ['Lắp vườn rau', 'Dựng tuabin gió', 'Dựng tuabin gió', 'Trồng cây bàng vuông', 'Trồng cây bàng vuông', 'Trồng cây bàng vuông', 'Nhìn về nhà giàn DK1']) {
  await clickWait(t, 6000)
  await sleep(400)
}
check((await islandOf()).placed.length === 7, 'bấm vòng sáng: lắp vườn rau, dựng hai tuabin, trồng ba cây bàng vuông, nhìn ra nhà giàn DK1')
const built = (await state('diorama')).built
check(['vuon-rau', 'tuabin', 'tuabin-2', 'bang-vuong-1', 'bang-vuong-2', 'bang-vuong-3', 'dk1'].every((id) => built.includes(id)), 'mỗi vật đặt trên đảo cũng mọc lên trên sa bàn')
check(await clickWait('Bàn số hóa', 15000), 'xong việc trên đảo thì tới bàn số hóa dưới mái bạt')
check(await waitFor(() => has('Đã quét'), 6000, 'kính lúp'), 'bàn số hóa mở khung kính lúp quét laser vỏ tàu')
await shot('quet-vo-tau')
for (let i = 0; i < 16 && !(await islandOf()).scanned; i++) {
  await click('Xoay phải')
  await sleep(1500)
}
check((await islandOf()).scanned, 'xoay vỏ tàu cho tia laser quét đủ mọi mặt')
for (let i = 1; i <= 7; i++) {
  await waitFor(() => clickSel(`[aria-label="Sắc bằng ${i}"]`), 8000, `sắc bằng ${i}`)
  await sleep(300)
}
check((await islandOf()).decrees.length === 7, 'mở đủ bảy cuộn sắc bằng')
check(await waitFor(() => said('Đảo xanh thêm một chút rồi', 'khaoSatVien'), 25000, 'lời kết 4D'), 'kể xong từng việc thì Khảo sát viên nói lời kết 4D')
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
for (const [i, key] of ['Châu bản triều Nguyễn và văn bản hành chính', 'Tòa Trọng tài năm 2016 đã chốt', 'Đội Hoàng Sa thế kỷ XVII, cọc mốc', 'Hiến chương Liên Hợp Quốc', 'Theo UNCLOS và Luật Biển 2012'].entries()) {
  await clickWait(key, 6000)
  await sleep(500)
  if (i === 0) await shot('dien-dan-bac-bo')
  await clickWait(i < 4 ? 'Vòng tiếp theo' : 'Kết thúc phiên đối đáp', 6000)
}
check((await state('diorama')).zoneLevel >= 0, 'mỗi vòng thắng sáng thêm một dải vùng biển')
check(await waitFor(() => said('Năm luận điệu, năm lần bác bỏ', 'khaoSatVien'), 8000, 'lời kết Chương 4'), 'thắng Diễn đàn thì Khảo sát viên nói lời kết chương')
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
await send('Page.navigate', { url: `${BASE}/?code=PLAYTEST2${CAM}` })
check(await waitFor(() => has('Bắt đầu'), 60000, 'màn hình vào game của người mới'), 'người mới thấy Bắt đầu, không phải Chơi tiếp')
await clickWait('Bắt đầu')
await clickWait('Vào Phòng Lưu trữ')
await waitFor(() => has('Nét mực triều Nguyễn'), 20000, 'trang bìa của người mới')
s = await g()
check(s.sessionCode === 'PLAYTEST2' && s.exp === 0 && s.currentScene === 'intro', 'mã mới bắt đầu từ đầu, không dùng save của người trước')

check(jsErrors.length === 0, `không có lỗi JS (${jsErrors.length})`)
ws.close()
if (process.platform === 'win32') spawn('taskkill', ['/pid', String(chrome.pid), '/T', '/F'])
else chrome.kill()
await sleep(500)
process.exit()
