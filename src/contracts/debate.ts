// Dữ liệu của một vòng đấu trí thẻ bài (GDD 4: Chương 2C, Chương 4C). Dùng chung cho engine phản biện.

/** GDD 4C: thẻ gắn nhãn "Căn cứ lịch sử" hoặc "Căn cứ pháp lý". */
export type DebateBasis = 'history' | 'legal'

export interface DebateOption {
  id: string
  basis: DebateBasis
  text: string
  correct: boolean
  /** Giải thích ngắn (tối đa 2 câu, GDD 5) khi chọn sai */
  why?: string
  /** Nhãn thay cho "Căn cứ lịch sử / pháp lý" (ví dụ "Giấy tờ trong hộp") */
  tag?: string
  /** Thẻ đúng nhưng yếu: vẫn bác được, tính một lần sai (2C: kể theo trí nhớ) */
  weak?: boolean
}

export interface DebateRound {
  claim: string
  options: DebateOption[]
  /** Lời đáp hiện ra khi bác thành công */
  reply?: string
}
