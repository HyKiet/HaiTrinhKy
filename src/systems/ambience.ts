// Âm thanh môi trường theo cảnh (GDD 7 "Âm thanh": tiếng sóng, gió, mưa bão, phòng làm việc).
// Chưa có file thu thật thì mỗi nền âm được TỔNG HỢP trong máy thành một vòng WAV 8 giây (giống systems/sfx.ts),
// nối đầu với đuôi để lặp không nghe thấy chỗ nối. Âm lượng theo thanh "Nhạc" trong Cài đặt (GDD 6).
// Có file thật: khai báo ở content/audio.ts AMBIENCE_FILES.
import { Howl } from 'howler'
import { AMBIENCE_FILES, type Ambience } from '../content/audio'

const RATE = 22050
/** Độ dài một vòng lặp (giây) và đoạn hòa đầu-đuôi */
const LOOP_S = 8
const XFADE_S = 0.6
/** Nền âm nhỏ hơn nhạc để không lấn lời thoại */
const GAIN = 0.55
const FADE_MS = 1800

const TAU = Math.PI * 2

type Recipe = { lp: number; gen: (t: number, white: () => number, brown: () => number) => number }

/** Nhiễu trắng giả ngẫu nhiên ổn định */
function white(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return (s / 4294967296) * 2 - 1
  }
}

/** Mọi nhịp điệu đều chia hết cho LOOP_S để vòng lặp khớp nhịp */
const period = (cycles: number, t: number) => Math.sin((TAU * cycles * t) / LOOP_S)

const RECIPES: Record<Ambience, Recipe> = {
  // Phòng lưu trữ: tiếng ù điện rất nhỏ, không khí phòng, thỉnh thoảng lách tách bụi
  archive: {
    lp: 0.08,
    gen: (t, w, b) => Math.sin(TAU * 50 * t) * 0.025 + b() * 0.35 + (w() > 0.9993 ? w() * 0.6 : 0),
  },
  // Biển khơi (Chương 1): sóng dâng rút theo nhịp 4 giây, gió thổi qua buồm
  sea: {
    lp: 0.12,
    gen: (t, w, b) => {
      const swell = 0.55 + 0.45 * Math.max(0, period(2, t)) ** 2
      const wind = 0.15 + 0.1 * period(1, t + 1.3)
      return b() * swell * 1.1 + w() * wind * 0.25
    },
  },
  // Đêm bão (Chương 2): mưa rào đều, gió giật
  storm: {
    lp: 0.45,
    gen: (t, w, b) => w() * 0.3 + b() * (0.5 + 0.4 * Math.max(0, period(3, t)) ** 3),
  },
  // Phòng làm việc (Chương 3): không khí phòng, đồng hồ tích tắc mỗi giây
  office: {
    lp: 0.2,
    gen: (t, w, b) => b() * 0.2 + ((t % 1) < 0.004 ? w() * 0.5 : 0),
  },
}

/** Dựng một vòng WAV 16-bit mono lặp liền mạch */
function synthLoop(name: Ambience): string {
  const { lp, gen } = RECIPES[name]
  const total = Math.floor((LOOP_S + XFADE_S) * RATE)
  const n = Math.floor(LOOP_S * RATE)
  const x = Math.floor(XFADE_S * RATE)
  const w = white(name.length * 7919)
  let br = 0
  const brown = () => {
    br = Math.max(-1, Math.min(1, br + w() * 0.04)) * 0.998
    return br
  }
  const raw = new Float32Array(total)
  let y = 0
  for (let i = 0; i < total; i++) {
    y += (gen(i / RATE, w, brown) - y) * lp
    raw[i] = y
  }
  // Đuôi (sau giây thứ 8) hòa dần vào đầu vòng: chỗ nối không có tiếng tách
  for (let i = 0; i < x; i++) {
    const k = i / x
    raw[i] = raw[i] * k + raw[n + i] * (1 - k)
  }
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
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, raw[i] * 1.6)) * 32767, true)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

let current: { name: Ambience; howl: Howl } | null = null
let volume = 0.6

function make(name: Ambience): Howl | null {
  if (typeof window === 'undefined' || typeof URL.createObjectURL !== 'function') return null
  const file = AMBIENCE_FILES[name]
  return new Howl(file ? { src: [file], loop: true, volume: 0 } : { src: [synthLoop(name)], format: ['wav'], loop: true, volume: 0 })
}

/** Đổi nền âm (null: tắt dần). Gọi lại với cùng tên thì không làm gì. */
export function setAmbience(name: Ambience | null) {
  if (current?.name === name) return
  const old = current
  if (old) {
    old.howl.fade(old.howl.volume(), 0, FADE_MS)
    old.howl.once('fade', () => old.howl.unload())
  }
  current = null
  if (!name) return
  const howl = make(name)
  if (!howl) return
  current = { name, howl }
  howl.play()
  howl.fade(0, volume * GAIN, FADE_MS)
}

/** Theo thanh âm lượng "Nhạc" trong Cài đặt */
export function setAmbienceVolume(v: number) {
  volume = v
  current?.howl.volume(v * GAIN)
}
