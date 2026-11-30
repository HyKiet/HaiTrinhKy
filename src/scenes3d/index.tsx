// Cảnh 3D theo hoạt động (luồng 3D).
// - Sa bàn (DioramaCanvas) dùng chung cho mọi màn; hoạt động nào cần thêm lớp 3D riêng (thuyền, phao, điểm đo…)
//   thì khai báo ở DIORAMA_LAYERS, lớp đó chỉ gắn vào sa bàn khi hoạt động đang chơi.
// - Khoảnh khắc đặt chân (stage firstPerson trong content/scenes.ts) khai báo ở FIRST_PERSON.
import type { ComponentType } from 'react'
import type { ActivityId } from '../contracts/ids'
import { Ch1Island } from './Ch1Island'
import { DIORAMA_LAYERS } from './layers'

export const FIRST_PERSON: Partial<Record<ActivityId, ComponentType>> = {
  'ch1.markers': Ch1Island,
  // TODO(3d): trạm 48860 đêm bão (ch2.storm), bia 1956 (ch3.stele1956), đảo Trường Sa 2026 (ch4.greenIsland).
  // Chưa có cảnh thì hoạt động chơi trên sa bàn, lớp 2D đè lên.
}

export const firstPersonScene = (activity: ActivityId | null) => (activity ? FIRST_PERSON[activity] : undefined)
export const dioramaLayer = (activity: ActivityId | null) => (activity ? DIORAMA_LAYERS[activity] : undefined)
