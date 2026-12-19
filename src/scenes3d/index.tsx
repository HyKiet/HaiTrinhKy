// Cảnh 3D theo hoạt động (luồng 3D).
// - Sa bàn (DioramaCanvas) dùng chung cho mọi màn; hoạt động nào cần thêm lớp 3D riêng (thuyền, phao, điểm đo…)
//   thì khai báo ở DIORAMA_LAYERS, lớp đó chỉ gắn vào sa bàn khi hoạt động đang chơi.
// - Khoảnh khắc cận cảnh 3/4 (stage closeup trong content/scenes.ts; GDD 3, ADR-0002) khai báo ở CLOSEUP.
import type { ComponentType } from 'react'
import type { ActivityId } from '../contracts/ids'
import type { WorldMood } from '../engine3d/World'
import { Ch1Island } from './Ch1Island'
import { Ch2Station } from './Ch2Station'
import { Ch3Stele } from './Ch3Stele'
import { Ch4Island } from './Ch4Island'
import { DIORAMA_LAYERS } from './layers'

export const CLOSEUP: Partial<Record<ActivityId, ComponentType>> = {
  'ch1.markers': Ch1Island,
  'ch2.storm': Ch2Station,
  'ch3.stele1956': Ch3Stele,
  'ch4.greenIsland': Ch4Island,
}

/** Không khí của khung 3D cận cảnh (GDD 7 bảng màu theo chương): đêm bão ở 2B, còn lại trời nắng */
const CLOSEUP_MOOD: Partial<Record<ActivityId, WorldMood>> = {
  // Cảnh mẫu phong cách anime / truyện tranh low-poly (GDD 15)
  'ch1.markers': 'anime',
  'ch2.storm': 'storm',
}

export const closeupScene = (activity: ActivityId | null) => (activity ? CLOSEUP[activity] : undefined)
export const closeupMood = (activity: ActivityId | null): WorldMood => (activity ? (CLOSEUP_MOOD[activity] ?? 'day') : 'day')
export const dioramaLayer = (activity: ActivityId | null) => (activity ? DIORAMA_LAYERS[activity] : undefined)
