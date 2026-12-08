// Trạng thái riêng của Chương 2, hoạt động B "Đêm bão" (GDD 4 Chương 2B): bảng máy phát + điện đài (chapters/ch2) ghi,
// cảnh cận cảnh trạm 48860 (scenes3d/Ch2Station.tsx) đọc để đèn trong trạm sáng theo điện, sóng vô tuyến tỏa ra khi
// phát bản tin và tàu ngoài khơi đi tìm chỗ trú. Không lưu vào save: vào lại hoạt động thì làm lại từ đầu.
import { create } from 'zustand'

interface Ch2State {
  /** Bảng máy phát + điện đài đã mở (Kỹ thuật viên nói lời dẫn xong), đồng hồ bản tin bắt đầu chạy */
  consoleOpen: boolean
  /** Điện máy phát, 0–100 */
  power: number
  /** Số bản tin đã phát (tàu thứ i đã nhận cảnh báo khi i < sent) */
  sent: number
  /** Lúc phát bản tin gần nhất, performance.now() */
  sentAt: number
  /** Lúc mất điện / phát hụt gần nhất (đèn trong trạm chập chờn), performance.now() */
  failAt: number
  openConsole: () => void
  setPower: (power: number) => void
  send: () => void
  fail: () => void
  reset: () => void
}

const INITIAL = { consoleOpen: false, power: 70, sent: 0, sentAt: 0, failAt: 0 }

export const useCh2 = create<Ch2State>()((set) => ({
  ...INITIAL,
  openConsole: () => set((s) => (s.consoleOpen ? s : { consoleOpen: true })),
  setPower: (power) => set((s) => (s.power === power ? s : { power })),
  send: () => set((s) => ({ sent: s.sent + 1, sentAt: performance.now() })),
  fail: () => set({ failAt: performance.now() }),
  reset: () => set(INITIAL),
}))
