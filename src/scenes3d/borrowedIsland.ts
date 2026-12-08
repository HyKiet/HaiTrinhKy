// Địa hình dùng tạm cho các cận cảnh chưa có map riêng (2B đảo Hoàng Sa 1938, 3B đảo Trường Sa 1956, 4D đảo Trường
// Sa 2026): đảo của 1B (MapHoangSa1836, mesh đất và lưới độ cao) cùng cây cỏ, đá của nó, bỏ hết đồ năm 1836. Khi có
// map riêng (MapDaoHoangSa, MapTruongSaLon trong docs/MAP-DESIGN.md) thì cảnh đó thôi dùng file này.
import type { Spawn } from '../engine3d/spawn'
import { MapHoangSa1836Spawns as SPAWNS } from '../models/MapHoangSa1836.spawns'

/** Lưới độ cao của đảo 1B (bờ, thềm san hô cho shader biển; cao độ chân công trình) */
export const BORROWED_HEIGHT_URL = '/maps/MapHoangSa1836.height.json'

/** Đồ năm 1836 của 1B (trại, miếu, bia, thuyền) không có ở cảnh sau; chỉ giữ cây cỏ, đá */
const KEEP = /^(model:CayPhongBa|model:CayBangVuong|lib:kenney_nature-kit\/(tree_|plant_|grass|flower_|rock_|stone_))/

/** Khoảng đất dọn sạch cây cỏ quanh công trình (m) */
export interface Clearing {
  x: number
  z: number
  r: number
}

/** Cây cỏ, đá của đảo 1B, trừ các khoảng đất cần dọn. Gọi ngoài component: Spawns dựng lại instancing khi tham chiếu đổi. */
export const wildSpawns = (clear: Clearing[]): Spawn[] =>
  (SPAWNS as unknown as Spawn[]).filter((s) => KEEP.test(s.src) && clear.every((c) => Math.hypot(s.p[0] - c.x, s.p[2] - c.z) > c.r))
