// Cài đặt của máy (GDD 6 "Mục Cài đặt"): âm lượng nhạc, hiệu ứng, chất lượng đồ họa, cỡ chữ.
// Lưu theo máy, không theo người chơi. Chế độ Thư thả nằm trong gameStore vì nó thuộc về lượt chơi
// và bị khóa ở chế độ thực nghiệm.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { browserStorage } from './memoryStorage'

export type Quality = 'low' | 'medium' | 'high'
export type FontScale = 1 | 1.125 | 1.25

interface Settings {
  quality: Quality
  musicVolume: number
  sfxVolume: number
  /** Âm lượng giọng nói AI của NPC (systems/voice.ts); 0 là tắt lồng tiếng */
  voiceVolume: number
  fontScale: FontScale
  notebookOpen: boolean
  /** Màn hình vào game đang mở (không lưu: mỗi lần mở game đều qua màn này, ADR-0003) */
  titleOpen: boolean
  setQuality: (q: Quality) => void
  setMusicVolume: (v: number) => void
  setSfxVolume: (v: number) => void
  setVoiceVolume: (v: number) => void
  setFontScale: (f: FontScale) => void
  toggleNotebook: (open?: boolean) => void
  setTitleOpen: (open: boolean) => void
}

/**
 * Chất lượng mặc định theo tên card đồ họa WebGL báo về:
 * card tích hợp hoặc vẽ bằng CPU → thấp (GDD 8: 30 FPS trên Intel UHD);
 * card rời NVIDIA / AMD (máy trình diễn RTX 3060, GDD 15) → cao; còn lại → vừa.
 */
export function qualityForRenderer(name: string): Quality {
  if (/intel|swiftshader|llvmpipe|software/i.test(name)) return 'low'
  if (/nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|amd radeon rx/i.test(name)) return 'high'
  return 'medium'
}

function defaultQuality(): Quality {
  if (typeof document === 'undefined') return 'medium'
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    const name = ext && gl ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    return qualityForRenderer(name)
  } catch {
    return 'medium'
  }
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      quality: defaultQuality(),
      musicVolume: 0.6,
      sfxVolume: 0.8,
      voiceVolume: 0.9,
      fontScale: 1,
      notebookOpen: false,
      titleOpen: true,
      setQuality: (quality) => set({ quality }),
      setMusicVolume: (musicVolume) => set({ musicVolume }),
      setSfxVolume: (sfxVolume) => set({ sfxVolume }),
      setVoiceVolume: (voiceVolume) => set({ voiceVolume }),
      setFontScale: (fontScale) => set({ fontScale }),
      toggleNotebook: (open) => set((s) => ({ notebookOpen: open ?? !s.notebookOpen })),
      setTitleOpen: (titleOpen) => set({ titleOpen }),
    }),
    {
      name: 'htk-settings',
      // v2 (GDD 15): đoán lại chất lượng một lần vì đã có mức "cao" cho card rời
      version: 2,
      migrate: (persisted, version) => {
        const s = (persisted ?? {}) as Partial<Settings>
        return version < 2 ? { ...s, quality: defaultQuality() } : s
      },
      storage: createJSONStorage(browserStorage),
      partialize: ({ notebookOpen: _n, titleOpen: _t, ...rest }) => rest,
    },
  ),
)
