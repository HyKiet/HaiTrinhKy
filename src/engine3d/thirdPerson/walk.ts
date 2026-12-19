// Phần tính toán thuần của góc thứ ba sau lưng nhân vật (bản thử, GDD 14, ADR-0004): bước đi, trượt dọc bờ nước,
// chỗ đứng trước vòng sáng, chỗ tương tác gần nhất, vị trí máy quay. Không đụng three.js để test được bằng Vitest.

/** Thông số đi bộ và máy quay; chỉnh ở đây, không rải số trong component */
export const WALK = {
  /** Tốc độ đi (m/s) */
  speed: 6,
  /** Tốc độ quay người (1/s, làm mượt theo thời gian) */
  turnRate: 10,
  /** Mặt đất thấp hơn mức này (m) coi là nước, không bước vào */
  minGround: -0.3,
  /** Đứng cách mép vòng sáng bao xa khi tới làm việc (m) */
  standPad: 0.6,
  /** Đứng trong khoảng này tính từ mép vòng sáng thì phím E làm được (m) */
  reach: 2.5,
  /** Coi như đã tới nơi khi còn cách đích (m) */
  arriveEps: 0.15,
  /** Đi có dẫn đường tới vòng sáng xa: chạy nhanh hơn để mỗi chặng không quá chừng này giây (GDD 15) */
  guidedMaxSeconds: 2.5,
  /** Tốc độ chạy tối đa khi đi có dẫn đường (m/s) */
  guidedMaxSpeed: 16,
} as const

export const CAMERA = {
  /** Khoảng cách máy quay tới đầu nhân vật (m) */
  dist: 9,
  minDist: 5,
  maxDist: 18,
  /** Góc ngẩng của máy quay so với phương ngang (radian): nhìn chéo xuống như ảnh tham khảo */
  pitch: 0.42,
  minPitch: 0.18,
  maxPitch: 0.75,
  /** Máy quay nhìn vào điểm cao hơn chân nhân vật (m) */
  headHeight: 1.6,
  /** Máy quay luôn cao hơn mặt đất ít nhất (m) */
  groundClear: 0.8,
  /** Thời gian lướt từ góc 3/4 xuống sau lưng (s) */
  introSeconds: 2.6,
  /** Tốc độ máy quay tự xoay về sau lưng khi nhân vật tự đi tới chỗ bấm (1/s) */
  followRate: 1.6,
  /** Máy quay né vật cản (cây, nhà): đứng trước vật chắn một đoạn (m), không gần đầu nhân vật hơn minClear (m) */
  occludePad: 0.5,
  minClear: 1.5,
  /** Bao lâu dựng lại danh sách vật có thể che máy quay (s) */
  occluderRefresh: 0.5,
  /** Đang cầm dụng cụ (vồ, cuốc): máy quay lượn ra chéo trước mặt nhân vật một góc này (rad) so với sau lưng */
  workYaw: 2.0,
  /** Tốc độ lượn sang góc làm việc (1/s) */
  workRate: 2.2,
} as const

export interface Pt {
  x: number
  z: number
}

/** Tốc độ đi tới một đích cách `dist` mét: bình thường là WALK.speed, xa thì chạy nhanh hơn để kịp trong guidedMaxSeconds */
export function travelSpeed(dist: number): number {
  return Math.min(WALK.guidedMaxSpeed, Math.max(WALK.speed, dist / WALK.guidedMaxSeconds))
}

/** Đi từ `from` về phía `to` tối đa `maxStep` mét. */
export function stepToward(from: Pt, to: Pt, maxStep: number): Pt & { arrived: boolean } {
  const dx = to.x - from.x
  const dz = to.z - from.z
  const d = Math.hypot(dx, dz)
  if (d <= Math.max(maxStep, WALK.arriveEps)) return { x: to.x, z: to.z, arrived: true }
  return { x: from.x + (dx / d) * maxStep, z: from.z + (dz / d) * maxStep, arrived: false }
}

/**
 * Bước một đoạn (dx, dz) nhưng không xuống nước: bị chặn cả bước thì thử riêng từng trục để trượt dọc bờ.
 * `ground(x, z)` trả độ cao mặt đất.
 */
export function tryMove(from: Pt, dx: number, dz: number, ground: (x: number, z: number) => number, minGround: number = WALK.minGround): Pt & { blocked: boolean } {
  const ok = (x: number, z: number) => ground(x, z) >= minGround
  if (ok(from.x + dx, from.z + dz)) return { x: from.x + dx, z: from.z + dz, blocked: false }
  if (dx && ok(from.x + dx, from.z)) return { x: from.x + dx, z: from.z, blocked: false }
  if (dz && ok(from.x, from.z + dz)) return { x: from.x, z: from.z + dz, blocked: false }
  return { x: from.x, z: from.z, blocked: true }
}

/** Chỗ đứng để làm việc ở vòng sáng tâm `spot` bán kính `radius`: trên đường nối tới người chơi, ngoài mép vòng. */
export function standPoint(player: Pt, spot: Pt, radius: number, pad: number = WALK.standPad): Pt {
  const dx = player.x - spot.x
  const dz = player.z - spot.z
  const d = Math.hypot(dx, dz)
  const r = radius + pad
  if (d <= r) return { x: player.x, z: player.z }
  return { x: spot.x + (dx / d) * r, z: spot.z + (dz / d) * r }
}

export interface SpotLike {
  position: readonly number[]
  radius: number
}

/** Chỗ tương tác gần nhất mà người chơi đứng đủ gần (tính từ mép vòng sáng); không có thì null. */
export function nearestSpot<T extends SpotLike>(spots: Iterable<T>, at: Pt, reach: number = WALK.reach): T | null {
  let best: T | null = null
  let bestGap = Infinity
  for (const s of spots) {
    const gap = Math.hypot(s.position[0] - at.x, s.position[2] - at.z) - s.radius
    if (gap <= reach && gap < bestGap) {
      best = s
      bestGap = gap
    }
  }
  return best
}

/** Hướng (radian, quanh trục y) để nhìn từ `from` tới `to`; 0 = nhìn về +z, cùng quy ước với Npc. */
export const headingTo = (from: Pt, to: Pt) => Math.atan2(to.x - from.x, to.z - from.z)

/** Đi từ góc a sang góc b theo đường ngắn nhất, k trong [0, 1]. */
export function lerpAngle(a: number, b: number, k: number): number {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a))
  return a + d * k
}

/**
 * Hướng đi trên mặt đất khi bấm W A S D, theo hướng máy quay đang nhìn (`camYaw`).
 * forward/right là -1, 0 hoặc 1. Trả vector đơn vị, hoặc (0, 0) khi không bấm.
 */
export function moveDir(camYaw: number, forward: number, right: number): Pt {
  const fx = Math.sin(camYaw)
  const fz = Math.cos(camYaw)
  // Bên phải màn hình khi máy quay nhìn theo (fx, fz)
  const rx = -fz
  const rz = fx
  const x = fx * forward + rx * right
  const z = fz * forward + rz * right
  const len = Math.hypot(x, z)
  return len ? { x: x / len, z: z / len } : { x: 0, z: 0 }
}

/** Độ lệch của máy quay so với điểm nhìn: đứng sau lưng theo `camYaw`, ngẩng lên `pitch`. */
export function cameraOffset(camYaw: number, pitch: number, dist: number): [number, number, number] {
  const flat = Math.cos(pitch) * dist
  return [-Math.sin(camYaw) * flat, Math.sin(pitch) * dist, -Math.cos(camYaw) * flat]
}

/** Làm mượt 0..1 (đầu và cuối chậm) cho cú lướt máy quay */
export const smoothstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}
