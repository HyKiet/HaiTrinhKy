// Đồng hồ đứng yên cho gợi ý của hải âu (GDD 5 "Gợi ý"). Bấm chuột hoặc phím thì đếm lại từ đầu.
// Tạm dừng khi đang đọc (trang ghi chép mở, Sổ Hải Trình mở, khung thoại NPC đang nói) hoặc khi nơi gọi truyền paused.
// Mỗi lần lên cấp gợi ý ghi một lần hint_shown qua gameStore.recordHint.
// resetKey: đổi giá trị thì đếm lại (ví dụ sang vòng phản biện mới).
import { useEffect, useRef, useState } from 'react'
import type { ActivityId } from '../contracts/ids'
import { dialogueOpen, useDialogue } from '../state/dialogueStore'
import { useCloseup } from '../state/closeupStore'
import { useGame } from '../state/gameStore'
import { useSettings } from '../state/settingsStore'
import { hintLevelFor, type HintLevel } from './assist'

export function useIdleHint(activityId: ActivityId | null, opts: { paused?: boolean; resetKey?: unknown } = {}): HintLevel {
  const key = `${activityId}|${String(opts.resetKey ?? '')}`
  const [shownFor, setShownFor] = useState<{ key: string; level: HintLevel }>({ key, level: 0 })
  const idle = useRef(0)
  const shown = useRef<HintLevel>(0)
  const note = useCloseup((s) => s.note)
  const notebookOpen = useSettings((s) => s.notebookOpen)
  const talking = useDialogue(dialogueOpen)
  const paused = !!opts.paused || !!note || notebookOpen || talking

  useEffect(() => {
    idle.current = 0
    shown.current = 0
  }, [key])

  useEffect(() => {
    if (!activityId) return
    const reset = () => {
      idle.current = 0
      if (shown.current) {
        shown.current = 0
        setShownFor({ key, level: 0 })
      }
    }
    addEventListener('pointerdown', reset)
    addEventListener('keydown', reset)
    let last = performance.now()
    const tick = setInterval(() => {
      const now = performance.now()
      if (!paused) idle.current += now - last
      last = now
      const next = hintLevelFor(idle.current)
      if (next > shown.current) {
        shown.current = next
        setShownFor({ key, level: next })
        useGame.getState().recordHint(activityId, next as 1 | 2)
      }
    }, 250)
    return () => {
      clearInterval(tick)
      removeEventListener('pointerdown', reset)
      removeEventListener('keydown', reset)
    }
  }, [activityId, key, paused])

  return shownFor.key === key ? shownFor.level : 0
}
