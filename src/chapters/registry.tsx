// Hoạt động nào dùng component nào. Hoạt động chưa có ở đây thì ActivityHost hiện bản dựng tạm (ActivityStub)
// theo mô tả GDD. Làm mini-game mới cho một hoạt động: thêm một dòng ở đây, không phải sửa file nào khác của luồng chung.
import type { ComponentType } from 'react'
import type { ActivityId } from '../contracts/ids'
import type { ActivityProps } from '../ui/activity/types'
import { MemorialPage } from '../ui/memorial/MemorialPage'
import { Map1838, Reef, Voyage } from './ch1/Ch1Activities'
import { IslandActivity } from './ch1/IslandActivity'
import { ArchiveBox, Handover, Station, Storm } from './ch2/Ch2Activities'
import { April1975, Conveyor1956, Records, Stele } from './ch3/Ch3Activities'
import { Bulletin, Forum, GreenIsland, LegalChart } from './ch4/Ch4Activities'
import { Compass, Familiarize, Flashlight } from './intro/IntroActivities'
import { Pledge, Summary, Timeline } from './outro/OutroActivities'

export const ACTIVITY_COMPONENTS: Partial<Record<ActivityId, ComponentType<ActivityProps>>> = {
  'intro.flashlight': Flashlight,
  'intro.compass': Compass,
  'intro.sandtable': Familiarize,
  'ch1.voyage': Voyage,
  'ch1.markers': IslandActivity,
  'ch1.reef': Reef,
  'ch1.map1838': Map1838,
  'ch2.station': Station,
  'ch2.storm': Storm,
  'ch2.archiveBox': ArchiveBox,
  'ch2.handover': Handover,
  'ch3.conveyor': Conveyor1956,
  'ch3.stele1956': Stele,
  'ch3.records': Records,
  'ch3.april1975': April1975,
  'ch3.memorial1974': MemorialPage,
  'ch4.bulletin': Bulletin,
  'ch4.memorial1988': MemorialPage,
  'ch4.legalChart': LegalChart,
  'ch4.greenIsland': GreenIsland,
  'ch4.forum': Forum,
  'outro.timeline': Timeline,
  'outro.summary': Summary,
  'outro.pledge': Pledge,
}
