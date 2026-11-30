// Màn mở đầu (GDD 4 "Màn mở đầu"): soi đèn pin tìm 3 con số trong 3 tủ kính, đặt 3 mảnh đồng vào la bàn.
import type { SlotMatchSet } from '../contracts/slotMatch'

export interface Vitrine {
  id: string
  number: string
  /** Hiện vật trong tủ kính (mô tả ngắn hiện khi soi tới) */
  caption: string
  /** Vị trí tủ trên tường (phần trăm chiều ngang) */
  x: number
}

export const VITRINES: Vitrine[] = [
  { id: 'coc', number: '10', caption: 'Mười cọc gỗ khắc chữ, đảo Hoàng Sa, năm 1836', x: 22 },
  { id: 'tram', number: '48860', caption: 'Biển tên trạm khí tượng trên đảo Hoàng Sa', x: 50 },
  { id: 'ban-do', number: '1838', caption: 'Đại Nam Nhất Thống Toàn Đồ, năm hoàn thành', x: 78 },
]

/** Bao lâu chùm đèn phải dừng trên tủ thì con số mới hiện (ms) */
export const REVEAL_MS = 700

export const COMPASS: SlotMatchSet = {
  id: 'compass',
  title: 'La bàn "Ký"',
  prompt: 'Kéo mỗi mảnh đồng vào khe có hình khắc cùng ý nghĩa.',
  backdrop: 'compass',
  items: [
    { id: '10', label: '10', sub: 'mảnh đồng' },
    { id: '48860', label: '48860', sub: 'mảnh đồng' },
    { id: '1838', label: '1838', sub: 'mảnh đồng' },
  ],
  slots: [
    { id: 'coc', label: 'Hình cọc gỗ', accepts: '10', x: 50, y: 18 },
    { id: 'hai-dang', label: 'Hình hải đăng', accepts: '48860', x: 20, y: 72 },
    { id: 'ban-do', label: 'Hình cuộn bản đồ', accepts: '1838', x: 80, y: 72 },
  ],
}
