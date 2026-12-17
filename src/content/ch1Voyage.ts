// Chương 1, hoạt động A "Hải trình" (GDD 4) và Kết chương "Đại Nam Nhất Thống Toàn Đồ".
// A gồm 3 bước: ghép hải đồ cổ → lái thuyền 3 chặng (thả dây dò, ghé tiếp tế) → phân loại 2 ghi chép phương Tây.
import type { SlotMatchSet } from '../contracts/slotMatch'

export const OLD_MAP: SlotMatchSet = {
  id: 'old-map',
  // Nguồn: Thẻ 1 (content/cards.ts). TODO(su): duyệt cách ghi tên tập bản đồ.
  title: 'Hải đồ chép tay (tập Hồng Đức bản đồ, khoảng 1490; Thiên Nam Tứ Chí Lộ Đồ Thư, 1686)',
  prompt: 'Đặt ba nhãn tên vào đúng chỗ trên tấm hải đồ cổ.',
  backdrop: 'old-map',
  items: [
    { id: 'bai-cat-vang', label: 'Bãi Cát Vàng', sub: 'dải cát giữa biển' },
    { id: 'cu-lao-re', label: 'Cù Lao Ré', sub: 'đảo gần bờ' },
    { id: 'quang-ngai', label: 'Phủ Quảng Ngãi', sub: 'đất liền' },
  ],
  slots: [
    { id: 's-dat-lien', label: '?', accepts: 'quang-ngai', x: 16, y: 52 },
    { id: 's-gan-bo', label: '?', accepts: 'cu-lao-re', x: 38, y: 44 },
    { id: 's-ngoai-khoi', label: '?', accepts: 'bai-cat-vang', x: 76, y: 30 },
  ],
  why: {
    'bai-cat-vang': 'Bãi Cát Vàng nằm "giữa biển", xa hẳn bờ. Đặt sai thì đường hải trình lệch ngay.',
    'cu-lao-re': 'Cù Lao Ré là đảo sát bờ, nơi đội thuyền xuất phát.',
    'quang-ngai': 'Phủ Quảng Ngãi là đất liền, nằm trên bờ.',
  },
}

/**
 * Đường hải trình vẽ trên hải đồ cổ khi đặt nhãn "Bãi Cát Vàng" (GDD 4 1A: đặt sai mảnh bản đồ thì đường gợi ý lệch
 * đi ngay). Xuất phát ở chấm đảo Cù Lao Ré vẽ trên hải đồ (ui/minigames/slotMatch, nền old-map: x 36/160, y 44),
 * tọa độ phần trăm trên tấm hải đồ.
 */
export const OLD_MAP_ROUTE = { item: 'bai-cat-vang', from: { x: 22.5, y: 44 } }

export interface Channel {
  label: string
  /** Độ sâu đo bằng dây dò (sải) */
  depth: number
}

export interface Leg {
  title: string
  line: string
  channels: Channel[]
  /** Lương thực – nước tiêu hao sau chặng (%) */
  cost: number
  /** Có đảo ghé tiếp tế ở cuối chặng */
  resupply?: string
}

/** Luồng an toàn khi dây dò chạm đáy sâu từ số sải này trở lên */
export const SAFE_DEPTH = 5

export const LEGS: Leg[] = [
  {
    title: 'Chặng 1 · Rời Cù Lao Ré',
    line: 'Gió nồm lên rồi, buồm căng rồi. Trước mũi thuyền có ba luồng nước, nhìn bằng mắt thì giống y như nhau.',
    channels: [
      { label: 'Luồng bắc', depth: 3 },
      { label: 'Luồng giữa', depth: 14 },
      { label: 'Luồng nam', depth: 2 },
    ],
    cost: 30,
  },
  {
    title: 'Chặng 2 · Giữa biển khơi',
    line: 'Ngày thứ hai rồi. Nước ngọt vơi thấy rõ. Đằng trước có rạn ngầm, đằng sau có cồn cát ghé vô được.',
    channels: [
      { label: 'Luồng bắc', depth: 11 },
      { label: 'Luồng giữa', depth: 4 },
      { label: 'Luồng nam', depth: 1 },
    ],
    cost: 35,
    resupply: 'Ghé cồn cát lấy nước ngọt',
  },
  {
    title: 'Chặng 3 · Vào Bãi Cát Vàng',
    line: 'Đêm thứ ba, nước ngả màu ngọc. Bãi Cát Vàng ngay trước mặt rồi, mà san hô cũng ngay đó. Coi chừng nghen!',
    channels: [
      { label: 'Luồng bắc', depth: 2 },
      { label: 'Luồng giữa', depth: 3 },
      { label: 'Luồng nam', depth: 9 },
    ],
    cost: 30,
  },
]

export const WESTERN_RECORDS: SlotMatchSet = {
  id: 'western-records',
  title: 'Hai trang ghi chép của người phương Tây',
  prompt: 'Xếp mỗi trang ghi chép vào đúng mốc năm của nó.',
  backdrop: 'timeline',
  items: [
    {
      id: 'amphitrite',
      label: '"Paracel là một quần đảo thuộc vương quốc An Nam."',
      sub: 'Thư viết trên tàu Amphitrite',
    },
    {
      id: 'gia-long',
      label: '"Vua Gia Long đã chính thức chiếm hữu quần đảo này, cho cắm cờ trên đảo."',
      sub: 'Ghi chép của một người Pháp phục vụ triều Nguyễn',
    },
  ],
  slots: [
    { id: 'y1701', label: '1701–1702', accepts: 'amphitrite' },
    { id: 'y1816', label: '1816', accepts: 'gia-long' },
  ],
}

export const MAP_1838: SlotMatchSet = {
  id: 'map-1838',
  title: 'Đại Nam Nhất Thống Toàn Đồ (khoảng 1838)',
  prompt: 'Đặt hai nhãn tên vào hai khoảng trống ngoài biển. Một nhãn thừa.',
  backdrop: 'map-1838',
  items: [
    { id: 'hoang-sa', label: 'Hoàng Sa' },
    { id: 'van-ly-truong-sa', label: 'Vạn Lý Trường Sa' },
    { id: 'con-lon', label: 'Côn Lôn' },
  ],
  slots: [
    { id: 's-bac', label: '?', accepts: 'hoang-sa', x: 68, y: 30 },
    { id: 's-nam', label: '?', accepts: 'van-ly-truong-sa', x: 74, y: 66 },
  ],
  why: {
    'con-lon': 'Côn Lôn là đảo gần bờ phía nam, không phải hai khoảng trống ngoài khơi này.',
  },
}

/** 1C: số điểm cần chấm quanh viền rạn, và sai số chấp nhận (đơn vị sa bàn) */
export const REEF_POINTS = 6
export const REEF_TOLERANCE = 0.14
/** 1C: điểm đo cách mép đảo nằm trên vành rạn ít nhất chừng này (đơn vị sa bàn), để không chấm trúng đất */
export const REEF_LAND_CLEARANCE = 0.05
