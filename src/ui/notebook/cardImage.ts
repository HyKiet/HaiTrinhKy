// Xuất Thẻ Di Sản thành ảnh PNG để chia sẻ (GDD 5 "Thẻ Di Sản": cho phép xuất thành ảnh để chia sẻ).
// Vẽ bằng canvas 2D, không thêm thư viện. Link thực nghiệm (?code=) không hiện nút này (GDD 9: tắt chia sẻ).
import type { HeritageCard } from '../../content/cards'

const W = 1080
const H = 1350
const PAD = 90
const INK = '#291b15'
const RED = '#91291b'
const PAPER = '#f9eacb'
const FRAME = '#863724'

/** Ngắt dòng theo bề rộng khung, trả về các dòng */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > width && line) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

/** Vẽ thẻ lên canvas (tách riêng để thử được trong trình duyệt) */
export function drawCard(ctx: CanvasRenderingContext2D, c: HeritageCard) {
  ctx.fillStyle = '#38251c'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = PAPER
  ctx.fillRect(30, 30, W - 60, H - 60)
  ctx.strokeStyle = FRAME
  ctx.lineWidth = 4
  ctx.strokeRect(54, 54, W - 108, H - 108)

  ctx.lineWidth = 2
  ctx.strokeRect(43, 43, W - 86, H - 86)
  for (const x of [54, W - 54])
    for (const edge of [54, H - 54]) {
      ctx.save()
      ctx.translate(x, edge)
      ctx.rotate(Math.PI / 4)
      ctx.fillStyle = PAPER
      ctx.fillRect(-10, -10, 20, 20)
      ctx.strokeRect(-10, -10, 20, 20)
      ctx.restore()
    }

  ctx.fillStyle = RED
  ctx.fillRect(PAD, PAD, 130, 6)
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#635450'
  ctx.font = '600 34px Lora, serif'
  ctx.fillText(`Thẻ Di Sản ${c.id} · ${c.years}`, PAD, PAD + 20)

  ctx.fillStyle = INK
  ctx.font = '600 64px Lora, serif'
  let y = PAD + 80
  for (const l of wrap(ctx, c.title, W - PAD * 2 - (c.fictionNote ? 200 : 0))) {
    ctx.fillText(l, PAD, y)
    y += 78
  }

  if (c.fictionNote) {
    // Dấu triện "Ghi chú Hải trình" (GDD 5): thẻ có lồng phần hư cấu
    ctx.save()
    ctx.translate(W - PAD - 90, PAD + 110)
    ctx.rotate(-0.12)
    ctx.strokeStyle = RED
    ctx.lineWidth = 6
    ctx.strokeRect(-85, -60, 170, 120)
    ctx.fillStyle = RED
    ctx.font = '700 26px "Be Vietnam Pro", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('GHI CHÚ', 0, -34)
    ctx.fillText('HẢI TRÌNH', 0, 4)
    ctx.restore()
  }

  y += 30
  ctx.font = '400 38px "Be Vietnam Pro", sans-serif'
  ctx.fillStyle = INK
  for (const l of wrap(ctx, c.text, W - PAD * 2)) {
    ctx.fillText(l, PAD, y)
    y += 58
  }

  y += 30
  ctx.font = '400 30px "Be Vietnam Pro", sans-serif'
  ctx.fillStyle = '#635450'
  for (const l of wrap(ctx, `Nguồn: ${c.source}`, W - PAD * 2)) {
    ctx.fillText(l, PAD, y)
    y += 44
  }

  // Ảnh có thể được chia sẻ đi xa: thẻ chưa duyệt sử liệu thì ghi rõ trên ảnh, như trong game
  if (c.review === 'draft') {
    ctx.font = 'italic 400 28px "Be Vietnam Pro", sans-serif'
    ctx.fillStyle = '#635450'
    ctx.fillText('Bản nháp, đang chờ duyệt sử liệu.', PAD, y + 10)
  }

  ctx.fillStyle = RED
  ctx.font = '600 32px Lora, serif'
  ctx.fillText('Hải Trình Ký · Sổ Hải Trình', PAD, H - PAD - 50)
}

/** Tải ảnh thẻ về máy (PNG 1080×1350) */
export async function downloadCard(c: HeritageCard) {
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  drawCard(ctx, c)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `the-di-san-${c.id}.png`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
