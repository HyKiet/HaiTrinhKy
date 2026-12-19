// Địa hình sa bàn: đảo, cồn cát, rạn san hô, đất liền, hàng cây (instanced). Nhãn tên đảo dựng 3D ở SignLabels.tsx.
// Khung đế gỗ viền đồng đặt trên mặt bàn Phòng Lưu trữ (GDD 7, học từ Townscaper / Dorfromantik).
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BOARD, HALF, SEA_Y } from '../../content/archipelago'
import { buildTerrain } from './terrain'

/** Màu sa bàn (bảng màu Sa bàn giấy dó, docs/ART-MATERIALS.md). Vân giấy, loang màu nước thêm ở DoPaperScene. */
const COLORS = { sand: '#fbe9bf', grass: '#7fc35a', rock: '#8f9cb3', coral: '#f0947a', trunk: '#7a4a2a' }
/** Màu tán theo loài: 0 cây đất liền, 1 phong ba (xanh bạc), 2 bàng vuông (xanh rêu đậm) */
const LEAF = ['#4fa04a', '#6fbf7a', '#3f8f55'].map((c) => new THREE.Color(c))
/** San hô: cam đất, hồng san hô trầm, vàng nghệ */
const CORAL = ['#ef7f55', '#f08a9a', '#f2bf45'].map((c) => new THREE.Color(c))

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
const SECTION_LAYERS = ['#7fe6dc', '#3fc0d6', '#2a8fd0', '#1a5bb5']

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

/** Khung đế sa bàn: gỗ nâu trầm vân vẽ tay, nẹp đồng lì (mặt bàn và cả phòng: ArchiveRoom.tsx) */
export function Frame() {
  const border = 0.38
  const outer = BOARD + border * 2
  const h = 0.5
  const top = FRAME_TOP
  const wood = <meshStandardMaterial name="Mat_GoKhung" color="#6e4529" roughness={0.9} />
  const brass = <meshStandardMaterial name="Mat_NepDong" color="#d6a84f" roughness={0.9} />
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
    </group>
  )
}
