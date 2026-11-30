// Hoạt động nào đã có mini-game thật. Hoạt động chưa có ở đây thì ActivityHost hiện bản dựng tạm (ActivityStub)
// theo mô tả GDD. Làm xong một mini-game: thêm một dòng ở đây, không phải sửa file nào khác của luồng chung.
import type { ComponentType } from 'react'
import type { ActivityId } from '../contracts/ids'
import type { ActivityProps } from '../ui/activity/types'
import { MemorialPage } from '../ui/memorial/MemorialPage'
import { IslandActivity } from './ch1/IslandActivity'
import { Forum } from './ch4/Forum'
import { Pledge, Summary } from './outro/Summary'

export const ACTIVITY_COMPONENTS: Partial<Record<ActivityId, ComponentType<ActivityProps>>> = {
  'ch1.markers': IslandActivity,
  'ch3.memorial1974': MemorialPage,
  'ch4.memorial1988': MemorialPage,
  'ch4.forum': Forum,
  'outro.summary': Summary,
  'outro.pledge': Pledge,
}
