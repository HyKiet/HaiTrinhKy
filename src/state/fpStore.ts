// Trạng thái giao diện của "khoảnh khắc đặt chân" (góc nhìn thứ nhất) và khung nhìn hiện tại. Không lưu vào save.
// Khi có trang ghi chép đang mở (note), đồng hồ gợi ý tạm dừng (systems/useIdleHint.ts).
import { create } from 'zustand'

/** map = sa bàn (màn chính của mỗi chương), world = khoảnh khắc góc nhìn thứ nhất */
export type View = 'world' | 'map'

/** Điểm người chơi đang tự đi tới (sau khi bấm mặt đất hoặc biểu tượng). */
export interface Goal {
  x: number
  z: number
  /** Dừng cách đích bao xa (mét) */
  stop: number
  /** Tới nơi thì tương tác với vật này */
  id?: string
}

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

/** Một dòng trong danh sách việc cần làm của khoảnh khắc góc nhìn thứ nhất. */
export interface Task {
  label: string
  done: boolean
  progress?: string
}

interface FpState {
  view: View
  /** Nhiệm vụ đang hiện trên HUD; null thì dùng nhiệm vụ mặc định của màn */
  quest: string | null
  /** Lời nhắc phím E khi đứng gần và nhìn vào vật (cho người quen bàn phím) */
  prompt: string | null
  toast: { text: string; id: number } | null
  tasks: Task[] | null
  goal: Goal | null
  note: Note | null
  hintSeen: boolean
  /** Lúc rung máy quay gần nhất (đóng cọc), performance.now() */
  kickAt: number
  setView: (v: View) => void
  setQuest: (q: string | null) => void
  setPrompt: (p: string | null) => void
  showToast: (text: string) => void
  setTasks: (t: Task[] | null) => void
  setGoal: (g: Goal | null) => void
  openNote: (n: Note | null) => void
  dismissHint: () => void
  kick: () => void
}

export const useFp = create<FpState>()((set) => ({
  view: 'map',
  quest: null,
  prompt: null,
  toast: null,
  tasks: null,
  goal: null,
  note: null,
  hintSeen: false,
  kickAt: 0,
  setView: (view) => set({ view, prompt: null, goal: null, note: null }),
  setQuest: (quest) => set((s) => (s.quest === quest ? s : { quest })),
  setPrompt: (prompt) => set((s) => (s.prompt === prompt ? s : { prompt })),
  showToast: (text) => set({ toast: { text, id: Date.now() } }),
  setTasks: (tasks) => set({ tasks }),
  setGoal: (goal) => set({ goal }),
  openNote: (note) => set({ note, goal: null }),
  dismissHint: () => set((s) => (s.hintSeen ? s : { hintSeen: true })),
  kick: () => set({ kickAt: performance.now() }),
}))
