// Địa hình sa bàn: đảo, cồn cát, rạn san hô, đất liền, hàng cây (instanced), nhãn tên đảo.
// Khung đế gỗ viền đồng đặt trên mặt bàn Phòng Lưu trữ (GDD 7, học từ Townscaper / Dorfromantik).
import { Html } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BOARD, GROUP_LABELS, HALF, ISLANDS, PLACE_LABELS, SEA_Y } from '../../content/archipelago'
import { useDiorama } from '../../state/dioramaStore'
import { htmlLayer } from '../htmlLayer'
import { buildTerrain } from './terrain'

/** Màu sa bàn (bảng màu Sa bàn giấy dó, docs/ART-MATERIALS.md). Vân giấy, loang màu nước thêm ở DoPaperScene. */
const COLORS = { sand: '#f5ecd8', grass: '#93ad6e', rock: '#a39a8c', coral: '#e0a48c', trunk: '#735233' }
/** Màu tán theo loài: 0 cây đất liền, 1 phong ba (xanh bạc), 2 bàng vuông (xanh rêu đậm) */
const LEAF = ['#5f8a50', '#7a9a7e', '#4f795b'].map((c) => new THREE.Color(c))
/** San hô: cam đất, hồng san hô trầm, vàng nghệ */
const CORAL = ['#c47a4e', '#c9877f', '#d9a441'].map((c) => new THREE.Color(c))

export function Terrain() {
  const t = useMemo(() => buildTerrain(), [])
  const crowns = useRef<THREE.InstancedMesh>(null)
  const trunks = useRef<THREE.InstancedMesh>(null)
  const corals = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    t.trees.forEach(([x, y, z, s, kind], i) => {
      // bàng vuông tán xòe rộng, dẹt; phong ba tán tròn gọn
      const flat = kind === 2 ? new THREE.Vector3(s * 1.25, s * 0.7, s * 1.25) : new THREE.Vector3(s, s * 0.85, s)
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i * 1.7)
      m.compose(new THREE.Vector3(x, y + 0.028 * s, z), q, flat)
      crowns.current?.setMatrixAt(i, m)
      crowns.current?.setColorAt(i, LEAF[kind])
      m.compose(new THREE.Vector3(x, y + 0.008 * s, z), q, new THREE.Vector3(s, s, s))
      trunks.current?.setMatrixAt(i, m)
    })
    t.corals.forEach(([x, y, z, s, c], i) => {
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i * 2.3)
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s * 0.6, s))
      corals.current?.setMatrixAt(i, m)
      corals.current?.setColorAt(i, CORAL[c])
    })
    for (const r of [crowns, trunks, corals]) {
      if (!r.current) continue
      r.current.instanceMatrix.needsUpdate = true
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true
      r.current.computeBoundingSphere()
    }
  }, [t])

  return (
    <group>
      <mesh geometry={t.sand} castShadow receiveShadow>
        <meshStandardMaterial name="Mat_Cat" color={COLORS.sand} flatShading roughness={0.95} />
      </mesh>
      <mesh geometry={t.grass} castShadow receiveShadow>
        <meshStandardMaterial name="Mat_Co" color={COLORS.grass} flatShading roughness={0.92} />
      </mesh>
      <mesh geometry={t.rock} castShadow receiveShadow>
        <meshStandardMaterial name="Mat_Da" color={COLORS.rock} flatShading roughness={0.92} />
      </mesh>
      <mesh geometry={t.coral} receiveShadow>
        <meshStandardMaterial name="Mat_RanSanHo" color={COLORS.coral} flatShading roughness={0.9} />
      </mesh>
      <instancedMesh ref={corals} args={[undefined, undefined, t.corals.length]} receiveShadow>
        <dodecahedronGeometry args={[0.018, 0]} />
        <meshStandardMaterial name="Mat_RanSanHo" flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, t.trees.length]} castShadow>
        <icosahedronGeometry args={[0.022, 0]} />
        <meshStandardMaterial name="Mat_LaCay" flatShading roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, t.trees.length]}>
        <cylinderGeometry args={[0.003, 0.004, 0.016, 4]} />
        <meshStandardMaterial name="Mat_ThanCay" color={COLORS.trunk} flatShading />
      </instancedMesh>
    </group>
  )
}

/** Độ sâu khối nước cắt lớp lộ ra quanh mép sa bàn (đơn vị sa bàn) */
const SECTION_DEPTH = 0.16
/** Mặt trên khung gỗ (thấp hơn mặt nước để lộ mặt cắt khối nước) */
export const FRAME_TOP = SEA_Y - SECTION_DEPTH
/** Các lớp nước từ mặt xuống đáy: ngọc nhạt → xanh cổ vịt → navy trầm */
const SECTION_LAYERS = ['#7fd0c4', '#4fa6ad', '#2e7c93', '#1b5675']

/**
 * Mặt cắt khối nước quanh 4 mép sa bàn, như mô hình trưng bày đổ nhựa trong: 4 lớp màu chồng lên nhau, lớp trên sáng.
 * Đặt cùng nhóm với mặt biển (dâng lên cùng sa bàn ở Màn mở đầu).
 */
export function SeaSection() {
  const t = 0.012
  const h = SECTION_DEPTH / SECTION_LAYERS.length
  const sides: [number, number, number, number][] = [
    [0, -(HALF + t / 2), BOARD + t * 2, t],
    [0, HALF + t / 2, BOARD + t * 2, t],
    [-(HALF + t / 2), 0, t, BOARD],
    [HALF + t / 2, 0, t, BOARD],
  ]
  return (
    <group>
      {SECTION_LAYERS.map((c, k) => (
        <group key={c}>
          {sides.map(([x, z, w, d], i) => (
            <mesh key={i} position={[x, SEA_Y + 0.004 - h * (k + 0.5), z]}>
              <boxGeometry args={[w, h * 0.97, d]} />
              <meshStandardMaterial name="Mat_NuocCat" color={c} roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** Khung đế sa bàn: gỗ nâu trầm vân vẽ tay, nẹp đồng lì; mặt bàn tối của Phòng Lưu trữ bên dưới */
export function Frame() {
  const border = 0.38
  const outer = BOARD + border * 2
  const h = 0.5
  const top = FRAME_TOP
  const wood = <meshStandardMaterial name="Mat_GoKhung" color="#5c4033" roughness={0.9} />
  const brass = <meshStandardMaterial name="Mat_NepDong" color="#b08d57" roughness={0.9} />
  const sides: [number, number, number, number][] = [
    [0, -(HALF + border / 2), outer, border],
    [0, HALF + border / 2, outer, border],
    [-(HALF + border / 2), 0, border, BOARD],
    [HALF + border / 2, 0, border, BOARD],
  ]
  return (
    <group>
      {/* Đáy biển: tối, để mép nước sâu không lộ */}
      <mesh position={[0, SEA_Y - 0.3, 0]} receiveShadow>
        <boxGeometry args={[BOARD, 0.02, BOARD]} />
        <meshStandardMaterial color="#123047" />
      </mesh>
      {sides.map(([x, z, w, d], i) => (
        <group key={i}>
          <mesh position={[x, top - h / 2, z]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            {wood}
          </mesh>
          {/* Nẹp đồng mảnh trên mép ngoài của khung */}
          <mesh position={[x + Math.sign(x) * border * 0.45, top + 0.006, z + Math.sign(z) * border * 0.45]}>
            <boxGeometry args={[i < 2 ? outer : 0.03, 0.012, i < 2 ? 0.03 : outer]} />
            {brass}
          </mesh>
        </group>
      ))}
      {/* Bốn góc bọc đồng */}
      {[
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([sx, sz]) => (
        <mesh key={`${sx}${sz}`} position={[sx * (HALF + border / 2), top + 0.02, sz * (HALF + border / 2)]} castShadow>
          <boxGeometry args={[border + 0.04, 0.05, border + 0.04]} />
          {brass}
        </mesh>
      ))}
      {/* Mặt bàn gỗ của Phòng Lưu trữ */}
      <mesh position={[0, top - h + 0.04, 0]} receiveShadow>
        <boxGeometry args={[40, 0.1, 30]} />
        <meshStandardMaterial name="Mat_GoBan" color="#2b1d12" roughness={0.9} />
      </mesh>
    </group>
  )
}

/** Nhãn tên đảo và quần đảo. Ở Màn mở đầu nhãn quần đảo bấm được (làm quen sa bàn, GDD 4). */
export function Labels({ clickable }: { clickable: boolean }) {
  const clicked = useDiorama((s) => s.labelsClicked)
  return (
    <>
      {GROUP_LABELS.map((g) => (
        <Html key={g.id} position={[g.x, SEA_Y + 0.25, g.z]} center zIndexRange={[12, 0]} portal={htmlLayer}>
          <button
            onClick={() => clickable && useDiorama.getState().clickLabel(g.id)}
            className={`paper rounded-full px-3 py-1 font-serif text-sm font-semibold whitespace-nowrap shadow-lg ${
              clickable ? 'pointer-events-auto cursor-pointer ring-2 ring-[#ffd36b] hover:scale-105' : 'pointer-events-none'
            } ${clicked.includes(g.id) ? 'bg-[#ffd36b]' : ''} text-muc transition`}
          >
            {clicked.includes(g.id) ? '✓ ' : ''}
            {g.name}
          </button>
        </Html>
      ))}
      {ISLANDS.filter((i) => i.featured).map((i) => (
        <Html key={i.id} position={[i.x, SEA_Y + 0.12, i.z + i.r + 0.08]} center zIndexRange={[10, 0]} portal={htmlLayer}>
          <span className="pointer-events-none rounded bg-[#f3ead6]/85 px-1.5 text-xs font-semibold whitespace-nowrap text-muc">{i.name}</span>
        </Html>
      ))}
      {PLACE_LABELS.map((p) => (
        <Html key={p.name} position={[p.x - 0.7, SEA_Y + 0.15, p.z]} center zIndexRange={[10, 0]} portal={htmlLayer}>
          <span className="pointer-events-none text-xs font-semibold whitespace-nowrap text-[#f3ead6] drop-shadow">{p.name}</span>
        </Html>
      ))}
    </>
  )
}
