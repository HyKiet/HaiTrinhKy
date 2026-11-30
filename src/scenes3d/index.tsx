// Cảnh 3D của từng màn (luồng 3D). Mỗi màn có một sa bàn (màn chính); hoạt động nào là khoảnh khắc đặt chân
// (stage firstPerson trong content/scenes.ts) thì khai báo cảnh góc nhìn thứ nhất của hoạt động đó ở `firstPerson`.
// Khi có model mới: xuất từ Blender, chạy npm run maps hoặc npm run models, rồi import component ở đây.
import type { ComponentType } from 'react'
import type { ActivityId, SceneId } from '../contracts/ids'
import { Ch1Island } from './Ch1Island'
import { Ch1Map } from './Ch1Map'
import { Placeholder } from './Placeholder'

export interface Scene3D {
  sandTable: ComponentType
  firstPerson?: Partial<Record<ActivityId, ComponentType>>
}

export const SCENE_3D: Record<SceneId, Scene3D> = {
  intro: { sandTable: Placeholder },
  ch1: { sandTable: Ch1Map, firstPerson: { 'ch1.markers': Ch1Island } },
  // TODO(3d): trạm 48860 đêm bão (ch2.storm), bia 1956 (ch3.stele1956), đảo Trường Sa 2026 (ch4.greenIsland)
  ch2: { sandTable: Placeholder },
  ch3: { sandTable: Placeholder },
  ch4: { sandTable: Placeholder },
  outro: { sandTable: Placeholder },
}

export const firstPersonScene = (scene: SceneId, activity: ActivityId | null) =>
  activity ? SCENE_3D[scene].firstPerson?.[activity] : undefined
