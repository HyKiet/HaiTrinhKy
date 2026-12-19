// Trạng thái tạm của Màn mở đầu, bước "Khôi phục la bàn" (GDD 4): la bàn đồng 3D trên bàn Phòng Lưu trữ.
// Cảnh 3D (engine3d/diorama/BronzeCompass) đọc và gọi select / attempt; hoạt động (chapters/intro) theo dõi lần sai
// để ghi log và báo lỗi, đủ 3 mảnh thì hoàn thành. Không lưu vào save: tải lại thì đặt lại từ đầu.
import { create } from 'zustand'
import { COMPASS } from '../content/intro'

/** Kết quả một lần đặt mảnh đồng vào khe */
export type CompassAttempt = 'ok' | 'wrong' | null

interface IntroState {
  /** Mảnh đồng đang cầm (id trong COMPASS.items), null: chưa chọn */
  selected: string | null
  /** Khe → mảnh đã khớp */
  placed: Record<string, string>
  /** Lần đặt sai gần nhất (để cảnh 3D cho mảnh bật ra, hoạt động ghi log) */
  wrong: { item: string; slot: string; at: number } | null
  /** Chọn (hoặc bỏ chọn) một mảnh còn nằm trên bàn */
  select: (item: string | null) => void
  /** Đặt mảnh đang cầm vào khe; sai thì mảnh về chỗ cũ */
  attempt: (slot: string) => CompassAttempt
  /** Hải âu làm giúp (Auto-resolve): khớp hết các mảnh còn lại */
  solve: () => void
  reset: () => void
}

/** Đã khớp đủ mọi khe chưa */
export const compassUnlocked = (s: Pick<IntroState, 'placed'>) => COMPASS.slots.every((x) => s.placed[x.id] === x.accepts)

export const useIntro = create<IntroState>((set, get) => ({
  selected: null,
  placed: {},
  wrong: null,
  select: (item) => {
    const s = get()
    if (item !== null && Object.values(s.placed).includes(item)) return
    set({ selected: s.selected === item ? null : item })
  },
  attempt: (slot) => {
    const s = get()
    const def = COMPASS.slots.find((x) => x.id === slot)
    if (!s.selected || !def || s.placed[slot]) return null
    if (def.accepts !== s.selected) {
      set({ selected: null, wrong: { item: s.selected, slot, at: performance.now() } })
      return 'wrong'
    }
    set({ selected: null, placed: { ...s.placed, [slot]: s.selected } })
    return 'ok'
  },
  solve: () => set({ selected: null, placed: Object.fromEntries(COMPASS.slots.map((x) => [x.id, x.accepts])) }),
  reset: () => set({ selected: null, placed: {}, wrong: null }),
}))
