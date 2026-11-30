// Chương 1, hoạt động B: lớp 2D của khoảnh khắc đặt chân (cảnh 3D: scenes3d/Ch1Island.tsx).
// Nước dâng (GDD 1B: cọc và cây phải xong trước khi nước dâng): đồng hồ đếm ngược, Chế độ Thư thả thì tắt (GDD 5).
// Hết giờ mà chưa xong: tính một lần sai, nước rút rồi làm tiếp (không thua).
import { useEffect, useState } from 'react'
import { TIDE_SECONDS, TIDE_WARNING, TREES } from '../../content/ch1Island'
import { ch1AllDone, ch1CoreDone, STAKES, useCh1 } from '../../state/ch1Store'
import { useFp } from '../../state/fpStore'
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
          if (x > 1) return x - 1
          sfx('wave')
          useCh1.getState().tideRose()
          useFp.getState().showToast(TIDE_WARNING)
          return TIDE_SECONDS
        }),
      1000,
    )
    return () => clearInterval(t)
  }, [running])
  if (relaxed || !s.ordered || ch1AllDone(s)) return null
  const m = Math.floor(left / 60)
  const sec = String(left % 60).padStart(2, '0')
  return (
    <div className={`paper pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 rounded-full px-4 py-1.5 font-semibold shadow-lg ${left <= 30 ? 'text-trien' : 'text-muc'}`} aria-live="polite">
      🌊 Nước dâng sau {m}:{sec}
    </div>
  )
}

export function IslandActivity({ def }: ActivityProps) {
  const s = useCh1()
  const level = useIdleHint(def.id, { paused: s.overlay !== null })
  const next = !s.ordered
    ? 'Chánh đội trưởng đang đứng trước trại, phía bãi đổ bộ.'
    : !s.inscribed
      ? 'Quay lại trại để khắc chữ lên cọc.'
      : s.planted.length < STAKES
        ? 'Còn cọc chưa đóng ở bờ đông, tìm vòng sáng vàng.'
        : s.trees.length < TREES && !ch1CoreDone(s)
          ? 'Mầm cây quanh miếu đang chờ được trồng.'
          : ch1AllDone(s) || ch1CoreDone(s)
            ? 'Xong việc rồi, ra ghe bầu để trở về.'
            : 'Còn miếu hoặc bia đá chưa ghi chép.'
  return (
    <>
      <TideClock />
      <IslandPanels />
      <Seagull level={level} hints={[next, def.hints[1]]} />
    </>
  )
}
