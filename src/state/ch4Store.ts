// Trạng thái riêng của Chương 4: tiến độ cận cảnh đảo xanh 4D (GDD 4 Chương 4D). Cảnh 3D (scenes3d/Ch4Island.tsx) và
// bảng 2D (chapters/ch4 GreenIsland) cùng đọc. Không lưu vào save: vào lại hoạt động thì làm lại từ đầu.
import { create } from 'zustand'

/** Tiến độ trên đảo Trường Sa 2026 */
export interface IslandState {
  /** Vật đã đặt / việc đã làm trên đảo, theo id công trình sa bàn (structures.tsx): 'vuon-rau', 'tuabin', 'tuabin-2', 'bang-vuong-1'…, 'dk1' */
  placed: string[]
  /** Lúc nhìn về nhà giàn DK1 (Date.now(), 0 = chưa): máy quay lướt ra khơi một lúc */
  lookAt: number
  /** Bàn số hóa đang mở (bảng 2D cạnh phải) */
  desk: boolean
  /** Đã quét 3D xong vỏ tàu */
  scanned: boolean
  /** Các cuộn sắc bằng đã mở (chỉ số 0 …) */
  decrees: number[]
}

const START: IslandState = { placed: [], lookAt: 0, desk: false, scanned: false, decrees: [] }

interface Ch4State {
  island: IslandState
  /** Đặt một vật / làm một việc trên đảo; 'dk1' là nhìn về nhà giàn */
  place: (id: string) => void
  openDesk: () => void
  finishScan: () => void
  openDecree: (i: number) => void
  resetIsland: () => void
}

export const useCh4 = create<Ch4State>()((set) => ({
  island: START,
  place: (id) =>
    set((s) =>
      s.island.placed.includes(id)
        ? s
        : { island: { ...s.island, placed: [...s.island.placed, id], lookAt: id === 'dk1' ? Date.now() : s.island.lookAt } },
    ),
  openDesk: () => set((s) => (s.island.desk ? s : { island: { ...s.island, desk: true } })),
  finishScan: () => set((s) => (s.island.scanned ? s : { island: { ...s.island, scanned: true } })),
  openDecree: (i) => set((s) => (s.island.decrees.includes(i) ? s : { island: { ...s.island, decrees: [...s.island.decrees, i] } })),
  resetIsland: () => set({ island: START }),
}))
