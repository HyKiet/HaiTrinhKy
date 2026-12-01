// Hàng đợi khung thoại chân dung NPC 2D (GDD 3 vòng lặp (4); ADR-0002). Không lưu vào save.
// chapters/ gọi say() để NPC nói một hoặc nhiều lượt; ui/dialogue/DialogueBox hiện lượt đang tới.
// Khi khung thoại đang mở, đồng hồ gợi ý của hải âu tạm dừng (systems/useIdleHint.ts).
import { create } from 'zustand'
import type { DialogueLine } from '../contracts/dialogue'

interface DialogueState {
  queue: DialogueLine[]
  /** Lượt đang hiện; bằng queue.length nghĩa là đã nói xong (khung đóng) */
  index: number
  /** Gọi một lần khi nói hết lượt cuối hoặc bị bỏ qua */
  onDone: (() => void) | null
  /** Thay hội thoại đang có bằng các lượt mới. onDone chạy khi người chơi đi hết hoặc bấm bỏ qua. */
  say: (lines: DialogueLine | DialogueLine[], onDone?: () => void) => void
  /** Sang lượt tiếp; hết lượt thì đóng khung và gọi onDone */
  next: () => void
  /** Bỏ qua phần còn lại (vẫn gọi onDone để luồng chơi đi tiếp) */
  skip: () => void
  /** Đóng khung không gọi onDone (đổi hoạt động, rời cảnh) */
  clear: () => void
}

export const useDialogue = create<DialogueState>()((set, get) => {
  const finish = () => {
    const done = get().onDone
    set({ queue: [], index: 0, onDone: null })
    done?.()
  }
  return {
    queue: [],
    index: 0,
    onDone: null,
    say: (lines, onDone) => {
      const queue = (Array.isArray(lines) ? lines : [lines]).filter((l) => l.text.trim())
      if (!queue.length) {
        set({ queue: [], index: 0, onDone: null })
        onDone?.()
        return
      }
      set({ queue, index: 0, onDone: onDone ?? null })
    },
    next: () => {
      const { index, queue } = get()
      if (!queue.length) return
      if (index + 1 >= queue.length) finish()
      else set({ index: index + 1 })
    },
    skip: () => {
      if (get().queue.length) finish()
    },
    clear: () => set({ queue: [], index: 0, onDone: null }),
  }
})

/** Khung thoại đang mở (selector dùng cho useIdleHint và DialogueBox) */
export const dialogueOpen = (s: Pick<DialogueState, 'queue' | 'index'>) => s.index < s.queue.length

/** Lượt đang hiện, hoặc null */
export const currentLine = (s: Pick<DialogueState, 'queue' | 'index'>): DialogueLine | null => s.queue[s.index] ?? null
