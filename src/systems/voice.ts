// Phát giọng nói AI của NPC (content/voices.ts, docs/VOICE-PIPELINE.md). File mp3 tạo sẵn trong public/audio/voice/,
// danh sách file ở public/audio/voice/manifest.json. Lượt thoại không có file thì im lặng; chưa có manifest
// (chưa chạy script tạo giọng) thì cả game im lặng như trước. Không gọi mạng ra ngoài, không cần khóa API.
import { Howl } from 'howler'
import type { DialogueLine } from '../contracts/dialogue'
import { MUSIC_DUCK, VOICES } from '../content/voices'
import { useSettings } from '../state/settingsStore'
import { duckMusic } from './audio'
import { voiceKey } from './voiceKey'

const BASE = '/audio/voice'

/** Nội dung manifest.json do scripts/voice-gen.mjs ghi */
export interface VoiceManifest {
  version: 1
  /** mã lượt thoại (systems/voiceKey.ts) → tên file trong public/audio/voice/ */
  lines: Record<string, string>
}

let manifest: Promise<Record<string, string>> | null = null
let current: Howl | null = null
/** Lượt đang được yêu cầu phát: manifest tải chậm thì lượt cũ đã bị thay không được phát nữa */
let token = 0

function loadManifest(): Promise<Record<string, string>> {
  manifest ??= fetch(`${BASE}/manifest.json`)
    .then((r) => (r.ok ? (r.json() as Promise<VoiceManifest>) : null))
    .then((m) => (m && typeof m.lines === 'object' ? m.lines : {}))
    // Vite dev trả index.html cho file chưa có: không phải JSON, coi như chưa có giọng
    .catch(() => ({}))
  return manifest
}

/** Dừng giọng đang nói (sang lượt, bỏ qua, đóng khung thoại) */
export function stopVoice() {
  token++
  if (current) {
    const h = current
    current = null
    h.fade(h.volume(), 0, 120)
    h.once('fade', () => h.unload())
  }
  duckMusic(1)
}

/**
 * Nói một lượt thoại nếu người nói được lồng tiếng và có file; trả về ngay, không chờ tải. Trả về hàm dừng CHỈ lượt
 * này: khung thoại cũ còn đang mờ dần khi lượt mới đã nói thì không cắt nhầm giọng của lượt mới.
 */
export function playVoice(line: DialogueLine): () => void {
  stopVoice()
  const my = token
  const stop = () => {
    if (my === token) stopVoice()
  }
  const volume = useSettings.getState().voiceVolume
  if (volume <= 0 || !VOICES[line.speaker]?.voiced) return stop
  void loadManifest().then((lines) => {
    const file = lines[voiceKey(line)]
    if (!file || my !== token) return
    const h = new Howl({ src: [`${BASE}/${file}`], volume, html5: false })
    current = h
    h.once('play', () => {
      if (my === token) duckMusic(MUSIC_DUCK)
    })
    h.once('end', () => {
      if (current !== h) return
      current = null
      duckMusic(1)
      h.unload()
    })
    h.once('loaderror', () => {
      if (current === h) stopVoice()
    })
    h.play()
  })
  return stop
}
