// Lồng tiếng AI cho NPC bằng ElevenLabs (GDD 7 âm thanh; GDD 3 vòng lặp (4) khung thoại chân dung). Dữ liệu, không logic.
// File mp3 được TẠO TRƯỚC bằng `node scripts/voice-gen.mjs` rồi đặt trong public/audio/voice/: lúc chơi game không
// gọi mạng, không cần khóa API, không gửi gì ra ngoài. Câu chưa có file thì khung thoại im lặng như cũ.
// Hướng dẫn tạo giọng và chạy script: docs/VOICE-PIPELINE.md.
//
// Thực tập sinh là nhân vật của người chơi (4 avatar tự chọn, không rõ giới tính) nên mặc định KHÔNG lồng tiếng:
// giọng cố định dễ lệch với avatar đã chọn. Muốn lồng thì đặt `voiced: true` và điền voiceId.
import type { Expression, SpeakerId } from '../contracts/dialogue'

/** Cấu hình giọng ElevenLabs của một người nói */
export interface VoiceDef {
  /** Có lồng tiếng người nói này không */
  voiced: boolean
  /** Voice ID trong ElevenLabs (Voices → bấm giọng → Copy voice ID). Rỗng: chưa tạo giọng, script bỏ qua. */
  voiceId: string
  /** Mô tả để dán vào ElevenLabs Voice Design khi tạo giọng (tiếng Anh cho kết quả ổn định hơn) */
  design: string
  /** 0 = biểu cảm nhiều, 1 = đều đều. eleven_v3 chỉ nhận 0, 0.5 hoặc 1. */
  stability: number
  /** Độ giống giọng gốc, 0..1 */
  similarity: number
  /** Độ cường điệu phong cách, 0..1 (cao thì kịch tính hơn nhưng dễ méo) */
  style: number
}

/** Model và ngôn ngữ dùng khi tạo giọng. eleven_v3 tự nhiên nhất và hiểu thẻ cảm xúc; eleven_flash_v2_5 rẻ bằng nửa. */
export const VOICE_MODEL = {
  modelId: 'eleven_v3',
  languageCode: 'vi',
  /** Định dạng file: mp3 44.1 kHz 128 kbps (~16 KB / giây thoại) */
  outputFormat: 'mp3_44100_128',
}

/**
 * Thẻ cảm xúc chèn trước câu theo biểu cảm của chân dung (chỉ eleven_v3 hiểu; model khác bỏ qua thẻ).
 * Thẻ tiếng Anh trong ngoặc vuông là cú pháp của ElevenLabs, không bị đọc thành tiếng.
 */
export const EXPRESSION_TAGS: Record<Expression, string> = {
  calm: '',
  worried: '[worried]',
  proud: '[proudly]',
  flustered: '[flustered]',
}

/** Âm lượng nhạc nền khi đang có giọng nói (tỉ lệ so với mức người chơi chọn) */
export const MUSIC_DUCK = 0.45

export const VOICES: Record<SpeakerId, VoiceDef> = {
  narrator: {
    voiced: true,
    voiceId: 'W0jiH8QzcSAtHUaeQXDa',
    design:
      'A warm, mature Vietnamese male narrator in his fifties with a standard Northern (Hanoi) accent. Deep, calm and slightly husky, like an old archivist reading from a cherished logbook by lamplight. Unhurried pace, gentle pauses, reverent but never theatrical. Clear studio recording.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.15,
  },
  intern: {
    voiced: false,
    voiceId: '',
    design:
      'A young Vietnamese university student around 21, Gen Z, standard Northern accent. Bright, curious and a little nervous, speaks quickly and casually with natural reactions. Clear studio recording.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.3,
  },
  caiThuyen: {
    voiced: true,
    voiceId: '0BYpq5glkiBv9G8C7hIu',
    design:
      'A weathered Vietnamese sailor and boat captain in his forties with a Central Vietnamese (Quang Ngai) accent. Rough, sun-dried, strong voice used to shouting over wind and waves, but warm and fatherly with apprentices. Speaks firmly and plainly, short sentences, a hint of dry humour. Clear studio recording, no sea noise.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.3,
  },
  kyThuatVien: {
    voiced: true,
    voiceId: '',
    design:
      'A Vietnamese male radio and weather-station technician in his thirties, standard Northern accent. Steady, precise and focused, slightly clipped like someone reading instrument values over a radio, becoming urgent but controlled during a storm. Clear studio recording.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.2,
  },
  chuyenVien: {
    voiced: true,
    voiceId: '',
    design:
      'A Vietnamese female archivist in her forties, standard Northern accent. Composed, articulate and quietly authoritative, like a careful records officer explaining documents. Soft but firm, measured pace. Clear studio recording.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.15,
  },
  khaoSatVien: {
    voiced: true,
    voiceId: '',
    design:
      'A young Vietnamese female marine surveyor around 25, Southern (Saigon) accent. Energetic, confident and friendly, speaks with enthusiasm about maps, data and the sea, natural and modern. Clear studio recording.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.3,
  },
  phanBien: {
    voiced: true,
    voiceId: '',
    design:
      'A Vietnamese-speaking male debate opponent at an international law-of-the-sea forum, in his fifties, neutral standard accent. Polished, formal and coolly confident, speaks like a diplomat making a careful argument; never aggressive or mocking. Clear studio recording.',
    stability: 0.5,
    similarity: 0.75,
    style: 0.2,
  },
}
