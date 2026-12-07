import { describe, expect, it } from 'vitest'
import { SPEAKER_IDS } from '../contracts/dialogue'
import { voiceKey } from '../systems/voiceKey'
import { voiceLines } from './voiceLines'
import { EXPRESSION_TAGS, VOICE_MODEL, VOICES } from './voices'

describe('lồng tiếng NPC (content/voices.ts, docs/VOICE-PIPELINE.md)', () => {
  it('mã file ổn định, 16 hex, đổi chữ / người nói / biểu cảm thì đổi mã', () => {
    const base = { speaker: 'caiThuyen', expr: 'calm', text: 'Nhổ neo.' } as const
    expect(voiceKey(base)).toMatch(/^[0-9a-f]{16}$/)
    expect(voiceKey(base)).toBe(voiceKey({ ...base }))
    expect(voiceKey({ speaker: 'caiThuyen', text: 'Nhổ neo.' })).toBe(voiceKey(base)) // thiếu expr = calm
    expect(voiceKey({ ...base, text: 'Nhổ neo!' })).not.toBe(voiceKey(base))
    expect(voiceKey({ ...base, speaker: 'narrator' })).not.toBe(voiceKey(base))
    expect(voiceKey({ ...base, expr: 'proud' })).not.toBe(voiceKey(base))
  })

  it('chữ Việt dựng sẵn và tổ hợp (NFC / NFD) ra cùng một mã', () => {
    const text = 'Hoàng Sa, Trường Sa'
    expect(voiceKey({ speaker: 'narrator', text: text.normalize('NFD') })).toBe(voiceKey({ speaker: 'narrator', text: text.normalize('NFC') }))
  })

  it('danh sách lượt thoại cần lồng tiếng: đủ các màn dẫn truyện, không trùng mã', () => {
    const lines = voiceLines()
    expect(lines.length).toBeGreaterThan(15)
    const keys = lines.map(voiceKey)
    expect(new Set(keys).size).toBe(keys.length)
    expect(lines.some((l) => l.speaker === 'caiThuyen')).toBe(true)
    expect(lines.some((l) => l.speaker === 'narrator')).toBe(true)
  })

  it('mọi người nói có cấu hình giọng; người được lồng tiếng có mô tả để tạo giọng', () => {
    for (const id of SPEAKER_IDS) {
      const v = VOICES[id]
      expect(v, id).toBeTruthy()
      if (v.voiced) expect(v.design.length, id).toBeGreaterThan(40)
      expect(v.similarity).toBeGreaterThanOrEqual(0)
      expect(v.similarity).toBeLessThanOrEqual(1)
      expect(v.style).toBeGreaterThanOrEqual(0)
      expect(v.style).toBeLessThanOrEqual(1)
      // eleven_v3 chỉ nhận 3 mức ổn định
      if (VOICE_MODEL.modelId === 'eleven_v3') expect([0, 0.5, 1], id).toContain(v.stability)
    }
    // Người chơi (Thực tập sinh) không bị gán một giọng cố định
    expect(VOICES.intern.voiced).toBe(false)
  })

  it('thẻ cảm xúc là cú pháp ngoặc vuông hoặc rỗng', () => {
    for (const t of Object.values(EXPRESSION_TAGS)) expect(t).toMatch(/^(\[[a-z ]+\])?$/)
  })
})
