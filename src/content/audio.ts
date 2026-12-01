// Nhạc nền và nền âm theo màn (GDD 7 "Âm thanh": 6 bản nhạc cho 6 màn, âm thanh môi trường theo cảnh).
// Dữ liệu, không logic. Có file thật thì đặt vào public/audio/ rồi khai báo ở đây; chưa có thì:
// - nhạc: không phát (tránh tải file không tồn tại)
// - nền âm: systems/ambience.ts tự tổng hợp trong máy
import type { SceneId } from '../contracts/ids'

export type Ambience = 'archive' | 'sea' | 'storm' | 'office'

/** Nền âm của từng màn (màn hình vào game dùng 'archive') */
export const SCENE_AMBIENCE: Record<SceneId, Ambience> = {
  intro: 'archive',
  ch1: 'sea',
  ch2: 'storm',
  ch3: 'office',
  ch4: 'sea',
  outro: 'archive',
}

/** File nền âm thu thật, ví dụ { sea: '/audio/ambience/sea.webm' } */
export const AMBIENCE_FILES: Partial<Record<Ambience, string>> = {}

/**
 * Nhạc nền lofi + nhạc cụ dân tộc của từng màn (tên file trong public/audio/music/, không đuôi; systems/audio.ts thử
 * .webm rồi .mp3). Để trống tới khi có bản nhạc, ví dụ { intro: 'mo-dau', ch1: 'chuong-1' }.
 */
export const SCENE_MUSIC: Partial<Record<SceneId, string>> = {}
