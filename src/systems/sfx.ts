// Âm thanh xúc giác (GDD 7 "Tactile Audio & Game Juice"): mọi tương tác cốt lõi có tiếng ngay lập tức.
// Phát qua Howler.js. Chưa có file thu thật thì mỗi tiếng được TỔNG HỢP ngay trong máy thành WAV (vài KB, không tải mạng).
// Có file thật (Freesound, Kenney, nhóm tự thu): đặt vào public/audio/sfx/ rồi khai báo ở FILE_OVERRIDES.
import { Howl } from 'howler'
import { useSettings } from '../state/settingsStore'

export type Sfx =
  | 'thud' // búa gõ cọc gỗ
  | 'miss' // nện trượt
  | 'ok' // đúng
  | 'bad' // sai
  | 'paper' // lật giấy
  | 'stamp' // con dấu nện xuống bàn: cộp
  | 'wave' // sóng vỗ
  | 'pop' // công trình nảy lên trên sa bàn
  | 'gear' // bánh răng la bàn cơ khí
  | 'card' // thẻ bài đập xuống bàn
  | 'ink' // nạp mực dấu
  | 'generator' // máy phát điện nổ rền
  | 'thunder' // sấm
  | 'radio' // phát bản tin
  | 'click' // công tắc đèn pin, nút nhỏ
  | 'rise' // mặt bàn tách ra, sa bàn dâng lên

/** File thu thật thay cho tiếng tổng hợp, ví dụ { stamp: '/audio/sfx/stamp.webm' } */
const FILE_OVERRIDES: Partial<Record<Sfx, string>> = {}

const RATE = 22050

/** Nhiễu giả ngẫu nhiên ổn định */
function noise(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return (s / 4294967296) * 2 - 1
  }
}

type Recipe = (t: number, rnd: () => number) => number

const env = (t: number, attack: number, decay: number) => (t < attack ? t / attack : Math.exp(-(t - attack) / decay))
const sin = (f: number, t: number) => Math.sin(2 * Math.PI * f * t)

/** Mỗi tiếng: độ dài (giây) và công thức sóng */
const RECIPES: Record<Sfx, [number, Recipe]> = {
  thud: [0.35, (t, r) => (sin(95 * (1 - t * 0.6), t) * 0.9 + r() * 0.5 * env(t, 0.001, 0.015)) * env(t, 0.002, 0.09)],
  miss: [0.18, (t, r) => (sin(180, t) * 0.3 + r() * 0.25) * env(t, 0.001, 0.03)],
  ok: [0.45, (t) => (sin(660, t) * env(t, 0.005, 0.12) + sin(990, t) * env(Math.max(0, t - 0.09), 0.005, 0.18) * (t > 0.09 ? 1 : 0)) * 0.45],
  bad: [0.4, (t) => Math.sign(sin(220 - t * 160, t)) * 0.18 * env(t, 0.005, 0.15)],
  paper: [0.22, (t, r) => r() * 0.35 * Math.sin(Math.PI * Math.min(1, t / 0.22)) * (0.6 + 0.4 * sin(31, t))],
  stamp: [0.3, (t, r) => (sin(120 * (1 - t), t) * 0.8 * env(t, 0.001, 0.06) + r() * 0.7 * env(t, 0.0005, 0.012)) * 0.9],
  wave: [1.4, (t, r) => r() * 0.25 * Math.sin(Math.PI * (t / 1.4)) * (0.7 + 0.3 * sin(0.7, t))],
  pop: [0.22, (t) => sin(300 + 1800 * t, t) * env(t, 0.004, 0.06) * 0.5 + sin(1400, t) * env(t, 0.0005, 0.004) * 0.2],
  gear: [0.7, (t, r) => (Math.floor(t * 14) !== Math.floor((t - 1 / RATE) * 14) ? 1 : 0) * 0.9 + r() * 0.15 * env(t % (1 / 14), 0.0005, 0.006)],
  card: [0.28, (t, r) => (r() * 0.9 * env(t, 0.0005, 0.02) + sin(210, t) * 0.6 * env(t, 0.001, 0.05)) * 0.9],
  ink: [0.4, (t) => sin(300 + 60 * sin(18, t), t) * env(t, 0.01, 0.12) * 0.35],
  generator: [0.32, (t, r) => ((sin(58, t) > 0 ? 1 : -1) * 0.25 + r() * 0.2) * (0.5 + 0.5 * sin(9, t)) * env(t, 0.01, 0.15)],
  thunder: [1.8, (t, r) => r() * 0.6 * env(t, 0.02, 0.5) * (0.6 + 0.4 * sin(3, t))],
  radio: [0.6, (t) => sin(880, t) * (Math.floor(t * 10) % 2 === 0 ? 0.3 : 0) * env(t, 0.005, 0.5)],
  click: [0.06, (t, r) => r() * 0.6 * env(t, 0.0003, 0.006) + sin(2000, t) * env(t, 0.0003, 0.004) * 0.2],
  rise: [1.3, (t, r) => (sin(70 + 120 * t, t) * 0.35 + r() * 0.15) * Math.sin(Math.PI * (t / 1.3))],
}

/** Dựng WAV 16-bit mono từ công thức, lọc thấp một nhịp cho tiếng nhiễu bớt chói */
function synthWav(name: Sfx): string {
  const [dur, recipe] = RECIPES[name]
  const n = Math.floor(dur * RATE)
  const rnd = noise(name.length * 9973)
  const buf = new ArrayBuffer(44 + n * 2)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + n * 2, true)
  str(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, RATE, true)
  v.setUint32(28, RATE * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, n * 2, true)
  let lp = 0
  for (let i = 0; i < n; i++) {
    lp += (recipe(i / RATE, rnd) - lp) * 0.55
    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, lp)) * 32767, true)
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

const bank = new Map<Sfx, Howl>()

function howl(name: Sfx): Howl | null {
  if (typeof window === 'undefined' || typeof URL.createObjectURL !== 'function') return null
  let h = bank.get(name)
  if (!h) {
    const file = FILE_OVERRIDES[name]
    h = new Howl(file ? { src: [file] } : { src: [synthWav(name)], format: ['wav'] })
    bank.set(name, h)
  }
  return h
}

/** Phát một tiếng xúc giác, âm lượng theo Cài đặt → Hiệu ứng (GDD 6) */
export function sfx(name: Sfx, opts: { rate?: number; volume?: number } = {}) {
  const h = howl(name)
  if (!h) return
  const id = h.play()
  h.volume(useSettings.getState().sfxVolume * (opts.volume ?? 1), id)
  if (opts.rate) h.rate(opts.rate, id)
}
