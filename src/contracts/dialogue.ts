// Hợp đồng hệ thống đối thoại qua chân dung NPC 2D (GDD 3 vòng lặp (4), GDD 7 "Hệ thống chân dung NPC 2D", GDD 10).
// Dữ liệu nhân vật ở content/characters.ts, ai nói lời dẫn hoạt động nào ở content/dialogues.ts (ADR-0002).

/**
 * Người nói. Sáu nhân vật theo GDD 10 "Bộ chân dung NPC 2D biểu cảm", cộng `narrator`: lời dẫn của Sổ Hải Trình,
 * hiện không kèm chân dung.
 */
export const SPEAKER_IDS = ['narrator', 'intern', 'caiThuyen', 'kyThuatVien', 'chuyenVien', 'khaoSatVien', 'phanBien'] as const
export type SpeakerId = (typeof SPEAKER_IDS)[number]

/**
 * Biểu cảm của chân dung (GDD 7: bình tĩnh, lo lắng/khẩn trương, tự hào).
 * `flustered` (lúng túng) chỉ dành cho Đại diện phản biện khi bị bác trúng ở 4C (GDD 4 Chương 4C).
 */
export const EXPRESSIONS = ['calm', 'worried', 'proud', 'flustered'] as const
export type Expression = (typeof EXPRESSIONS)[number]

/** Một lượt thoại. Tối đa 40 từ (GDD 4 "Quy chuẩn văn phong", GDD 6). */
export interface DialogueLine {
  speaker: SpeakerId
  /** Mặc định `calm` */
  expr?: Expression
  text: string
}

/** Nhân vật có chân dung (mọi người nói trừ `narrator`). */
export interface CharacterDef {
  id: SpeakerId
  /** Tên hiện trên khung thoại */
  name: string
  /** Dòng phụ dưới tên, ví dụ thời kỳ */
  title: string
  /** Nhân vật hư cấu được chú thích rõ (GDD 2 "Trung thực và trang trọng") */
  fictional: boolean
  /** Biểu cảm có tranh; biểu cảm khác rơi về `calm` */
  expressions: Expression[]
  /** Màu nhấn của chân dung tạm và viền tên (hex) */
  accent: string
  /** Đứng bên phải khung thoại (phía đối đáp ở 4C); mặc định bên trái */
  right?: boolean
}
