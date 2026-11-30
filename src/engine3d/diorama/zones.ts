// Dải vùng biển trên sa bàn: ranh giới tính từ bờ đất liền (đơn vị sa bàn, các dải hẹp được phóng đại để nhìn rõ).
// Thứ tự: 0 nội thủy · 1 lãnh hải · 2 vùng tiếp giáp · 3 vùng đặc quyền kinh tế · 4 thềm lục địa.
import { distanceToCoast } from './terrain'

export const ZONE_EDGES = [0.12, 0.34, 0.56, 2.05, 2.95]

/** Dải vùng biển tại điểm (x, z); -1 nếu là đất liền hoặc ngoài thềm lục địa */
export function zoneIndexAt(x: number, z: number): number {
  const d = distanceToCoast(x, z)
  if (d <= 0) return -1
  const i = ZONE_EDGES.findIndex((e) => d < e)
  return i
}
