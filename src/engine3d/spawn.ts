// Kiểu dữ liệu và hàm phụ cho danh sách Spawn_* (xem Spawns.tsx).

export interface Spawn {
  /** 'model:Ten' = model Blender trong public/models, 'lib:goi/ten' = kho miễn phí trong public/library */
  src: string
  p: readonly number[]
  ry: number
  s: number
  /** Chiều cao mong muốn (mét). Có h thì model được co giãn cho đúng cao, đặt đáy chạm đất. */
  h?: number
  /** Bán kính va chạm (mét) */
  r?: number
}

export interface Collider {
  x: number
  z: number
  r: number
}

// Tên file trong kho luôn là chữ thường (npm run library chuẩn hóa tên), nên gọi tree_palmBend hay
// tree_palmbend đều ra cùng một file.
export const spawnUrl = (src: string) =>
  src.startsWith('model:') ? `/models/${src.slice(6)}.glb` : `/library/${src.slice(4).toLowerCase()}.glb`

export const collidersOf = (spawns: Spawn[]): Collider[] =>
  spawns.filter((s) => s.r).map((s) => ({ x: s.p[0], z: s.p[2], r: s.r! * (s.h ? 1 : s.s) }))
