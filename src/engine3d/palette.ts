// Đồng bộ màu cho model tải từ mạng: vật liệu trùng tên bảng màu (Mat_*) hoặc khớp từ khóa
// (leaf, wood, sand, rock...) được tô lại theo bảng màu "Sa bàn giấy dó". Artist chỉnh tay sau nếu cần.
import * as THREE from 'three'
import palette from './palette.json'

export type PaletteKey = keyof typeof palette
export const PALETTE = palette

// Từ khóa thường gặp trong tên vật liệu của Kenney, Quaternius, Poly Pizza.
const RULES: [RegExp, PaletteKey][] = [
  [/leaf|leaves|foliage|bush|grass|plant|green/i, 'Mat_LaCay'],
  [/trunk|bark|wood|plank|log|brown/i, 'Mat_ThanCay'],
  [/sand|beach/i, 'Mat_Cat'],
  [/dirt|soil|ground|mud/i, 'Mat_CatUot'],
  [/stone|rock|cliff|pebble|grey|gray/i, 'Mat_Da'],
  [/coral/i, 'Mat_RanSanHo'],
]

export function paletteKeyFor(materialName: string): PaletteKey | undefined {
  if (materialName in palette) return materialName as PaletteKey
  return RULES.find(([re]) => re.test(materialName))?.[1]
}

/** Model kho (Kenney…) thường dùng vật liệu unlit: không nhận nắng, không có bóng, lệch tông với cảnh.
 *  Đổi sang vật liệu chuẩn có ánh sáng, giữ màu, texture, độ trong suốt. */
export function toLit(m: THREE.Material): THREE.Material {
  if (m instanceof THREE.MeshStandardMaterial) {
    // glTF mặc định metalness = 1 khi file không ghi. Vật liệu kim loại chỉ phản chiếu môi trường,
    // cảnh không có bản đồ môi trường sẽ thấy cây cỏ đen sì. Đồ low-poly thì không có gì là kim loại.
    m.metalness = 0
    m.roughness = Math.max(m.roughness, 0.85)
    return m
  }
  if (!(m instanceof THREE.MeshBasicMaterial)) return m
  const lit = new THREE.MeshStandardMaterial({
    name: m.name,
    color: m.color,
    map: m.map,
    vertexColors: m.vertexColors,
    transparent: m.transparent,
    opacity: m.opacity,
    alphaTest: m.alphaTest,
    side: m.side,
    roughness: 0.92,
    metalness: 0,
  })
  m.dispose()
  return lit
}

/** Tô lại màu mọi mesh trong object (và đổi vật liệu unlit sang có ánh sáng). Trả về số vật liệu đã đổi màu. */
export function applyPalette(root: THREE.Object3D): number {
  let changed = 0
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toLit) : toLit(mesh.material)
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of mats) {
      const key = paletteKeyFor(m.name)
      if (key && 'color' in m) {
        ;(m as THREE.MeshStandardMaterial).color.set(palette[key])
        changed++
      }
    }
  })
  return changed
}
