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
}

export interface DebateRound {
  claim: string
  options: DebateOption[]
}
