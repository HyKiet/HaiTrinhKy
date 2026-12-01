// Chương 1, hoạt động B: lớp 2D của khoảnh khắc cận cảnh 3/4 (cảnh 3D: scenes3d/Ch1Island.tsx; ADR-0002).
// - Vào cảnh: Cai thuyền nói lời dẫn qua khung thoại chân dung (GDD 4 Chương 1B, GDD 3 vòng lặp (4))
// - Nước dâng (GDD 1B: cọc và cây phải xong trước khi nước dâng): đồng hồ đếm ngược, mặt nước 3D dâng dần theo;
//   Chế độ Thư thả thì tắt (GDD 5). Hết giờ mà chưa xong: tính một lần sai, nước rút rồi làm tiếp (không thua).
// - Hải âu gợi ý theo bước đang dở (GDD 5)
import { useEffect, useRef, useState } from 'react'
import { ISLAND_HINTS, TIDE_SECONDS, TIDE_WARNING, TREES } from '../../content/ch1Island'
import { activityBeat, BEATS } from '../../content/narration'
import { ch1AllDone, ch1CoreDone, STAKES, useCh1 } from '../../state/ch1Store'
import { useCloseup } from '../../state/closeupStore'
import { useDialogue } from '../../state/dialogueStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { useIdleHint } from '../../systems/useIdleHint'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'
import { IslandPanels } from './IslandPanels'

function TideClock() {
  const relaxed = useGame((s) => s.isRelaxedMode)
  const s = useCh1()
  const running = !relaxed && s.ordered && !ch1AllDone(s) && s.overlay === null
  const [left, setLeft] = useState(TIDE_SECONDS)
  useEffect(() => {
    if (!running) return
    const t = setInterval(
      () =>
        setLeft((x) => {
          if (x > 1) {
            useCh1.getState().setTide(1 - (x - 1) / TIDE_SECONDS)
            return x - 1
          }
          sfx('wave')
          useCh1.getState().tideRose()
          useCloseup.getState().showToast(TIDE_WARNING)
          return TIDE_SECONDS
        }),
      1000,
    )
    return () => clearInterval(t)
  }, [running])
  // Thư thả hoặc xong việc: nước rút về mức thường. Chỉ phụ thuộc cờ boolean và chỉ ghi khi khác 0: ghi vào store
  // mỗi lần render sẽ tự kích hoạt lại effect này mãi (đã gặp khi trồng đủ cây, làm treo cảnh rời đảo).
  const allDone = ch1AllDone(s)
  useEffect(() => {
    if ((relaxed || allDone) && useCh1.getState().tide !== 0) useCh1.getState().setTide(0)
  }, [relaxed, allDone])
  if (relaxed || !s.ordered || ch1AllDone(s)) return null
  const m = Math.floor(left / 60)
  const sec = String(left % 60).padStart(2, '0')
  return (
    <div
      className={`paper pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 rounded-full px-4 py-1.5 font-semibold shadow-lg ${left <= 30 ? 'text-trien' : 'text-muc'}`}
      aria-live="polite"
    >
      🌊 Nước dâng sau {m}:{sec}
    </div>
  )
}

/** Gợi ý cấp 1 theo bước đang dở, cùng trình tự với danh sách việc trên HUD */
function nextHint(s: ReturnType<typeof useCh1.getState>) {
  if (!s.ordered) return ISLAND_HINTS.order
  if (!s.recorded.includes('mieu')) return ISLAND_HINTS.mieu
  if (!s.recorded.includes('bia')) return ISLAND_HINTS.bia
  if (s.trees.length < TREES) return ISLAND_HINTS.trees
  if (!s.inscribed) return ISLAND_HINTS.inscribe
  if (s.planted.length < STAKES) return ISLAND_HINTS.stakes
  if (!ch1CoreDone(s)) return ISLAND_HINTS.record
  return ISLAND_HINTS.leave
}

export function IslandActivity({ def }: ActivityProps) {
  const s = useCh1()
  const view = useCloseup((x) => x.view)
  const level = useIdleHint(def.id, { paused: s.overlay !== null })

  // Vừa vào cảnh cận cảnh (máy quay đã lướt xuống): Cai thuyền nói lời dẫn của hoạt động
  useEffect(() => {
    if (view !== 'closeup' || useCh1.getState().ordered) return
    const t = setTimeout(() => useDialogue.getState().say(activityBeat(def, false)), 1600)
    return () => clearTimeout(t)
  }, [view, def])

  // Vừa xong mọi việc trên đảo (không nói lại khi mở lại save đã xong sẵn): Cai thuyền giục ra ghe bầu
  const allDone = ch1AllDone(s)
  const wasDone = useRef(allDone)
  useEffect(() => {
    if (!allDone) wasDone.current = false
    // Việc cuối là đóng cọc thì đợi bảng đóng cọc đóng lại rồi mới nói
    else if (!wasDone.current && s.overlay === null) {
      wasDone.current = true
      useDialogue.getState().say(BEATS.islandDone)
    }
  }, [allDone, s.overlay])

  return (
    <>
      <TideClock />
      <IslandPanels />
      <Seagull level={level} hints={[nextHint(s), def.hints[1]]} />
    </>
  )
}
