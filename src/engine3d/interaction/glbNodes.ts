// Quy ước tên node trong file .glb của artist (GDD 8 "Quy chuẩn bàn giao mô hình 3D"):
//   click_<ten_vat_the>  vật nhấp được, sáng viền khi rê chuột
//   slot_<ten_vi_tri>    vị trí gắn / thả vật (nên là Empty trong Blender, không có mesh)
//   prop_<ten_do_trang_tri> mô hình tĩnh không tương tác
// Map dựng bằng code Blender (docs/MAP-DESIGN.md) dùng thêm Mark_*, Dao_*, Ran_*: các tiền tố đó vẫn giữ nguyên.
// Tên ASCII không dấu; gltfjsx bỏ dấu chấm khỏi tên (Be.001 → Be001), nên tránh hậu tố .001 của Blender.
import type { Object3D } from 'three'

export type GlbRole = 'click' | 'slot' | 'prop'

const PREFIX: Record<string, GlbRole> = { click_: 'click', slot_: 'slot', prop_: 'prop' }

/** Vai trò và tên khóa của một node theo tiền tố, ví dụ "click_la_ban" → { role: 'click', key: 'la_ban' }. */
export function glbRole(name: string): { role: GlbRole; key: string } | null {
  const lower = name.toLowerCase()
  for (const [p, role] of Object.entries(PREFIX)) if (lower.startsWith(p) && name.length > p.length) return { role, key: name.slice(p.length) }
  return null
}

export interface GlbIndex {
  click: Map<string, Object3D>
  slot: Map<string, Object3D>
  prop: Map<string, Object3D>
}

/** Gom các node có tiền tố trong một cảnh đã tải, để code gắn sự kiện mà không phải dò tọa độ thủ công. */
export function indexGlb(root: Object3D): GlbIndex {
  const index: GlbIndex = { click: new Map(), slot: new Map(), prop: new Map() }
  root.traverse((o) => {
    const r = glbRole(o.name)
    if (r) index[r.role].set(r.key, o)
  })
  return index
}

/** Đi ngược từ mesh được nhấp lên cha gần nhất có tiền tố click_ (mesh con của một vật nhiều phần). */
export function clickTarget(hit: Object3D | null): string | null {
  for (let o: Object3D | null = hit; o; o = o.parent) {
    const r = glbRole(o.name)
    if (r?.role === 'click') return r.key
  }
  return null
}
