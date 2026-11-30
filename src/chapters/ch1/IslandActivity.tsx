// Chương 1, hoạt động B: lớp 2D của khoảnh khắc đặt chân (cảnh 3D: scenes3d/Ch1Island.tsx).
// Đứng yên quá lâu thì hải âu gợi ý (GDD 5), trừ khi đang mở bảng khắc chữ / đóng cọc.
import { ch1AllDone, STAKES, useCh1 } from '../../state/ch1Store'
import { useIdleHint } from '../../systems/useIdleHint'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'
import { IslandPanels } from './IslandPanels'

export function IslandActivity({ def }: ActivityProps) {
  const s = useCh1()
  const level = useIdleHint(def.id, { paused: s.overlay !== null })
  const next = !s.ordered
    ? 'Chánh đội trưởng đang đứng trước trại, phía bãi đổ bộ.'
    : !s.inscribed
      ? 'Quay lại trại để khắc chữ lên cọc.'
      : s.planted.length < STAKES
        ? 'Còn cọc chưa đóng ở bờ đông, tìm vòng sáng vàng.'
        : ch1AllDone(s)
          ? 'Xong việc rồi, ra ghe bầu để trở về.'
          : 'Còn miếu hoặc bia đá chưa ghi chép.'
  return (
    <>
      <IslandPanels />
      <Seagull level={level} hints={[next, 'Bấm vào biểu tượng nổi sáng viền trên màn hình để đi tới đó.']} />
    </>
  )
}
