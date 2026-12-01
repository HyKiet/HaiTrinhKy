// Trạng thái riêng của Chương 1, hoạt động B "Dựng mốc Hoàng Sa" (GDD 4): cận cảnh 3/4 cồn cát Hoàng Sa năm 1836.
//   1. Gặp Chánh đội trưởng ở trại, Cai thuyền giảng chỉ dụ năm 1833 qua khung thoại
//   2. Đặt miếu, dựng bia đá (ghi chép vào Sổ, mở Thẻ Di Sản), trồng cây quanh miếu (1835)
//   3. Ghép chữ khắc lên cọc (mỗi ô là một yếu tố chứng minh chủ quyền: thời điểm, người đại diện, mệnh lệnh)
//   4. Đóng đủ 10 cọc mốc (canh nhịp nện vồ) trước khi nước dâng
//   5. Ra ghe bầu để về. Thiếu cây: tàu buôn mắc cạn, quay lại trồng bù (GDD 1B: hậu quả hiện ngay, làm bù tại chỗ)
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { NOTES, TREES } from '../content/ch1Island'
import { SESSION } from '../systems/session'
import { useCloseup } from './closeupStore'
import { useGame } from './gameStore'
import { browserStorage } from './memoryStorage'

export const STAKES = 10
export const MARKERS_ACTIVITY = 'ch1.markers' as const
/** Ghi chép bắt buộc trước khi rời đảo */
export const REQUIRED_NOTES = ['mieu', 'bia'] as const
/** Công trình người chơi tự đặt (GDD 1B: đặt miếu, dựng bia đá) */
export type Structure = 'mieu' | 'bia'

/** Bảng đang mở trên đảo (người chơi đứng yên khi bảng mở) */
export type Ch1Overlay = 'order' | 'inscription' | 'hammer' | 'aground' | 'leave' | null

interface Ch1State {
  ordered: boolean
  inscribed: boolean
  inscriptionMistakes: number
  planted: number[]
  /** Cây đã trồng (số thứ tự chỗ trồng) */
  trees: number[]
  goodHits: number
  totalHits: number
  /** Ghi chép hiện vật đã ghi vào Sổ (id trong content/ch1Island.ts NOTES) */
  recorded: string[]
  /** Miếu, bia đã đặt lên đảo */
  placed: Structure[]
  /** Nước đang dâng: 0 vừa rút, 1 sắp tràn (không lưu; IslandActivity đếm, cảnh 3D nâng mặt nước) */
  tide: number
  /** Đã từng gặp hậu quả tàu mắc cạn */
  aground: boolean
  overlay: Ch1Overlay
  hammerSlot: number | null
  hammerDepth: number

  openOverlay: (o: Ch1Overlay) => void
  receiveOrder: () => void
  /** Đặt miếu / dựng bia (sau khi nhận chỉ dụ) */
  place: (s: Structure) => void
  setTide: (t: number) => void
  /** Ô khắc sai: ghi attempt_fail theo từng ô để biết người chơi hiểu sai yếu tố nào */
  inscriptionWrong: (blankIds: string[]) => void
  finishInscription: () => void
  startHammer: (slot: number) => void
  hit: (good: boolean) => void
  plantTree: (slot: number) => void
  record: (noteId: string) => void
  /** Bấm ghe bầu: đủ việc thì rời đảo; thiếu cây thì xem hậu quả tàu mắc cạn */
  tryLeave: () => 'leave' | 'aground' | 'not-ready'
  /** Nước dâng mà chưa xong việc: tính một lần sai, nước rút rồi làm tiếp (không thua) */
  tideRose: () => void
  /** Hết cảnh rời đảo: hoàn thành hoạt động 1B */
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
  trees: [] as number[],
  goodHits: 0,
  totalHits: 0,
  recorded: [] as string[],
  placed: [] as Structure[],
  tide: 0,
  aground: false,
  overlay: null as Ch1Overlay,
  hammerSlot: null as number | null,
  hammerDepth: 0,
}

const game = () => useGame.getState()

/** Đủ việc bắt buộc trừ cây (cọc, khắc chữ, ghi chép) */
export const ch1CoreDone = (s: Pick<Ch1State, 'inscribed' | 'planted' | 'recorded'>) =>
  s.inscribed && s.planted.length === STAKES && REQUIRED_NOTES.every((n) => s.recorded.includes(n))

export const ch1AllDone = (s: Pick<Ch1State, 'inscribed' | 'planted' | 'recorded' | 'trees'>) => ch1CoreDone(s) && s.trees.length >= TREES

export const useCh1 = create<Ch1State>()(
  persist(
    (set, get) => ({
      ...initial,

      openOverlay: (overlay) => set({ overlay }),

      receiveOrder: () => {
        get().record('trai')
        set({ ordered: true, overlay: null })
      },

      place: (s) => {
        if (!get().ordered || get().placed.includes(s)) return
        set((st) => ({ placed: [...st.placed, s] }))
      },

      setTide: (tide) => set((s) => (s.tide === tide ? s : { tide })),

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

      plantTree: (slot) => {
        const s = get()
        if (!s.ordered || s.trees.includes(slot) || s.trees.length >= TREES) return
        set({ trees: [...s.trees, slot] })
      },

      record: (noteId) => {
        if (get().recorded.includes(noteId)) return
        const card = NOTES[noteId]?.card
        if (card) game().unlockCard(card)
        set((s) => ({ recorded: [...s.recorded, noteId] }))
      },

      tryLeave: () => {
        const s = get()
        if (!ch1CoreDone(s)) return 'not-ready'
        if (s.trees.length < TREES) {
          game().failAttempt(MARKERS_ACTIVITY, 'skip-trees')
          set({ aground: true, overlay: 'aground' })
          return 'aground'
        }
        set({ overlay: 'leave' })
        return 'leave'
      },

      tideRose: () => {
        set({ tide: 0 })
        if (ch1AllDone(get())) return
        game().failAttempt(MARKERS_ACTIVITY, 'tide')
      },

      leave: () => {
        if (!ch1AllDone(get())) return
        game().completeActivity({ activityId: MARKERS_ACTIVITY })
        set({ overlay: null })
        useCloseup.getState().setView('map')
      },

      reset: () => set({ ...initial }),

      devFinish: () =>
        set({
          ...initial,
          ordered: true,
          inscribed: true,
          planted: Array.from({ length: STAKES }, (_, i) => i + 1),
          trees: Array.from({ length: TREES }, (_, i) => i + 1),
          recorded: ['trai', 'khac', 'mieu', 'bia'],
          placed: ['mieu', 'bia'],
        }),
    }),
    {
      name: `${SESSION.saveKey}:ch1`,
      version: 4,
      storage: createJSONStorage(browserStorage),
      // Không lưu trạng thái đang diễn ra (bảng đang mở, cọc đang đóng): tải lại thì làm lại bước đó
      partialize: ({ overlay: _o, hammerSlot: _h, hammerDepth: _d, tide: _t, ...rest }) => rest,
      // Bản lưu cũ (góc nhìn thứ nhất): miếu, bia đã ghi chép thì coi như đã đặt
      migrate: (old) => {
        const o = old as Partial<Ch1State>
        const recorded = o.recorded ?? []
        return {
          ...initial,
          ...o,
          trees: o.trees ?? [],
          placed: o.placed ?? (['mieu', 'bia'] as Structure[]).filter((s) => recorded.includes(s)),
        }
      },
    },
  ),
)
