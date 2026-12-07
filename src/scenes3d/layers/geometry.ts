// Hình học dùng chung giữa lớp 3D và luật chơi 2D của các hoạt động trên sa bàn (hàm thuần).
import * as THREE from 'three'
import { ISLANDS, SEA_Y } from '../../content/archipelago'
import { REEF_LAND_CLEARANCE, REEF_POINTS, REEF_TOLERANCE } from '../../content/ch1Voyage'

const island = (id: string) => ISLANDS.find((i) => i.id === id)!

/** Đường đi từ Cù Lao Ré tới đảo Hoàng Sa, chia 3 chặng; mỗi chặng có 3 luồng lệch bắc – giữa – nam */
export function voyagePath() {
  const from = island('ly-son')
  const to = island('hoang-sa')
  const a = new THREE.Vector3(from.x + 0.14, SEA_Y, from.z)
  const b = new THREE.Vector3(to.x - to.r - 0.06, SEA_Y, to.z + 0.05)
  const stops = [0, 1, 2, 3].map((i) => a.clone().lerp(b, i / 3))
  const dir = b.clone().sub(a).normalize()
  const side = new THREE.Vector3(dir.z, 0, -dir.x) // vuông góc, hướng bắc (−z)
  const channel = (leg: number, c: number) =>
    stops[leg]
      .clone()
      .lerp(stops[leg + 1], 0.5)
      .addScaledVector(side, (1 - c) * 0.17)
  return { stops, channel }
}

const LANDS = ISLANDS.filter((i) => i.kind !== 'reef')

/** Khoảng cách từ (x, z) tới mép đảo / cồn cát gần nhất; âm là điểm nằm trên đất */
export function landClearance(x: number, z: number) {
  let m = Infinity
  for (const l of LANDS) m = Math.min(m, Math.hypot(x - l.x, z - l.z) - l.r)
  return m
}

/** Vành Lưỡi Liềm ở Hoàng Sa mà 1C đo (GDD 4, bản 03/12: "Đo rạn Hoàng Sa"): tâm và bán kính đường đo */
export function reefRing() {
  const reef = island('luoi-liem')
  return { x: reef.x, z: reef.z, r: reef.r * 0.86 }
}

function ringPoint(deg: number) {
  const ring = reefRing()
  const a = (deg * Math.PI) / 180
  return { x: ring.x + Math.cos(a) * ring.r, z: ring.z + Math.sin(a) * ring.r }
}

let targets: { x: number; z: number }[] | null = null

/**
 * Các điểm đo đúng trên vành rạn. Vành Lưỡi Liềm có đảo nằm ngay trên vành (Hoàng Sa, Duy Mộng, Hữu Nhật) nên điểm
 * đo chỉ nằm ở khúc vành ngập nước, cách mép đảo ít nhất REEF_LAND_CLEARANCE, và dàn xa nhau nhất có thể: lấy mẫu
 * điểm xa nhất trên vành, mỗi bước 1 độ. Cố định, mọi lượt chơi như nhau. Trả về theo chiều góc để nối thành viền.
 */
export function reefTargets() {
  if (targets) return targets
  const water: { d: number; c: number }[] = []
  for (let d = 0; d < 360; d++) {
    const p = ringPoint(d)
    const c = landClearance(p.x, p.z)
    if (c >= REEF_LAND_CLEARANCE) water.push({ d, c })
  }
  const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
  const chosen = [water.reduce((a, b) => (b.c > a.c ? b : a))]
  while (chosen.length < Math.min(REEF_POINTS, water.length)) {
    let best = water[0]
    let bestGap = -1
    for (const w of water) {
      const g = Math.min(...chosen.map((c) => gap(w.d, c.d)))
      if (g > bestGap || (g === bestGap && w.c > best.c)) {
        best = w
        bestGap = g
      }
    }
    chosen.push(best)
  }
  targets = chosen.sort((a, b) => a.d - b.d).map((w) => ringPoint(w.d))
  return targets
}

/** Chỗ rê chuột thì vành rạn sáng vàng: sát đường đo và không nằm trên đất (đảo trên vành không tính là chỗ đo) */
export function onReefRim(x: number, z: number) {
  const ring = reefRing()
  return Math.abs(Math.hypot(x - ring.x, z - ring.z) - ring.r) <= REEF_TOLERANCE && landClearance(x, z) >= 0
}

