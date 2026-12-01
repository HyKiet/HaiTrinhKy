// Cảnh 3D theo hoạt động (luồng 3D).
// - Sa bàn (DioramaCanvas) dùng chung cho mọi màn; hoạt động nào cần thêm lớp 3D riêng (thuyền, phao, điểm đo…)
//   thì khai báo ở DIORAMA_LAYERS, lớp đó chỉ gắn vào sa bàn khi hoạt động đang chơi.
// - Khoảnh khắc cận cảnh 3/4 (stage closeup trong content/scenes.ts; GDD 3, ADR-0002) khai báo ở CLOSEUP.
import type { ComponentType } from 'react'
import type { ActivityId } from '../contracts/ids'
import { Ch1Island } from './Ch1Island'
import { DIORAMA_LAYERS } from './layers'

export const CLOSEUP: Partial<Record<ActivityId, ComponentType>> = {
  'ch1.markers': Ch1Island,
  // TODO(3d): trạm 48860 đêm bão + mặt cắt mái (ch2.storm), bia 1956 (ch3.stele1956), đảo Trường Sa 2026 (ch4.greenIsland).
  // Chưa có cảnh thì hoạt động chơi trên sa bàn, lớp 2D đè lên.
}

export const closeupScene = (activity: ActivityId | null) => (activity ? CLOSEUP[activity] : undefined)
export const dioramaLayer = (activity: ActivityId | null) => (activity ? DIORAMA_LAYERS[activity] : undefined)
