// Dòng nhắc nhiệm vụ theo bước đang làm trong một hoạt động nhiều bước (GDD 6). Không lưu vào save.
// chapters/ đặt bước; ui/hud/Hud.tsx đọc, rơi về content/quests.ts ACTIVITY_QUEST khi không có bước riêng.
import { create } from 'zustand'

interface QuestState {
  /** Dòng nhắc của bước hiện tại, hoặc null để dùng dòng nhắc mặc định của hoạt động */
  step: string | null
  setStep: (step: string | null) => void
}

export const useQuest = create<QuestState>()((set) => ({
  step: null,
  // Không đổi thì giữ nguyên state, khỏi kích hoạt lại các effect đang theo dõi
  setStep: (step) => set((s) => (s.step === step ? s : { step })),
}))
