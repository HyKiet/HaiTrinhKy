// Hiệu ứng âm thanh tổng hợp bằng Web Audio: chưa cần file âm thanh mà game vẫn có tiếng.
// Khi có file thu thật (public/audio/sfx), chuyển sang playSfx trong audio.ts.
import { useSettings } from '../state/settingsStore'

export type Sfx = 'thud' | 'miss' | 'ok' | 'bad' | 'paper' | 'stamp' | 'wave'

let ctx: AudioContext | null = null
const audio = () => {
  if (typeof AudioContext === 'undefined') return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(
  a: AudioContext,
  out: AudioNode,
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  gain: number,
  slideTo?: number,
) {
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, start)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur)
  g.gain.setValueAtTime(gain, start)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  o.connect(g).connect(out)
  o.start(start)
  o.stop(start + dur + 0.02)
}

function noise(a: AudioContext, out: AudioNode, start: number, dur: number, gain: number, filterFreq: number) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = filterFreq
  const g = a.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(out)
  src.start(start)
}

export function sfx(name: Sfx) {
  const a = audio()
  if (!a) return
  const out = a.createGain()
  out.gain.value = useSettings.getState().sfxVolume
  out.connect(a.destination)
  const t = a.currentTime
  switch (name) {
    case 'thud': // vồ gỗ nện đầu cọc
      tone(a, out, 140, t, 0.22, 'sine', 0.9, 55)
      noise(a, out, t, 0.08, 0.5, 900)
      break
    case 'miss':
      tone(a, out, 120, t, 0.18, 'triangle', 0.5, 80)
      noise(a, out, t, 0.12, 0.25, 500)
      break
    case 'ok':
      tone(a, out, 660, t, 0.18, 'triangle', 0.35)
      tone(a, out, 990, t + 0.09, 0.28, 'triangle', 0.3)
      break
    case 'bad':
      tone(a, out, 180, t, 0.25, 'square', 0.12, 120)
      break
    case 'paper':
      noise(a, out, t, 0.22, 0.25, 3000)
      break
    case 'stamp': // đóng dấu triện
      tone(a, out, 90, t, 0.15, 'sine', 0.8, 50)
      noise(a, out, t, 0.05, 0.6, 2000)
      tone(a, out, 880, t + 0.12, 0.35, 'sine', 0.2)
      break
    case 'wave':
      noise(a, out, t, 1.6, 0.35, 600)
      break
  }
}
