// Trạng thái riêng của Chương 3: giấy giả nào đã lọt qua băng chuyền 3A (GDD 4: lọt giấy giả thì bước dựng bia 3B báo lỗi).
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { SESSION } from '../systems/session'
import { browserStorage } from './memoryStorage'

interface Ch3State {
  /** id công văn giả đã được duyệt nhầm ở 3A */
  leaked: string[]
  /** Đã sửa lại giấy tờ tại hiện trường dựng bia */
  fixed: boolean
  leak: (id: string) => void
  fix: () => void
  reset: () => void
}

export const useCh3 = create<Ch3State>()(
  persist(
    (set) => ({
      leaked: [],
      fixed: false,
      leak: (id) => set((s) => (s.leaked.includes(id) ? s : { leaked: [...s.leaked, id] })),
      fix: () => set({ fixed: true }),
      reset: () => set({ leaked: [], fixed: false }),
    }),
    { name: `${SESSION.saveKey}:ch3`, version: 1, storage: createJSONStorage(browserStorage) },
  ),
)
