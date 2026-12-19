// Trạng thái giao diện của khoảnh khắc cận cảnh 3/4 (GDD 3 "Khoảnh khắc cận cảnh & mặt cắt"; ADR-0002) và khung
// nhìn hiện tại. Không lưu vào save. Khi có trang ghi chép đang mở (note), đồng hồ gợi ý tạm dừng (systems/useIdleHint.ts).
import { create } from 'zustand'

/** map = sa bàn (màn chính của mỗi chương), closeup = khoảnh khắc cận cảnh 3/4 */
export type View = 'closeup' | 'map'

/** Trang ghi chép mở ra khi xem một hiện vật; "Ghi vào Sổ Hải Trình" mở Thẻ Di Sản. */
export interface Note {
  title: string
  source?: string
  text: string
  /** Đã ghi vào Sổ chưa; undefined = trang chỉ để đọc, không có nút ghi */
  recorded?: boolean
  /** "Ghi vào Sổ Hải Trình" (GDD 3: ghi chép hiện vật để mở Thẻ Di Sản) */
  onRecord?: () => void
}

/** Một dòng trong danh sách việc cần làm của khoảnh khắc cận cảnh. */
export interface Task {
  label: string
  done: boolean
  progress?: string
}

/** Dụng cụ nhân vật người chơi đang cầm: vồ gỗ (đóng cọc), cuốc (trồng cây) */
export type Tool = 'vo' | 'cuoc'

interface CloseupState {
  view: View
  /** Nhiệm vụ đang hiện trên HUD; null thì dùng nhiệm vụ mặc định của màn */
  quest: string | null
  toast: { text: string; id: number } | null
  tasks: Task[] | null
  note: Note | null
  /** Đã đọc hướng dẫn điều khiển cận cảnh (nhấp chỗ phát sáng, kéo chuột phải để xoay) */
  hintSeen: boolean
  /** Lúc rung máy quay gần nhất (đóng cọc), performance.now() */
  kickAt: number
  /** Dụng cụ đang cầm (null: tay không) */
  tool: Tool | null
  /** Lúc bắt đầu nhát vung gần nhất (cuốc đất), performance.now(); nhát vồ dùng kickAt */
  swingAt: number
  setView: (v: View) => void
  setQuest: (q: string | null) => void
  showToast: (text: string) => void
  setTasks: (t: Task[] | null) => void
  openNote: (n: Note | null) => void
  dismissHint: () => void
  kick: () => void
  setTool: (t: Tool | null) => void
  swing: () => void
}

export const useCloseup = create<CloseupState>()((set) => ({
  view: 'map',
  quest: null,
  toast: null,
  tasks: null,
  note: null,
  hintSeen: false,
  kickAt: 0,
  tool: null,
  swingAt: 0,
  setView: (view) => set({ view, note: null }),
  setQuest: (quest) => set((s) => (s.quest === quest ? s : { quest })),
  showToast: (text) => set({ toast: { text, id: Date.now() } }),
  setTasks: (tasks) => set({ tasks }),
  openNote: (note) => set({ note }),
  dismissHint: () => set((s) => (s.hintSeen ? s : { hintSeen: true })),
  kick: () => set({ kickAt: performance.now() }),
  setTool: (tool) => set((s) => (s.tool === tool ? s : { tool })),
  swing: () => set({ swingAt: performance.now() }),
}))
