// Dựng địa hình sa bàn bằng code (low-poly, nhiều tầng: cát, cỏ, đá; rạn san hô; đất liền có núi) và trường khoảng cách
// cho shader nước (màu nông – sâu, viền bọt sóng, dải vùng biển). Mọi đảo gộp theo vật liệu: cả quần đảo chỉ vài lệnh vẽ.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { HALF, ISLANDS, MAINLAND, SEA_Y, type IslandDef } from '../../content/archipelago'

/** Số giả ngẫu nhiên ổn định theo chuỗi (đảo nào cũng có hình riêng, lần nào mở cũng giống nhau) */
export function seeded(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

/** Đa giác méo nhẹ quanh tâm: viền đảo low-poly */
function blob(def: IslandDef, scale: number, sides: number, rand: () => number): THREE.Vector2[] {
  const pts: THREE.Vector2[] = []
  const rot = rand() * Math.PI * 2
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2
    const k = scale * (0.78 + rand() * 0.38)
    // Shape nằm trong mặt XY; sau khi xoay -90° quanh X, y của shape = -z thế giới
    pts.push(new THREE.Vector2(def.x + Math.cos(a) * def.r * k, -(def.z + Math.sin(a) * def.r * k)))
  }
  return pts
}

/** Ép một shape thành khối nằm ngang, đáy ở y0, cao h */
function slab(shape: THREE.Shape, y0: number, h: number): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, y0, 0)
  return g.toNonIndexed()
}

const flat = (g: THREE.BufferGeometry) => {
  g.deleteAttribute('uv')
  g.computeVertexNormals()
  return g
}

export interface TerrainGeometries {
  sand: THREE.BufferGeometry
  grass: THREE.BufferGeometry
  rock: THREE.BufferGeometry
  coral: THREE.BufferGeometry
  /** Vị trí cây (x, y, z, tỉ lệ, loài: 0 cây đất liền, 1 phong ba, 2 bàng vuông) */
  trees: [number, number, number, number, TreeKind][]
  /** Cụm san hô nhô sát mặt nước trên vành rạn (x, y, z, tỉ lệ, màu 0–2) */
  corals: [number, number, number, number, number][]
}

/** Loài cây trên sa bàn. Đảo san hô Hoàng Sa, Trường Sa chỉ có phong ba và bàng vuông (GDD 14, lưu ý sử liệu). */
export type TreeKind = 0 | 1 | 2

/** Đảo san hô (Hoàng Sa, Trường Sa): không có núi đá granite */
const isCoralIsland = (def: IslandDef) => def.group === 'hoang-sa' || def.group === 'truong-sa'

/** Đỉnh các tầng địa hình (trên mặt nước SEA_Y) */
export const TIER = { sand: SEA_Y + 0.05, grass: SEA_Y + 0.1, rock: SEA_Y + 0.17, coral: SEA_Y + 0.012 }

export function buildTerrain(): TerrainGeometries {
  const sand: THREE.BufferGeometry[] = []
  const grass: THREE.BufferGeometry[] = []
  const rock: THREE.BufferGeometry[] = []
  const coral: THREE.BufferGeometry[] = []
  const trees: TerrainGeometries['trees'] = []
  const corals: TerrainGeometries['corals'] = []

  for (const def of ISLANDS) {
    const rand = seeded(def.id)
    if (def.kind === 'reef') {
      // Rạn san hô: vành khuyên nhô sát mặt nước
      const outer = new THREE.Shape(blob(def, 1, 14, rand))
      outer.holes.push(new THREE.Path(blob(def, 0.72, 14, rand).reverse()))
      coral.push(slab(outer, SEA_Y - 0.06, 0.06 + 0.012))
      // Cụm san hô cam đất, hồng trầm, vàng nghệ rải dọc vành rạn (1A dò đá ngầm, 1C đo rạn)
      const n = Math.round(def.r * 110)
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2
        const d = def.r * (0.74 + rand() * 0.24)
        corals.push([def.x + Math.cos(a) * d, SEA_Y + 0.004 + rand() * 0.008, def.z + Math.sin(a) * d, 0.6 + rand() * 0.8, Math.floor(rand() * 3)])
      }
      continue
    }
    const sides = def.r > 0.15 ? 11 : 8
    sand.push(slab(new THREE.Shape(blob(def, 1, sides, rand)), SEA_Y - 0.08, 0.08 + 0.05))
    if (def.kind === 'cay') continue
    grass.push(slab(new THREE.Shape(blob(def, 0.66, sides, rand)), TIER.sand, 0.05))
    if (def.r >= 0.17 && !isCoralIsland(def)) rock.push(slab(new THREE.Shape(blob({ ...def, x: def.x - def.r * 0.15, z: def.z + def.r * 0.1 }, 0.3, 6, rand)), TIER.grass, 0.07))
    const n = Math.round(def.r * 40)
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2
      const d = Math.sqrt(rand()) * def.r * 0.5
      const kind: TreeKind = isCoralIsland(def) ? (rand() < 0.6 ? 1 : 2) : 0
      trees.push([def.x + Math.cos(a) * d, TIER.grass, def.z + Math.sin(a) * d, 0.6 + rand() * 0.6, kind])
    }
  }

  // Đất liền: dải bờ cát, cao nguyên cỏ lùi vào trong, núi đá phía tây
  const coast = MAINLAND.map(([x, z]) => new THREE.Vector2(x, -z))
  sand.push(slab(new THREE.Shape(coast), SEA_Y - 0.08, 0.08 + 0.05))
  const inland = MAINLAND.map(([x, z], i) => new THREE.Vector2(i < MAINLAND.length - 3 ? x - 0.1 : x, -z))
  grass.push(slab(new THREE.Shape(inland), TIER.sand, 0.06))
  const rand = seeded('dat-lien')
  for (let i = 0; i < 16; i++) {
    const z = -HALF + 0.4 + (i / 16) * 6.6 + rand() * 0.3
    const coastX = coastXAt(z)
    const x = -HALF + 0.1 + rand() * Math.max(0.1, coastX + HALF - 0.6)
    const h = 0.12 + rand() * 0.22
    const cone = new THREE.ConeGeometry(0.16 + rand() * 0.18, h, 5 + Math.floor(rand() * 2))
    cone.translate(x, TIER.sand + 0.06 + h / 2, z)
    rock.push(cone.toNonIndexed())
  }
  for (let i = 0; i < 90; i++) {
    const z = -HALF + 0.2 + rand() * 7.2
    const coastX = coastXAt(z)
    const x = -HALF + 0.1 + rand() * Math.max(0.1, coastX + HALF - 0.35)
    trees.push([x, TIER.sand + 0.06, z, 0.7 + rand() * 0.7, 0])
  }

  return {
    sand: flat(mergeGeometries(sand)!),
    grass: flat(mergeGeometries(grass)!),
    rock: flat(mergeGeometries(rock.map((g) => (g.index ? g.toNonIndexed() : g)))!),
    coral: flat(mergeGeometries(coral)!),
    trees,
    corals,
  }
}

/** Hoành độ bờ biển tại một vĩ tuyến z (nội suy trên đường bờ) */
export function coastXAt(z: number): number {
  const c = MAINLAND.slice(0, MAINLAND.length - 3)
  for (let i = 0; i < c.length - 1; i++) {
    const [x1, z1] = c[i]
    const [x2, z2] = c[i + 1]
    if ((z - z1) * (z - z2) <= 0 && z1 !== z2) return x1 + ((z - z1) / (z2 - z1)) * (x2 - x1)
  }
  return -HALF
}

// ---------- Trường khoảng cách cho shader nước ----------

function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax
  const dz = bz - az
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz))
}

function insidePoly(px: number, pz: number, poly: [number, number][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside
  }
  return inside
}

/** Khoảng cách tới bờ đất liền (0 nếu nằm trên đất liền) */
export function distanceToCoast(x: number, z: number): number {
  if (insidePoly(x, z, MAINLAND)) return 0
  const coast = MAINLAND.slice(0, MAINLAND.length - 3)
  let d = Infinity
  for (let k = 0; k < coast.length - 1; k++) d = Math.min(d, segDist(x, z, ...coast[k], ...coast[k + 1]))
  return d
}

/** Phạm vi mã hóa trong texture (đơn vị sa bàn) */
export const FIELD_RANGE = { land: 0.6, coast: 4.5, reef: 0.35 }

/**
 * Texture RGBA phủ mặt biển 8 × 8:
 *   R: khoảng cách tới đất gần nhất (đảo, cồn, đất liền) → độ sâu, viền bọt sóng
 *   G: khoảng cách tới bờ đất liền → dải vùng biển (nội thủy, lãnh hải, EEZ, thềm lục địa)
 *   B: khoảng cách tới rạn san hô → vùng nước ngọc nông
 */
export function buildDepthField(size = 192): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4)
  const lands = ISLANDS.filter((i) => i.kind !== 'reef')
  const reefs = ISLANDS.filter((i) => i.kind === 'reef')
  const coast = MAINLAND.slice(0, MAINLAND.length - 3)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = -HALF + ((i + 0.5) / size) * HALF * 2
      const z = -HALF + ((j + 0.5) / size) * HALF * 2
      let dCoast = insidePoly(x, z, MAINLAND) ? 0 : Infinity
      if (dCoast) for (let k = 0; k < coast.length - 1; k++) dCoast = Math.min(dCoast, segDist(x, z, ...coast[k], ...coast[k + 1]))
      let dLand = dCoast
      for (const l of lands) dLand = Math.min(dLand, Math.max(0, Math.hypot(x - l.x, z - l.z) - l.r * 0.95))
      let dReef = Infinity
      for (const r of reefs) dReef = Math.min(dReef, Math.max(0, Math.abs(Math.hypot(x - r.x, z - r.z) - r.r * 0.86) - r.r * 0.12))
      const o = (j * size + i) * 4
      data[o] = Math.min(255, (dLand / FIELD_RANGE.land) * 255)
      data[o + 1] = Math.min(255, (dCoast / FIELD_RANGE.coast) * 255)
      data[o + 2] = Math.min(255, (Math.min(dReef, dLand) / FIELD_RANGE.reef) * 255)
      data[o + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}
