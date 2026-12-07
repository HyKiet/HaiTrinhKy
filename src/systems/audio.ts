// Âm thanh: nhạc nền mỗi màn và hiệu ứng ngắn (GDD 7). File đặt trong public/audio/.
// Nhạc nền chuyển màn thì tắt dần bản cũ, bật dần bản mới. Âm lượng nhạc và hiệu ứng chỉnh riêng (GDD 6).
import { Howl } from 'howler'
import { useSettings } from '../state/settingsStore'

const sfxCache = new Map<string, Howl>()
let music: Howl | null = null
let musicSrc = ''
let musicVolume = 0.6
/** Hệ số hạ nhạc khi NPC đang nói (systems/voice.ts); 1 = không hạ */
let duck = 1

export function setMusicVolume(v: number) {
  musicVolume = v
  music?.volume(v * duck)
}

/** Hạ nhạc nền xuống `factor` × mức người chơi chọn (giọng nói đang phát), 1 là trả lại; chuyển mượt 250 ms */
export function duckMusic(factor: number) {
  if (factor === duck) return
  duck = factor
  if (music) music.fade(music.volume(), musicVolume * duck, 250)
}

export function playSfx(name: string) {
  let s = sfxCache.get(name)
  if (!s) {
    s = new Howl({ src: [`/audio/sfx/${name}.webm`, `/audio/sfx/${name}.mp3`] })
    sfxCache.set(name, s)
  }
  s.volume(useSettings.getState().sfxVolume)
  s.play()
}

export function playMusic(name: string, fadeMs = 1500) {
  const src = `/audio/music/${name}`
  if (src === musicSrc) return
  const old = music
  if (old) {
    old.fade(old.volume(), 0, fadeMs)
    old.once('fade', () => old.unload())
  }
  musicSrc = src
  music = new Howl({ src: [`${src}.webm`, `${src}.mp3`], loop: true, volume: 0 })
  music.play()
  music.fade(0, musicVolume * duck, fadeMs)
}
