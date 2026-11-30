// EXP, xếp hạng, huy hiệu, ba con số khóa (GDD mục 3, 5). Số liệu điều chỉnh ở đây.
import type { BadgeId, KeyNumberId } from '../contracts/ids'

/** GDD 5: bảng nguồn EXP. EXP không dùng để mở khóa nội dung. */
export const EXP = {
  activity: 100,
  firstTry: 50,
  /** Đo đạc chính xác (Chương 1C, 4B): 0–50 tùy độ chính xác */
  accuracyMax: 50,
  card: 20,
} as const

export type Rank = 'S' | 'A' | 'B' | 'C'

/** GDD 5: S ≥ 2.100; A 1.700–2.099; B 1.300–1.699; C < 1.300. Cần hiệu chỉnh sau buổi chơi thử. */
export const RANKS: { rank: Rank; min: number }[] = [
  { rank: 'S', min: 2100 },
  { rank: 'A', min: 1700 },
  { rank: 'B', min: 1300 },
  { rank: 'C', min: 0 },
]

export const rankOf = (exp: number): Rank => RANKS.find((r) => exp >= r.min)!.rank

export const BADGES: Record<BadgeId, string> = {
  'nguoi-ve-hai-do': 'Người Vẽ Hải Đồ',
  'ky-su-hai-dang': 'Kỹ Sư Hải Đăng',
  'nguoi-giu-ho-so': 'Người Giữ Hồ Sơ',
  'nguoi-xanh-hoa': 'Người Xanh Hóa',
  'nguoi-ghi-hai-trinh': 'Người Ghi Hải Trình',
}

export const KEY_NUMBERS: { id: KeyNumberId; value: string; meaning: string }[] = [
  { id: 'ten', value: '10', meaning: 'Số cọc gỗ' },
  { id: 'station48860', value: '48860', meaning: 'Mã trạm khí tượng' },
  { id: 'year1838', value: '1838', meaning: 'Năm hoàn thành bản đồ' },
]
