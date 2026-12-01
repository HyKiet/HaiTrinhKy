// Hình học dùng chung giữa lớp 3D và luật chơi 2D của các hoạt động trên sa bàn (hàm thuần).
import * as THREE from 'three'
import { ISLANDS, SEA_Y } from '../../content/archipelago'
import { REEF_POINTS } from '../../content/ch1Voyage'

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

/** Vành rạn quanh đảo Trường Sa Lớn mà 1C đo: tâm và bán kính đường đo */
export function reefRing() {
  const reef = island('ts-ran-1')
  return { x: reef.x, z: reef.z, r: reef.r * 0.86 }
}

/** Các điểm đo đúng nằm đều trên vành rạn quanh đảo Trường Sa Lớn */
export function reefTargets() {
  const ring = reefRing()
  return Array.from({ length: REEF_POINTS }, (_, i) => {
    const a = (i / REEF_POINTS) * Math.PI * 2 + 0.3
    return { x: ring.x + Math.cos(a) * ring.r, z: ring.z + Math.sin(a) * ring.r }
  })
}

