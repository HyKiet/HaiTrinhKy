// Trạng thái riêng của Chương 1, hoạt động B "Dựng mốc Hoàng Sa" (GDD 4): khoảnh khắc đặt chân trên đảo năm 1836.
//   1. Tới trại nhận lệnh của Chánh đội trưởng Phạm Hữu Nhật
//   2. Ghép chữ khắc lên cọc (mỗi ô là một yếu tố chứng minh chủ quyền: thời điểm, người đại diện, mệnh lệnh)
//   3. Hạ đủ 10 cọc mốc (canh nhịp nện vồ)
//   4. Ghi chép miếu và bia đá vào Sổ (mở Thẻ Di Sản)
//   5. Ra ghe bầu để về
// TODO(gameplay): GDD 1B còn "trồng cây xanh trước khi nước dâng" và hậu quả "bỏ trồng cây thì tàu mắc cạn".
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { EVIDENCE } from '../content/ch1'
import { SESSION } from '../systems/session'
import { useFp } from './fpStore'
import { useGame } from './gameStore'
import { browserStorage } from './memoryStorage'

export const STAKES = 10
export const MARKERS_ACTIVITY = 'ch1.markers' as const
/** Ghi chép bắt buộc trước khi rời đảo */
export const REQUIRED_NOTES = ['mieu', 'bia'] as const

/** Bảng đang mở trên đảo (người chơi đứng yên khi bảng mở) */
export type Ch1Overlay = 'order' | 'inscription' | 'hammer' | 'leave' | null

interface Ch1State {
  ordered: boolean
  inscribed: boolean
  inscriptionMistakes: number
  planted: number[]
  goodHits: number
  totalHits: number
  /** Ghi chép hiện vật đã ghi vào Sổ (id trong content/ch1.ts EVIDENCE) */
  recorded: string[]
  overlay: Ch1Overlay
  hammerSlot: number | null
  hammerDepth: number

  openOverlay: (o: Ch1Overlay) => void
  receiveOrder: () => void
  /** Ô khắc sai: ghi attempt_fail theo từng ô để biết người chơi hiểu sai yếu tố nào */
  inscriptionWrong: (blankIds: string[]) => void
  finishInscription: () => void
  startHammer: (slot: number) => void
  hit: (good: boolean) => void
  record: (noteId: string) => void
  /** Lên ghe bầu về: hoàn thành hoạt động 1B */
  leave: () => void
  reset: () => void
  /** Bản dev: điền sẵn như đã làm xong mọi việc trên đảo, chỉ còn rời đảo */
  devFinish: () => void
}

const initial = {
  ordered: false,
  inscribed: false,
  inscriptionMistakes: 0,
  planted: [] as number[],
  goodHits: 0,
  totalHits: 0,
  recorded: [] as string[],
  overlay: null as Ch1Overlay,
  hammerSlot: null as number | null,
  hammerDepth: 0,
}

const game = () => useGame.getState()

export const ch1AllDone = (s: Pick<Ch1State, 'inscribed' | 'planted' | 'recorded'>) =>
  s.inscribed && s.planted.length === STAKES && REQUIRED_NOTES.every((n) => s.recorded.includes(n))

export const useCh1 = create<Ch1State>()(
  persist(
    (set, get) => ({
      ...initial,

      openOverlay: (overlay) => {
        useFp.getState().setGoal(null)
        set({ overlay })
      },

      receiveOrder: () => {
        get().record('trai')
        set({ ordered: true, overlay: 'inscription' })
      },

      inscriptionWrong: (blankIds) => {
        for (const b of blankIds) game().failAttempt(MARKERS_ACTIVITY, `inscription:${b}`)
        set((s) => ({ inscriptionMistakes: s.inscriptionMistakes + blankIds.length }))
      },

      finishInscription: () => {
        get().record('khac')
        set({ inscribed: true, overlay: null })
      },

      startHammer: (slot) => {
        const s = get()
        if (!s.inscribed || s.planted.includes(slot)) return
        useFp.getState().setGoal(null)
        set({ overlay: 'hammer', hammerSlot: slot, hammerDepth: 0 })
      },

      hit: (good) => {
        const s = get()
        if (s.hammerSlot === null) return
        const depth = Math.min(1, s.hammerDepth + (good ? 1 / 3 : 1 / 6) + 1e-6)
        const done = depth >= 1
        set({
          hammerDepth: depth,
          goodHits: s.goodHits + (good ? 1 : 0),
          totalHits: s.totalHits + 1,
          planted: done ? [...s.planted, s.hammerSlot] : s.planted,
          ...(done ? { overlay: null, hammerSlot: null } : {}),
        })
      },

      record: (noteId) => {
        if (get().recorded.includes(noteId)) return
        const card = EVIDENCE[noteId]?.card
        if (card) game().unlockCard(card)
        set((s) => ({ recorded: [...s.recorded, noteId] }))
      },

      leave: () => {
        const s = get()
        if (!ch1AllDone(s)) return
        game().completeActivity({ activityId: MARKERS_ACTIVITY })
        set({ overlay: null })
        useFp.getState().setView('map')
      },

      reset: () => set({ ...initial }),

      devFinish: () =>
        set({
          ...initial,
          ordered: true,
          inscribed: true,
          planted: Array.from({ length: STAKES }, (_, i) => i + 1),
          recorded: ['trai', 'khac', 'mieu', 'bia'],
        }),
    }),
    {
      name: `${SESSION.saveKey}:ch1`,
      version: 2,
      storage: createJSONStorage(browserStorage),
      // Không lưu trạng thái đang diễn ra (bảng đang mở, cọc đang đóng): tải lại thì làm lại bước đó
      partialize: ({ overlay: _o, hammerSlot: _h, hammerDepth: _d, ...rest }) => rest,
    },
  ),
)
