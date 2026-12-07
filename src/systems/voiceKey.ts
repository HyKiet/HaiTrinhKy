// Tên file giọng nói của một lượt thoại (docs/VOICE-PIPELINE.md). Dùng chung cho game (systems/voice.ts) và
// script tạo giọng (scripts/voice-gen.mjs): sửa chữ, đổi người nói hay biểu cảm thì tên đổi theo, file cũ thành
// file mồ côi và script báo để tạo lại.
import type { DialogueLine } from '../contracts/dialogue'

/** FNV-1a 32 bit với hạt giống cho trước, trên các đơn vị UTF-16 của chuỗi */
function fnv1a(s: string, seed: number): number {
  let h = seed >>> 0
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

/**
 * Mã 16 ký tự hex của một lượt thoại, từ người nói + biểu cảm + chữ (đã chuẩn hóa NFC để chữ Việt gõ bằng bộ gõ
 * khác nhau vẫn ra cùng mã).
 */
export function voiceKey(line: Pick<DialogueLine, 'speaker' | 'expr' | 'text'>): string {
  const s = `${line.speaker}|${line.expr ?? 'calm'}|${line.text.normalize('NFC').trim()}`
  const hex = (n: number) => n.toString(16).padStart(8, '0')
  return hex(fnv1a(s, 0x811c9dc5)) + hex(fnv1a(s, 0x050c5d1f))
}
