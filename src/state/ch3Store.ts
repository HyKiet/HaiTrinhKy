// Trạng thái riêng của Chương 3: giấy giả nào đã lọt qua băng chuyền 3A (GDD 4: lọt giấy giả thì bước dựng bia 3B báo lỗi),
// và tiến độ cận cảnh dựng bia 3B (cảnh 3D scenes3d/Ch3Stele.tsx và bảng 2D chapters/ch3 Stele cùng đọc).
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { SESSION } from '../systems/session'
import { browserStorage } from './memoryStorage'

/** Số nhát nện trúng để bia lún chắc xuống bệ (dùng lại nhịp đóng cọc của Chương 1, GDD 4 Chương 3) */
export const STELE_HITS = 3

/** Tiến độ dựng bia 1956 trong cận cảnh 3B. Không lưu vào save: vào lại hoạt động thì làm lại từ đầu. */
export interface SteleState {
  /** Bia chủ quyền đã đứng trên bệ đá */
  placed: boolean
  /** Đã đóng con dấu xác nhận lên bệ */
  sealed: boolean
  /** Số nhát nện trúng nhịp (0 … STELE_HITS) */
  hits: number
  /** Hồ sơ còn tờ giả lọt lưới chưa sửa: bia thả lên bệ không đứng được (bảng 2D đặt theo ch3Store.leaked) */
  blocked: boolean
  /** Lúc bia thả lên bệ mà không đứng được (Date.now(), 0 = chưa): cảnh 3D cho bia chao rồi đổ về, Chuyên viên cảnh báo */
  refusedAt: number
}

const STELE_START: SteleState = { placed: false, sealed: false, hits: 0, blocked: false, refusedAt: 0 }

interface Ch3State {
  /** id công văn giả đã được duyệt nhầm ở 3A */
  leaked: string[]
  /** Đã sửa lại giấy tờ tại hiện trường dựng bia */
  fixed: boolean
  stele: SteleState
  leak: (id: string) => void
  fix: () => void
  reset: () => void
  setSteleBlocked: (blocked: boolean) => void
  /** Thả bia lên bệ: hồ sơ sạch thì bia đứng, còn tờ giả thì bia không đứng được */
  placeStele: () => 'placed' | 'refused'
  /** Thả con dấu xác nhận lên bệ (sau khi bia đã đứng) */
  sealStele: () => void
  /** Một nhát nện trúng nhịp */
  hitStele: () => void
  resetStele: () => void
}

export const useCh3 = create<Ch3State>()(
  persist(
    (set, get) => ({
      leaked: [],
      fixed: false,
      stele: STELE_START,
      leak: (id) => set((s) => (s.leaked.includes(id) ? s : { leaked: [...s.leaked, id] })),
      fix: () => set((s) => ({ fixed: true, stele: { ...s.stele, blocked: false } })),
      reset: () => set({ leaked: [], fixed: false, stele: STELE_START }),
      setSteleBlocked: (blocked) => set((s) => (s.stele.blocked === blocked ? s : { stele: { ...s.stele, blocked } })),
      placeStele: () => {
        const s = get().stele
        if (s.placed) return 'placed'
        if (s.blocked) {
          set({ stele: { ...s, refusedAt: Date.now() } })
          return 'refused'
        }
        set({ stele: { ...s, placed: true } })
        return 'placed'
      },
      sealStele: () => set((s) => (s.stele.placed && !s.stele.sealed ? { stele: { ...s.stele, sealed: true } } : s)),
      hitStele: () => set((s) => (s.stele.sealed ? { stele: { ...s.stele, hits: Math.min(STELE_HITS, s.stele.hits + 1) } } : s)),
      resetStele: () => set({ stele: STELE_START }),
    }),
    {
      name: `${SESSION.saveKey}:ch3`,
      version: 1,
      storage: createJSONStorage(browserStorage),
      // Chỉ lưu kết quả 3A; tiến độ cận cảnh 3B là trạng thái tạm
      partialize: (s) => ({ leaked: s.leaked, fixed: s.fixed }),
    },
  ),
)
